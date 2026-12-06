import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";

const server = app.listen(env.port, () => {
  console.log(`Huurbaken Express TypeScript server listening on http://127.0.0.1:${env.port}`);
});

let isShuttingDown = false;

const shutdown = (reason: string, exitCode = 0) => {
  if (isShuttingDown) return;
  isShuttingDown = true;

  console.log(`\nReceived ${reason}. Closing server and database connections...`);
  server.close(async () => {
    try {
      await prisma.$disconnect();
    } catch (disconnectErr) {
      console.error("[Shutdown] Error disconnecting Prisma:", disconnectErr);
    } finally {
      process.exit(exitCode);
    }
  });
};

process.on("SIGINT", () => shutdown("SIGINT", 0));
process.on("SIGTERM", () => shutdown("SIGTERM", 0));

process.on("unhandledRejection", (reason) => {
  console.error("[Global Backend Error] Unhandled Promise Rejection:", reason);
});

process.on("uncaughtException", (error) => {
  console.error("[Global Backend Error] Uncaught Exception:", error);
  shutdown("uncaughtException", 1);
});
