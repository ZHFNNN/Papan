import { describe, expect, it } from "vitest";
import { resolveServerFieldError } from "@/lib/property-form-errors";
import { DUPLICATE_PHOTO_API_MESSAGE } from "@/lib/photo-hash";
import { KOSAN_GENDER_REQUIRED_MESSAGE } from "@/lib/property-input";

describe("resolveServerFieldError", () => {
  it("maps the messages sent by PATCH /api/owner/properties/[id] to their field", () => {
    const cases: Array<[string, string]> = [
      ["Diskon harus berupa bilangan bulat antara 1-99.", "discountPercentage"],
      ["Format tanggal diskon tidak valid.", "discountActiveUntil"],
      ["Kategori properti tidak valid.", "category"],
      [KOSAN_GENDER_REQUIRED_MESSAGE, "genderTarget"],
      ["Minimal 4 foto properti.", "photos"],
      [DUPLICATE_PHOTO_API_MESSAGE, "photos"],
    ];

    for (const [message, field] of cases) {
      expect(resolveServerFieldError({ message })).toEqual({ field, message });
    }
  });

  it("prefers an explicit valid `field` from the server", () => {
    expect(resolveServerFieldError({ message: "Judul sudah dipakai.", field: "title" })).toEqual({
      field: "title",
      message: "Judul sudah dipakai.",
    });
  });

  it("ignores an unknown `field` and falls back to the message", () => {
    expect(resolveServerFieldError({ message: "Minimal 4 foto properti.", field: "nope" })).toEqual({
      field: "photos",
      message: "Minimal 4 foto properti.",
    });
  });

  it("returns null when the error belongs to no single field", () => {
    expect(resolveServerFieldError({ message: "Data tidak lengkap." })).toBeNull();
    expect(resolveServerFieldError({ message: "Forbidden" })).toBeNull();
  });

  it("returns null for unexpected response bodies", () => {
    expect(resolveServerFieldError(null)).toBeNull();
    expect(resolveServerFieldError(undefined)).toBeNull();
    expect(resolveServerFieldError("error")).toBeNull();
    expect(resolveServerFieldError({})).toBeNull();
    expect(resolveServerFieldError({ message: "   " })).toBeNull();
    expect(resolveServerFieldError({ message: 42 })).toBeNull();
  });
});
