import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { toInt, withMongoId, withMongoIds } from "../utils/serialize.js";

export const getAllReviews = asyncHandler(async (_req: Request, res: Response) => {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(reviews));
});

export const getReviewsByTenantEmail = asyncHandler(async (req: Request, res: Response) => {
  const email = String(req.params.email);
  const reviews = await prisma.review.findMany({
    where: { email: { equals: email, mode: "insensitive" } },
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(reviews));
});

export const getReviewsByProperty = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await prisma.review.findMany({
    where: { propertyId: String(req.params.propertyId) },
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(reviews));
});

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  const body = (req.body || {}) as Record<string, unknown>;
  const rawText = typeof body.reviewText === "string" ? body.reviewText : body.comment;
  const text = typeof rawText === "string" ? rawText.trim() : "";
  const rating = Math.min(5, Math.max(1, toInt(body.rating, 5)));
  const propertyId = typeof body.propertyId === "string" ? body.propertyId : "";
  const email = typeof body.email === "string" ? body.email : "";

  if (!propertyId || !email || !text) {
    return res.status(400).json({
      success: false,
      error: "propertyId, email, and reviewText are required",
    });
  }

  const [property, user] = await Promise.all([
    prisma.property.findUnique({ where: { id: propertyId } }),
    prisma.user.findUnique({ where: { email } }),
  ]);

  if (!property) {
    return res.status(404).json({ success: false, error: "Property not found" });
  }

  const review = await prisma.review.create({
    data: {
      propertyId: property.id,
      propertyTitle:
        typeof body.propertyTitle === "string" ? body.propertyTitle : property.title,
      userId: user?.id || null,
      userName:
        typeof body.userName === "string"
          ? body.userName
          : user?.name || "Anonymous Tenant",
      email,
      rating,
      reviewText: text,
    },
  });

  return res.status(201).json(withMongoId(review));
});
