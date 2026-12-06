import type { Request, Response } from "express";
import type { Booking } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { toInt, withMongoId, withMongoIds } from "../utils/serialize.js";
import { createNotificationRecord } from "./notification.controller.js";

type BookingWithProperty = Booking & {
  property?: {
    title: string;
    location: string;
  } | null;
};

const formatBooking = (booking: BookingWithProperty) => {
  const { property, ...rest } = booking;
  return withMongoId({
    ...rest,
    location: rest.location || property?.location || null,
    propertyTitle: rest.propertyTitle || property?.title || "",
  });
};

export const getAllBookings = asyncHandler(async (_req: Request, res: Response) => {
  const bookings = await prisma.booking.findMany({
    include: { property: { select: { title: true, location: true } } },
    orderBy: { createdAt: "desc" },
  });
  return res.json(bookings.map(formatBooking));
});

export const getBookingsByTenantEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.params.email);
  const bookings = await prisma.booking.findMany({
    where: { email: { equals: email, mode: "insensitive" } },
    include: { property: { select: { title: true, location: true } } },
    orderBy: { createdAt: "desc" },
  });
  return res.json(bookings.map(formatBooking));
});

export const getBookingsByOwnerEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.params.email);
  const bookings = await prisma.booking.findMany({
    where: {
      property: {
        ownerEmail: { equals: email, mode: "insensitive" },
      },
    },
    include: { property: { select: { title: true, location: true } } },
    orderBy: { createdAt: "desc" },
  });
  return res.json(bookings.map(formatBooking));
});

export const getBookingById = asyncHandler(async (req: Request, res: Response) => {
  const booking = await prisma.booking.findUnique({
    where: { id: String(req.params.id) },
    include: { property: { select: { title: true, location: true } } },
  });
  if (!booking) {
    return res.status(404).json({ success: false, error: "Booking not found" });
  }
  return res.json(formatBooking(booking));
});

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const propertyId = typeof body.propertyId === "string" ? body.propertyId : "";
  const email = typeof body.email === "string" ? body.email : "";

  if (!propertyId || !email) {
    return res.status(400).json({
      success: false,
      error: "propertyId and email are required",
    });
  }

  const [property, user] = await Promise.all([
    prisma.property.findUnique({ where: { id: propertyId } }),
    prisma.user.findUnique({ where: { email } }),
  ]);

  if (!property) {
    return res.status(404).json({ success: false, error: "Referenced property not found" });
  }

  const booking = await prisma.booking.create({
    data: {
      propertyId: property.id,
      propertyTitle: typeof body.propertyTitle === "string" ? body.propertyTitle : property.title,
      location: typeof body.location === "string" ? body.location : property.location,
      monthlyRent: toInt(body.monthlyRent, property.monthlyRent),
      userId: user?.id || (typeof body.userId === "string" ? body.userId : null),
      userName: typeof body.userName === "string" ? body.userName : user?.name || null,
      email,
      phone: typeof body.phone === "string" ? body.phone : null,
      bookingDate:
        typeof body.bookingDate === "string"
          ? body.bookingDate
          : new Date().toISOString().split("T")[0],
      additionalNotes: typeof body.additionalNotes === "string" ? body.additionalNotes : null,
      transactionId: typeof body.transactionId === "string" ? body.transactionId : null,
      paymentStatus: typeof body.paymentStatus === "string" ? body.paymentStatus : "PENDING",
      status: typeof body.status === "string" ? body.status : "PENDING",
    },
  });

  const tenantLabel = booking.userName || booking.email;
  await Promise.all([
    createNotificationRecord({
      type: "BOOKING_CREATED",
      title: "New Tenant Booking",
      message: `${tenantLabel} booked "${booking.propertyTitle}" (€${booking.monthlyRent})`,
      targetRole: "Admin",
      actorEmail: booking.email,
      link: "/dashboard/admin/bookings",
    }),
    createNotificationRecord({
      type: "BOOKING_CREATED",
      title: "New Booking on Your Property",
      message: `${tenantLabel} booked "${booking.propertyTitle}"`,
      targetRole: "Owner",
      targetEmail: property.ownerEmail,
      actorEmail: booking.email,
      link: "/dashboard/owner/bookings",
    }),
    createNotificationRecord({
      type: "BOOKING_CREATED",
      title: "Booking Submitted",
      message: `Your booking for "${booking.propertyTitle}" has been recorded.`,
      targetRole: "Tenant",
      targetEmail: booking.email,
      actorEmail: booking.email,
      link: `/dashboard/tenant/my-bookings/info/${booking.id}`,
    }),
  ]);

  return res.status(201).json(withMongoId(booking));
});

export const markBookingPaid = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const existing = await prisma.booking.findUnique({ where: { id } });
  if (!existing) {
    return res.status(404).json({ success: false, error: "Booking not found" });
  }

  const body = (req.body || {}) as { transactionId?: string };
  const updated = await prisma.booking.update({
    where: { id },
    data: {
      paymentStatus: "PAID",
      transactionId: body.transactionId || existing.transactionId || `TXN_${Date.now()}`,
    },
    include: { property: { select: { ownerEmail: true } } },
  });

  const payerLabel = updated.userName || updated.email;
  await Promise.all([
    createNotificationRecord({
      type: "BOOKING_PAID",
      title: "Booking Payment Received",
      message: `${payerLabel} paid €${updated.monthlyRent} for "${updated.propertyTitle}"`,
      targetRole: "Admin",
      actorEmail: updated.email,
      link: "/dashboard/admin/transactions",
    }),
    updated.property?.ownerEmail
      ? createNotificationRecord({
          type: "BOOKING_PAID",
          title: "Rent Payment Confirmed",
          message: `${payerLabel} completed payment for "${updated.propertyTitle}"`,
          targetRole: "Owner",
          targetEmail: updated.property.ownerEmail,
          actorEmail: updated.email,
          link: "/dashboard/owner/bookings",
        })
      : Promise.resolve(),
  ]);

  const { property: _prop, ...bookingData } = updated;
  return res.json({ success: true, booking: withMongoId(bookingData) });
});

export const updateBookingStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { status } = (req.body || {}) as { status?: string };
  if (!status || !["PENDING", "APPROVED", "REJECTED", "CONFIRMED", "CANCELLED"].includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid status. Expected PENDING, APPROVED, CONFIRMED, REJECTED, or CANCELLED",
    });
  }

  const updated = await prisma.booking.update({
    where: { id },
    data: { status },
  });

  return res.json({ success: true, booking: withMongoId(updated) });
});

export const getPaymentHistoryByEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.params.email);
  const payments = await prisma.booking.findMany({
    where: {
      email: { equals: email, mode: "insensitive" },
      paymentStatus: "PAID",
    },
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(payments));
});
