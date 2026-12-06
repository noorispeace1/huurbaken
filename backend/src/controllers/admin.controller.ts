import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { withMongoId, withMongoIds } from "../utils/serialize.js";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [totalUsers, totalProperties, totalBookings, paidBookings, propertyGroups] =
    await Promise.all([
      prisma.user.count(),
      prisma.property.count(),
      prisma.booking.count(),
      prisma.booking.findMany({
        where: { paymentStatus: "PAID" },
        select: { monthlyRent: true, createdAt: true },
      }),
      prisma.property.groupBy({
        by: ["propertyType"],
        _count: { propertyType: true },
      }),
    ]);

  const totalTransactions = paidBookings.reduce((sum, b) => sum + b.monthlyRent, 0);

  const revenueByMonth = new Map<string, number>();
  for (const booking of paidBookings) {
    const month = MONTH_NAMES[new Date(booking.createdAt).getMonth()];
    revenueByMonth.set(month, (revenueByMonth.get(month) || 0) + booking.monthlyRent);
  }

  const currentMonthIdx = new Date().getMonth();
  const monthlyStats = Array.from({ length: 6 }, (_, offset) => {
    const idx = (currentMonthIdx - 5 + offset + 12) % 12;
    const month = MONTH_NAMES[idx];
    return { month, revenue: revenueByMonth.get(month) || 0 };
  });

  const propertyDistribution = propertyGroups.map((group) => ({
    name: group.propertyType.charAt(0).toUpperCase() + group.propertyType.slice(1),
    value: group._count.propertyType,
  }));

  return res.json({
    totalUsers,
    totalProperties,
    totalBookings,
    totalTransactions,
    monthlyStats,
    propertyDistribution,
  });
});

export const getAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
  });
  return res.json(withMongoIds(users));
});

export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const { role } = (req.body || {}) as { role?: string };

  if (!role || !["Tenant", "Owner", "Admin"].includes(role)) {
    return res.status(400).json({
      success: false,
      error: "Invalid role. Expected Tenant, Owner, or Admin",
    });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { role },
  });

  return res.json({ success: true, user: withMongoId(updated) });
});
