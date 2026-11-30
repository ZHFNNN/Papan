import { describe, expect, it } from "vitest";
import { getSafeCallbackPath } from "@/lib/safe-callback";

describe("getSafeCallbackPath", () => {
  it("keeps internal paths, including query strings", () => {
    expect(getSafeCallbackPath("/bookmark")).toBe("/bookmark");
    expect(getSafeCallbackPath("/chat/abc123")).toBe("/chat/abc123");
    expect(getSafeCallbackPath("/search?q=kost")).toBe("/search?q=kost");
  });

  it("returns null when there is no callback", () => {
    expect(getSafeCallbackPath(null)).toBeNull();
    expect(getSafeCallbackPath(undefined)).toBeNull();
    expect(getSafeCallbackPath("")).toBeNull();
  });

  it("rejects external and protocol-relative URLs (open redirect)", () => {
    expect(getSafeCallbackPath("https://evil.com")).toBeNull();
    expect(getSafeCallbackPath("//evil.com")).toBeNull();
    expect(getSafeCallbackPath("/\\evil.com")).toBeNull();
    expect(getSafeCallbackPath("javascript:alert(1)")).toBeNull();
    expect(getSafeCallbackPath("bookmark")).toBeNull();
  });

  it("rejects the login page itself to avoid a redirect loop", () => {
    expect(getSafeCallbackPath("/login")).toBeNull();
    expect(getSafeCallbackPath("/login?callbackUrl=%2Fbookmark")).toBeNull();
  });
});
