import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { toInt, withMongoId, withMongoIds } from "../utils/serialize.js";
import { createNotificationRecord } from "./notification.controller.js";

export const getAllLeads = asyncHandler(async (_req: Request, res: Response) => {
  const leads = await prisma.sellerLead.findMany({
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(leads));
});

export const createLead = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const ownerName = typeof body.ownerName === "string" ? body.ownerName.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const phone = typeof body.phone === "string" ? body.phone.trim() : "";
  const location = typeof body.location === "string" ? body.location.trim() : "";

  if (!ownerName || !email || !phone || !location) {
    return res.status(400).json({
      success: false,
      error: "ownerName, email, phone, and location are required",
    });
  }

  const lead = await prisma.sellerLead.create({
    data: {
      ownerName,
      email,
      phone,
      propertyType:
        typeof body.propertyType === "string" && body.propertyType.trim()
          ? body.propertyType.trim()
          : "rented_house",
      location,
      unitsCount: Math.max(1, toInt(body.unitsCount, 1)),
      monthlyRental: toInt(body.monthlyRental, 0),
      askingPrice: toInt(body.askingPrice, 0),
      notes: typeof body.notes === "string" ? body.notes.trim() : null,
      status: "NEW",
    },
  });

  await createNotificationRecord({
    type: "PROPERTY_ADDED",
    title: "New Owner Sale Inquiry",
    message: `${ownerName} (${location}) submitted a ${lead.propertyType.replace("_", " ")} with ${lead.unitsCount} unit(s) for acquisition review.`,
    targetRole: "Admin",
    actorEmail: email,
    link: "/dashboard/admin",
  });

  return res.status(201).json({
    success: true,
    lead: withMongoId(lead),
  });
});

export const updateLeadStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { status } = (req.body || {}) as { status?: string };

  if (!status || !["NEW", "CONTACTED", "OFFER_SENT", "ACQUIRED", "ARCHIVED"].includes(status)) {
    return res.status(400).json({
      success: false,
      error: "Invalid lead status",
    });
  }

  const updated = await prisma.sellerLead.update({
    where: { id },
    data: { status },
  });

  return res.json({ success: true, lead: withMongoId(updated) });
});
