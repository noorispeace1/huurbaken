import type { Request, Response } from "express";
import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { withMongoId, withMongoIds } from "../utils/serialize.js";

export interface CreateNotificationInput {
  type: string;
  title: string;
  message: string;
  targetRole?: string | null;
  targetEmail?: string | null;
  actorEmail?: string | null;
  link?: string | null;
}

/**
 * Persists a notification without failing the caller if notification creation fails.
 */
export const createNotificationRecord = async (input: CreateNotificationInput): Promise<void> => {
  try {
    await prisma.notification.create({
      data: {
        type: input.type,
        title: input.title,
        message: input.message,
        targetRole: input.targetRole ?? null,
        targetEmail: input.targetEmail ?? null,
        actorEmail: input.actorEmail ?? null,
        link: input.link ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
};

const buildNotificationWhere = (role?: string, email?: string): Prisma.NotificationWhereInput => {
  const normalizedRole = role
    ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
    : "";
  const conditions: Prisma.NotificationWhereInput[] = [];

  if (email) {
    conditions.push({ targetEmail: { equals: email, mode: "insensitive" } });
  }

  if (normalizedRole === "Admin") {
    conditions.push({ targetRole: "Admin" });
  } else if (normalizedRole === "Owner") {
    conditions.push({ targetRole: "Owner", targetEmail: null });
  } else if (normalizedRole === "Tenant") {
    conditions.push({ targetRole: "Tenant", targetEmail: null });
  }

  conditions.push({ targetRole: "ALL" });

  return { OR: conditions };
};

export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const role = typeof req.query.role === "string" ? req.query.role : undefined;
  const email = typeof req.query.email === "string" ? req.query.email : undefined;
  const where = buildNotificationWhere(role, email);

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.notification.count({
      where: { ...where, isRead: false },
    }),
  ]);

  return res.json({
    notifications: withMongoIds(notifications),
    unreadCount,
  });
});

export const markNotificationRead = asyncHandler(async (req: Request, res: Response) => {
  const updated = await prisma.notification.update({
    where: { id: String(req.params.id) },
    data: { isRead: true },
  });
  return res.json({ success: true, notification: withMongoId(updated) });
});

export const markAllNotificationsRead = asyncHandler(async (req: Request, res: Response) => {
  const { role, email } = (req.body || {}) as { role?: string; email?: string };
  const where = buildNotificationWhere(role, email);

  const result = await prisma.notification.updateMany({
    where: { ...where, isRead: false },
    data: { isRead: true },
  });

  return res.json({ success: true, updatedCount: result.count });
});
