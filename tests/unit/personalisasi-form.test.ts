import { describe, expect, it } from "vitest";
import {
  budgetLabelFromRange,
  preferencesFromSaved,
  prioritiesToRanking,
  rankingToPriorities,
} from "@/lib/personalisasi-form";

describe("budgetLabelFromRange", () => {
  it("maps saved ranges back to dropdown labels", () => {
    expect(budgetLabelFromRange(0, 2_000_000)).toBe("0 - 2 juta");
    expect(budgetLabelFromRange(4_000_000, 6_000_000)).toBe("4 - 6 juta");
    expect(budgetLabelFromRange(8_000_000, null)).toBe("8 juta+");
  });

  it("falls back to the first option for unknown ranges", () => {
    expect(budgetLabelFromRange(null, null)).toBe("0 - 2 juta");
  });
});

describe("preferencesFromSaved", () => {
  it("turns saved flags into the facility button labels", () => {
    expect(preferencesFromSaved({ prefAc: true, prefParkirMobil: true, prefFurnished: false })).toEqual([
      "Parkir Mobil",
      "AC",
    ]);
  });
});

describe("prioritiesToRanking / rankingToPriorities", () => {
  it("places each saved criterion on its tier and round-trips", () => {
    const saved = { budget: 1, location: 3, facilities: 2 };
    const ranking = prioritiesToRanking(saved);
    expect(ranking).toEqual({ high: "location", medium: "facilities", low: "budget" });
    expect(rankingToPriorities(ranking)).toEqual(saved);
  });

  it("leaves the tiers empty when nothing was saved", () => {
    expect(prioritiesToRanking(null)).toEqual({ high: null, medium: null, low: null });
  });

  it("leaves the tiers empty when levels are not one per tier", () => {
    expect(prioritiesToRanking({ budget: 1, location: 1, facilities: 3 })).toEqual({
      high: null,
      medium: null,
      low: null,
    });
  });
});
