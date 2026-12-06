import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";
import { ApiError, errorHandler } from "../src/middleware/errorHandler.js";
import { withMongoId } from "../src/utils/serialize.js";

test("withMongoId exposes both _id and id", () => {
  const result = withMongoId({ id: "prop_123", title: "Gulshan Flat" });
  assert.deepEqual(result, {
    _id: "prop_123",
    id: "prop_123",
    title: "Gulshan Flat",
  });
  assert.equal(withMongoId(null), null);
});

test("Express TypeScript app health, JWT auth guard, and 404 handling", async (t) => {
  const originalFindUnique = prisma.user.findUnique;
  (prisma.user as unknown as { findUnique: () => Promise<null> }).findUnique = async () => null;

  const server = app.listen(0);
  const { port } = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${port}`;

  t.after(async () => {
    prisma.user.findUnique = originalFindUnique;
    await new Promise<void>((resolve) => server.close(() => resolve()));
    await prisma.$disconnect();
  });

  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);
  const rootJson = (await rootRes.json()) as { status: string };
  assert.equal(rootJson.status, "ok");

  const jwtMissingRes = await fetch(`${baseUrl}/jwt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(jwtMissingRes.status, 400);

  const jwtRes = await fetch(`${baseUrl}/jwt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "rafiq.owner@rentdesh.com" }),
  });
  assert.equal(jwtRes.status, 200);
  const jwtJson = (await jwtRes.json()) as { token: string };
  assert.ok(typeof jwtJson.token === "string" && jwtJson.token.length > 20);

  const unauthRes = await fetch(`${baseUrl}/property`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Test" }),
  });
  assert.equal(unauthRes.status, 401);

  const missingPropRes = await fetch(`${baseUrl}/property`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${jwtJson.token}`,
    },
    body: JSON.stringify({ title: "Only Title" }),
  });
  assert.equal(missingPropRes.status, 400);

  const notFoundRes = await fetch(`${baseUrl}/non-existent-route`);
  assert.equal(notFoundRes.status, 404);
  const notFoundJson = (await notFoundRes.json()) as { success: boolean; code?: string };
  assert.equal(notFoundJson.success, false);
  assert.equal(notFoundJson.code, "ROUTE_NOT_FOUND");

  const badJsonRes = await fetch(`${baseUrl}/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{invalid-json",
  });
  assert.equal(badJsonRes.status, 400);
  const badJson = (await badJsonRes.json()) as { success: boolean; code?: string };
  assert.equal(badJson.success, false);
  assert.equal(badJson.code, "INVALID_JSON");
});

test("Global errorHandler maps ApiError, Prisma codes, and JWT errors", () => {
  const invoke = (err: Error & { code?: string; statusCode?: number }) => {
    let statusCode = 200;
    let payload: Record<string, unknown> = {};
    const res = {
      headersSent: false,
      status(code: number) {
        statusCode = code;
        return this;
      },
      json(body: Record<string, unknown>) {
        payload = body;
        return this;
      },
    };
    const req = { method: "GET", originalUrl: "/test" };
    errorHandler(err, req as never, res as never, (() => {}) as never);
    return { statusCode, payload };
  };

  const apiErr = invoke(new ApiError(422, "Validation failed", { code: "BAD_INPUT" }));
  assert.equal(apiErr.statusCode, 422);
  assert.equal(apiErr.payload.success, false);
  assert.equal(apiErr.payload.code, "BAD_INPUT");

  const p2025 = invoke(Object.assign(new Error("Missing"), { code: "P2025" }));
  assert.equal(p2025.statusCode, 404);
  assert.equal(p2025.payload.code, "P2025");

  const p2002 = invoke(Object.assign(new Error("Duplicate"), { code: "P2002" }));
  assert.equal(p2002.statusCode, 409);
  assert.equal(p2002.payload.code, "P2002");

  const jwtErr = invoke(Object.assign(new Error("jwt expired"), { name: "TokenExpiredError" }));
  assert.equal(jwtErr.statusCode, 401);
  assert.equal(jwtErr.payload.code, "TOKEN_EXPIRED");
});
