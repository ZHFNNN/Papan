import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Tests untuk GET /api/cron/pricing-advisor (SEC-06).
 * Endpoint cron hanya boleh dipanggil oleh Vercel Cron, yang mengirim
 * header `Authorization: Bearer <CRON_SECRET>`. Selain itu harus 401
 * dan tidak menyentuh database.
 */

const userFindMany = vi.fn();
const notificationFindMany = vi.fn();
const notificationCreateMany = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findMany: userFindMany },
    notification: { findMany: notificationFindMany, createMany: notificationCreateMany },
  },
}));

const { GET } = await import("@/app/api/cron/pricing-advisor/route");

const SECRET = "test-cron-secret-123";
const URL_CRON = "http://localhost/api/cron/pricing-advisor";

function call(authorization?: string) {
  const headers = authorization ? { authorization } : undefined;
  return GET(new Request(URL_CRON, { headers }));
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("CRON_SECRET", SECRET);
  // Juni (bulan 5) = peak season, supaya request sah benar-benar menjalankan query
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 5, 15));
  userFindMany.mockResolvedValue([]);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("GET /api/cron/pricing-advisor — CRON_SECRET", () => {
  it("rejects a request without Authorization header with 401", async () => {
    const res = await call();
    expect(res.status).toBe(401);
    expect(userFindMany).not.toHaveBeenCalled();
  });

  it("rejects a wrong secret with 401", async () => {
    const res = await call("Bearer wrong-secret");
    expect(res.status).toBe(401);
    expect(userFindMany).not.toHaveBeenCalled();
  });

  it("rejects the right secret without the Bearer scheme", async () => {
    const res = await call(SECRET);
    expect(res.status).toBe(401);
    expect(userFindMany).not.toHaveBeenCalled();
  });

  it("rejects every request when CRON_SECRET is not configured", async () => {
    vi.stubEnv("CRON_SECRET", "");
    expect((await call("Bearer ")).status).toBe(401);
    expect((await call("Bearer undefined")).status).toBe(401);
    expect(userFindMany).not.toHaveBeenCalled();
  });

  it("runs the job when the Bearer secret matches", async () => {
    const res = await call(`Bearer ${SECRET}`);
    expect(res.status).toBe(200);
    expect(userFindMany).toHaveBeenCalledTimes(1);
    await expect(res.json()).resolves.toMatchObject({ created: 0 });
  });
});
