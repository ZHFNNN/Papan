import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Unit test untuk PATCH /api/admin/kyc/[id]/reject.
 * Database dan sesi admin di-mock, jadi test tidak butuh database sungguhan.
 */

const { requireAdmin, kycFindUnique, kycUpdate, userUpdate } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  kycFindUnique: vi.fn(),
  kycUpdate: vi.fn(),
  userUpdate: vi.fn(),
}));

vi.mock("@/lib/require-user", () => ({ requireAdmin }));
vi.mock("@/lib/auth", () => ({ invalidateRoleCache: vi.fn() }));
vi.mock("@/lib/prisma", () => {
  const tx = { kycSubmission: { update: kycUpdate }, user: { update: userUpdate } };
  return {
    prisma: {
      kycSubmission: { findUnique: kycFindUnique },
      $transaction: async (fn: (t: typeof tx) => Promise<unknown>) => fn(tx),
    },
  };
});

import { PATCH } from "@/app/api/admin/kyc/[id]/reject/route";
import { KYC_REJECT_REASON_MESSAGE } from "@/lib/kyc-review";

async function reject(body: unknown) {
  const request = new Request("http://localhost/api/admin/kyc/kyc-1/reject", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  const res = (await PATCH(request, { params: Promise.resolve({ id: "kyc-1" }) }))!;
  return { status: res.status, json: (await res.json()) as { message: string } };
}

beforeEach(() => {
  vi.clearAllMocks();
  requireAdmin.mockResolvedValue({ session: { user: { id: "admin-1" } } });
  kycFindUnique.mockResolvedValue({ id: "kyc-1", userId: "owner-1" });
  kycUpdate.mockImplementation(async ({ data }: { data: object }) => ({ id: "kyc-1", ...data }));
  userUpdate.mockResolvedValue({});
});

describe("PATCH /api/admin/kyc/[id]/reject", () => {
  it("explains the minimum length when the note is too short", async () => {
    const res = await reject({ reason: "ab" });
    expect(res.status).toBe(400);
    expect(res.json.message).toBe(KYC_REJECT_REASON_MESSAGE);
    expect(kycUpdate).not.toHaveBeenCalled();
  });

  it("does not count surrounding spaces toward the minimum", async () => {
    const res = await reject({ reason: "  ab  " });
    expect(res.status).toBe(400);
    expect(res.json.message).toBe(KYC_REJECT_REASON_MESSAGE);
  });

  it("explains the rule when the note is missing or the body is not JSON", async () => {
    expect((await reject({})).json.message).toBe(KYC_REJECT_REASON_MESSAGE);
    const notJson = await reject("bukan json");
    expect(notJson.status).toBe(400);
    expect(notJson.json.message).toBe(KYC_REJECT_REASON_MESSAGE);
  });

  it("rejects the submission with a valid note", async () => {
    const res = await reject({ reason: "  Foto KTP buram  " });
    expect(res.status).toBe(200);
    expect(kycUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: "REJECTED", adminNotes: "Foto KTP buram" }) }),
    );
    expect(userUpdate).toHaveBeenCalledWith({ where: { id: "owner-1" }, data: { kycStatus: "REJECTED" } });
  });
});
