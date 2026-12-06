import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { withMongoIds } from "../utils/serialize.js";

export const getFavoriteIdsByUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    select: { propertyId: true },
  });
  return res.json(favorites.map((fav) => fav.propertyId));
});

export const getFavoritesByUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: { property: true },
    orderBy: { createdAt: "desc" },
  });
  const properties = favorites.map((fav) => fav.property).filter((prop) => Boolean(prop));
  return res.json(withMongoIds(properties));
});

export const toggleFavorite = asyncHandler(async (req: Request, res: Response) => {
  const { userId, propertyId } = (req.body || {}) as {
    userId?: string;
    propertyId?: string;
  };

  if (!userId || !propertyId) {
    return res.status(400).json({
      success: false,
      error: "userId and propertyId are required",
    });
  }

  const existing = await prisma.favorite.findUnique({
    where: { userId_propertyId: { userId, propertyId } },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return res.json({ favorited: false });
  }

  await prisma.favorite.create({
    data: { userId, propertyId },
  });
  return res.json({ favorited: true });
});
