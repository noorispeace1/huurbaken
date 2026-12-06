import type { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { asyncHandler } from "../middleware/errorHandler.js";

export const issueJwtToken = asyncHandler(async (req: Request, res: Response) => {
  const { email, name, role } = (req.body || {}) as {
    email?: string;
    name?: string;
    role?: string;
  };

  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required" });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  const payload = {
    email,
    name: existingUser?.name || name || email.split("@")[0],
    role: existingUser?.role || role || "Tenant",
  };

  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });
  return res.json({ token });
});
