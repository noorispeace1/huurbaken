import { z } from "zod";
import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../middleware/errorHandler.js";

export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        message: issue.message,
      }));
      next(
        new ApiError(400, details[0]?.message || "Validation failed", {
          code: "VALIDATION_ERROR",
          details,
        })
      );
      return;
    }
    req.body = result.data;
    next();
  };
}

export const jwtBodySchema = z.object({
  email: z.string().trim().email("A valid email is required to issue a token"),
});

export const createLeadBodySchema = z.object({
  ownerName: z.string().trim().min(2, "Owner name must be at least 2 characters"),
  email: z.string().trim().email("Please provide a valid email address"),
  phone: z.string().trim().min(6, "Please provide a valid phone number"),
  propertyType: z.string().trim().optional().default("rented_house"),
  location: z.string().trim().min(2, "City / address in Germany is required"),
  unitsCount: z.coerce.number().int().min(1, "Units must be at least 1").optional().default(1),
  monthlyRental: z.coerce.number().nonnegative("Monthly rental cannot be negative").optional().default(0),
  askingPrice: z.coerce.number().nonnegative("Asking price cannot be negative").optional().default(0),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export const updateLeadStatusBodySchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "OFFER_SENT", "ACQUIRED", "ARCHIVED"], {
    error: "Invalid lead status",
  }),
});

export const createPropertyBodySchema = z
  .object({
    title: z.string().trim().min(3, "Property title must be at least 3 characters"),
    location: z.string().trim().min(2, "Property location is required"),
    propertyType: z.string().trim().optional().default("apartment"),
    rentType: z.string().trim().optional().default("monthly"),
    monthlyRent: z.coerce.number().nonnegative().optional(),
    price: z.coerce.number().nonnegative().optional(),
    propertySize: z.coerce.number().nonnegative().optional().default(0),
    bedroom: z.coerce.number().int().min(0).optional().default(1),
    bathroom: z.coerce.number().int().min(0).optional().default(1),
    extraFeatures: z.string().trim().optional().nullable(),
    description: z.string().trim().optional().nullable(),
    amenities: z.array(z.string()).optional().default([]),
    imageUrl: z.string().trim().optional().nullable(),
    ownerEmail: z.string().trim().email("Valid ownerEmail is required").optional(),
    ownerName: z.string().trim().optional().nullable(),
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
  })
  .passthrough();

export const createBookingBodySchema = z
  .object({
    propertyId: z.string().trim().min(1, "propertyId is required"),
    propertyTitle: z.string().trim().optional(),
    location: z.string().trim().optional().nullable(),
    monthlyRent: z.coerce.number().nonnegative().optional(),
    userId: z.string().trim().optional().nullable(),
    userName: z.string().trim().optional().nullable(),
    email: z.string().trim().email("Valid tenant email is required"),
    phone: z.string().trim().min(6, "Valid phone number is required").optional().nullable(),
    bookingDate: z.string().trim().optional(),
    additionalNotes: z.string().trim().max(2000).optional().nullable(),
    transactionId: z.string().trim().optional().nullable(),
    paymentStatus: z.enum(["PENDING", "PAID", "FAILED"]).optional(),
    status: z.enum(["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"]).optional(),
  })
  .passthrough();

export const createReviewBodySchema = z
  .object({
    propertyId: z.string().trim().min(1, "Property is required"),
    propertyTitle: z.string().trim().optional().nullable(),
    bookingId: z.string().trim().optional().nullable(),
    email: z.string().trim().email("Valid tenant email is required"),
    userName: z.string().trim().optional().nullable(),
    rating: z.coerce.number().int().min(1, "Minimum rating is 1").max(5, "Maximum rating is 5").default(5),
    reviewText: z.string().trim().optional(),
    comment: z.string().trim().optional(),
  })
  .refine((data) => Boolean((data.reviewText || data.comment || "").trim().length >= 3), {
    message: "Review text must be at least 3 characters",
    path: ["reviewText"],
  });

export const toggleFavoriteBodySchema = z.object({
  userId: z.string().trim().min(1, "userId is required"),
  propertyId: z.string().trim().min(1, "propertyId is required"),
});

export const updateProfileBodySchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  name: z.string().trim().min(2, "Name must be at least 2 characters").optional(),
  phone: z.string().trim().optional().nullable(),
  address: z.string().trim().optional().nullable(),
  bio: z.string().trim().max(1000).optional().nullable(),
});

export const updateUserRoleBodySchema = z.object({
  role: z.enum(["Tenant", "Owner", "Admin"], {
    error: "Role must be Tenant, Owner, or Admin",
  }),
});
