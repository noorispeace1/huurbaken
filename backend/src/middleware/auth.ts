import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { JwtUserPayload } from "../types/express.js";

/**
 * Verifies the Bearer JWT token issued by POST /jwt.
 */
export const verifyToken = (req: Request, res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ success: false, error: "Unauthorized: Missing token" });
    return;
  }

  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, env.jwtSecret) as JwtUserPayload;
    next();
  } catch {
    res.status(401).json({ success: false, error: "Unauthorized: Invalid or expired token" });
  }
};
