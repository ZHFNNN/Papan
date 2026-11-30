import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { hash } from "bcryptjs";

/**
 * Unit test untuk `authorize` di provider credentials (lib/auth.ts).
 * Database diganti mock, jadi test tidak butuh database sungguhan.
 */

const findUnique = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: { user: { findUnique: (...args: unknown[]) => findUnique(...args) } },
}));
vi.mock("@next-auth/prisma-adapter", () => ({ PrismaAdapter: () => ({}) }));

import { authOptions } from "@/lib/auth";
import { EMAIL_NOT_VERIFIED } from "@/lib/auth-errors";

type Authorize = (credentials: Record<string, string>) => Promise<unknown>;

function getAuthorize(): Authorize {
  const provider = authOptions.providers.find((p) => p.id === "credentials") as unknown as {
    options: { authorize: Authorize };
  };
  return provider.options.authorize;
}

let passwordHash: string;

beforeAll(async () => {
  passwordHash = await hash("papan123", 4);
});

beforeEach(() => {
  findUnique.mockReset();
});

const baseUser = {
  id: "u1",
  email: "user@papan.test",
  name: "User",
  role: "USER",
  kycStatus: "NONE",
};

describe("credentials authorize", () => {
  it("logs in a verified user with the right password", async () => {
    findUnique.mockResolvedValue({ ...baseUser, passwordHash, emailVerified: new Date() });
    await expect(getAuthorize()({ email: "user@papan.test", password: "papan123" })).resolves.toMatchObject({
      id: "u1",
      email: "user@papan.test",
    });
  });

  it("tells an unverified user to verify their email when the password is right", async () => {
    findUnique.mockResolvedValue({ ...baseUser, passwordHash, emailVerified: null });
    await expect(getAuthorize()({ email: "user@papan.test", password: "papan123" })).rejects.toThrow(
      EMAIL_NOT_VERIFIED,
    );
  });

  it("does not reveal the verification status when the password is wrong", async () => {
    findUnique.mockResolvedValue({ ...baseUser, passwordHash, emailVerified: null });
    await expect(getAuthorize()({ email: "user@papan.test", password: "salah123" })).resolves.toBeNull();
  });

  it("rejects unknown emails and Google-only accounts", async () => {
    findUnique.mockResolvedValue(null);
    await expect(getAuthorize()({ email: "nobody@papan.test", password: "papan123" })).resolves.toBeNull();

    findUnique.mockResolvedValue({ ...baseUser, passwordHash: null, emailVerified: new Date() });
    await expect(getAuthorize()({ email: "user@papan.test", password: "papan123" })).resolves.toBeNull();
  });
});
