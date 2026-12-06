import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { toInt, withMongoId, withMongoIds } from "../utils/serialize.js";
import { createNotificationRecord } from "./notification.controller.js";

interface PropertyFilterInput {
  location?: unknown;
  propertyType?: unknown;
  minPrice?: unknown;
  maxPrice?: unknown;
  status?: unknown;
  sort?: unknown;
}

const buildPropertyWhere = ({
  location,
  propertyType,
  minPrice,
  maxPrice,
  status,
}: PropertyFilterInput): Prisma.PropertyWhereInput => {
  const where: Prisma.PropertyWhereInput = {};

  if (typeof status === "string" && status.trim()) {
    where.status = status.trim();
  }

  if (typeof location === "string" && location.trim()) {
    where.location = { contains: location.trim(), mode: "insensitive" };
  }

  if (typeof propertyType === "string" && propertyType.trim()) {
    where.propertyType = { equals: propertyType.trim(), mode: "insensitive" };
  }

  const min = toInt(minPrice, null);
  const max = toInt(maxPrice, null);
  if (min !== null || max !== null) {
    where.monthlyRent = {};
    if (min !== null) where.monthlyRent.gte = min;
    if (max !== null) where.monthlyRent.lte = max;
  }

  return where;
};

const buildPropertyOrderBy = (sort: unknown): Prisma.PropertyOrderByWithRelationInput => {
  if (sort === "price_asc") return { monthlyRent: "asc" };
  if (sort === "price_desc") return { monthlyRent: "desc" };
  if (sort === "newest") return { createdAt: "desc" };
  return { createdAt: "asc" };
};

export const getPublicProperties = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as PropertyFilterInput;
  const where = buildPropertyWhere(query);
  const orderBy = buildPropertyOrderBy(query.sort);
  const properties = await prisma.property.findMany({ where, orderBy });
  return res.json(withMongoIds(properties));
});

export const getAllProperties = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as PropertyFilterInput;
  const where = buildPropertyWhere(query);
  const orderBy = buildPropertyOrderBy(query.sort);
  const properties = await prisma.property.findMany({ where, orderBy });
  return res.json(withMongoIds(properties));
});

export const getPropertiesByOwner = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.params.email);
  const properties = await prisma.property.findMany({
    where: { ownerEmail: { equals: email, mode: "insensitive" } },
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(properties));
});

export const getPropertyById = asyncHandler(async (req: Request, res: Response) => {
  const property = await prisma.property.findUnique({
    where: { id: String(req.params.id) },
  });
  if (!property) {
    return res.status(404).json({ success: false, error: "Property not found" });
  }
  return res.json(withMongoId(property));
});

export const createProperty = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const ownerEmail =
    typeof body.ownerEmail === "string" && body.ownerEmail.trim()
      ? body.ownerEmail.trim()
      : req.user?.email;

  if (!body.title || !body.location || !ownerEmail) {
    return res.status(400).json({
      success: false,
      error: "title, location, and ownerEmail are required",
    });
  }

  const owner = await prisma.user.findUnique({ where: { email: ownerEmail } });

  const property = await prisma.property.create({
    data: {
      title: String(body.title).trim(),
      location: String(body.location).trim(),
      propertyType: String(body.propertyType || "apartment").toLowerCase(),
      rentType: String(body.rentType || "monthly").toLowerCase(),
      monthlyRent: toInt(body.monthlyRent ?? body.price, 0),
      propertySize: toInt(body.propertySize, 0),
      bedroom: toInt(body.bedroom, 1),
      bathroom: toInt(body.bathroom, 1),
      extraFeatures: typeof body.extraFeatures === "string" ? body.extraFeatures : null,
      description: typeof body.description === "string" ? body.description : null,
      amenities: Array.isArray(body.amenities) ? body.amenities.map(String) : [],
      imageUrl: typeof body.imageUrl === "string" ? body.imageUrl : null,
      ownerEmail,
      ownerName: typeof body.ownerName === "string" ? body.ownerName : owner?.name || null,
      ownerId: owner?.id || null,
      status: typeof body.status === "string" ? body.status : "PENDING",
    },
  });

  const ownerLabel = property.ownerName || property.ownerEmail;
  await Promise.all([
    createNotificationRecord({
      type: "PROPERTY_ADDED",
      title: "New Home Listed by Owner",
      message: `${ownerLabel} added "${property.title}" in ${property.location} (€${property.monthlyRent}/mo)`,
      targetRole: "Admin",
      actorEmail: property.ownerEmail,
      link: "/dashboard/admin/properties",
    }),
    createNotificationRecord({
      type: "PROPERTY_ADDED",
      title: "Property Submitted",
      message: `Your listing "${property.title}" has been submitted for review.`,
      targetRole: "Owner",
      targetEmail: property.ownerEmail,
      actorEmail: property.ownerEmail,
      link: "/dashboard/owner/properties",
    }),
  ]);

  return res.status(201).json({
    success: true,
    ...withMongoId(property),
  });
});

export const handleLegacyPropertiesEndpoint = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as Record<string, unknown>;
  if (body.title && body.location) {
    return createProperty(req, res, () => {});
  }
  const where = buildPropertyWhere(body as PropertyFilterInput);
  const properties = await prisma.property.findMany({
    where,
    orderBy: buildPropertyOrderBy(body.sort),
  });
  return res.json(withMongoIds(properties));
});

export const updateProperty = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const body = (req.body || {}) as Record<string, unknown>;

  const data: Prisma.PropertyUpdateInput = {};
  if (body.title !== undefined) data.title = String(body.title).trim();
  if (body.location !== undefined) data.location = String(body.location).trim();
  if (body.propertyType !== undefined) data.propertyType = String(body.propertyType).toLowerCase();
  if (body.rentType !== undefined) data.rentType = String(body.rentType).toLowerCase();
  if (body.monthlyRent !== undefined) data.monthlyRent = toInt(body.monthlyRent, 0);
  if (body.propertySize !== undefined) data.propertySize = toInt(body.propertySize, 0);
  if (body.bedroom !== undefined) data.bedroom = toInt(body.bedroom, 1);
  if (body.bathroom !== undefined) data.bathroom = toInt(body.bathroom, 1);
  if (body.extraFeatures !== undefined) {
    data.extraFeatures = typeof body.extraFeatures === "string" ? body.extraFeatures : null;
  }
  if (body.description !== undefined) {
    data.description = typeof body.description === "string" ? body.description : null;
  }
  if (Array.isArray(body.amenities)) data.amenities = body.amenities.map(String);
  if (body.imageUrl !== undefined) {
    data.imageUrl = typeof body.imageUrl === "string" ? body.imageUrl : null;
  }
  if (body.status !== undefined) data.status = String(body.status);
  if (body.rejectionFeedback !== undefined) {
    data.rejectionFeedback =
      typeof body.rejectionFeedback === "string" ? body.rejectionFeedback : null;
  }

  const updated = await prisma.property.update({
    where: { id },
    data,
  });

  return res.json({ success: true, property: withMongoId(updated) });
});

export const approveProperty = asyncHandler(async (req: Request, res: Response) => {
  const updated = await prisma.property.update({
    where: { id: String(req.params.id) },
    data: { status: "APPROVED", rejectionFeedback: null },
  });

  await Promise.all([
    createNotificationRecord({
      type: "PROPERTY_APPROVED",
      title: "Property Approved",
      message: `Your property "${updated.title}" is now live on Huurbaken.`,
      targetRole: "Owner",
      targetEmail: updated.ownerEmail,
      link: "/dashboard/owner/properties",
    }),
    createNotificationRecord({
      type: "PROPERTY_APPROVED",
      title: "New Home Available",
      message: `"${updated.title}" in ${updated.location} is now available (€${updated.monthlyRent}/mo).`,
      targetRole: "Tenant",
      link: `/dashboard/tenant/my-bookings/${updated.id}`,
    }),
  ]);

  return res.json({ success: true, property: withMongoId(updated) });
});

export const rejectProperty = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as { rejectionFeedback?: string; feedback?: string };
  const feedback = body.rejectionFeedback || body.feedback || "Rejected by admin";
  const updated = await prisma.property.update({
    where: { id: String(req.params.id) },
    data: { status: "REJECTED", rejectionFeedback: feedback },
  });
  return res.json({ success: true, property: withMongoId(updated) });
});

export const deleteProperty = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  await prisma.property.delete({ where: { id } });
  return res.json({ success: true, deletedId: id });
});
