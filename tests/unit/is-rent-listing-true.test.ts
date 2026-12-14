import { describe, expect, it } from "vitest";
import { isRentListing } from "@/lib/property-input";


describe("isRentListing (banner properti di halaman chat)", () => {
  it("properti sewa baru dari form owner (SEWA) dianggap sewa", () => {
    expect(isRentListing("SEWA")).toBe(true);
  });

  it("data lama RENT / KOSAN tetap dianggap sewa", () => {
    expect(isRentListing("RENT")).toBe(true);
    expect(isRentListing("KOSAN")).toBe(true);
  });

  it("properti jual (JUAL / SALE / SELL) bukan sewa", () => {
    expect(isRentListing("JUAL")).toBe(false);
    expect(isRentListing("SALE")).toBe(false);
    expect(isRentListing("SELL")).toBe(false);
  });

  it("tidak peka huruf besar/kecil dan spasi", () => {
    expect(isRentListing(" sewa ")).toBe(true);
  });
});
