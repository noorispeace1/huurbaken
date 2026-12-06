import express, { type Express, type Request, type RequestHandler, type Response } from "express";
import cors from "cors";
import * as helmetPkg from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import routes from "./routes/index.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

const app: Express = express();

const configuredOrigins = env.clientUrl
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...configuredOrigins,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const helmetMiddleware =
  (helmetPkg as unknown as { default?: () => RequestHandler }).default ??
  (helmetPkg as unknown as () => RequestHandler);

app.use(helmetMiddleware());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/+$/, "");
      if (
        allowedOrigins.has(cleanOrigin) ||
        /^https:\/\/(huurbaken|rent-desh)[a-z0-9-]*\.vercel\.app$/i.test(cleanOrigin)
      ) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

app.get("/", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "Huurbaken Backend API",
    stack: "Express.js + TypeScript + Prisma + PostgreSQL",
  });
});

app.get("/health", async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      error: error instanceof Error ? error.message : "Database error",
    });
  }
});

app.use(routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
