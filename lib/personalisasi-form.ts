/**
 * Logika data form personalisasi (tanpa UI), dipakai oleh
 * components/personalisasi/PersonalisasiForm.tsx.
 */

export type CriteriaKey = 'budget' | 'location' | 'facilities';
export type PriorityTier = 'high' | 'medium' | 'low';
export type PriorityRanking = Record<PriorityTier, CriteriaKey | null>;
export type Priorities = Record<CriteriaKey, number>;

/** level dikirim ke API: 3 = paling penting, 2 = penting, 1 = biasa saja */
export const TIER_LEVEL: Record<PriorityTier, number> = { high: 3, medium: 2, low: 1 };

export const EMPTY_RANKING: PriorityRanking = { high: null, medium: null, low: null };

const BUDGET_LABEL_MAP: Record<string, string> = {
  '0-2000000': '0 - 2 juta',
  '2000000-4000000': '2 - 4 juta',
  '4000000-6000000': '4 - 6 juta',
  '6000000-8000000': '6 - 8 juta',
};

/** budgetMin/budgetMax tersimpan → label dropdown ("2 - 4 juta"). */
export function budgetLabelFromRange(min: number | null | undefined, max: number | null | undefined): string {
  return BUDGET_LABEL_MAP[`${min ?? ''}-${max ?? ''}`] ?? ((min ?? 0) >= 8_000_000 ? '8 juta+' : '0 - 2 juta');
}

export type SavedPersonalization = {
  location?: string | null;
  occupation?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  gender?: string | null;
  prefFurnished?: boolean;
  prefUnfurnished?: boolean;
  prefPetFriendly?: boolean;
  prefParkirMobil?: boolean;
  prefAc?: boolean;
  prefWaterHeater?: boolean;
  prefDekatTransportasi?: boolean;
  priorities?: Priorities | null;
};

/** Flag preferensi tersimpan → label tombol fasilitas yang aktif. */
export function preferencesFromSaved(data: SavedPersonalization): string[] {
  const prefs: string[] = [];
  if (data.prefFurnished) prefs.push('Furnished');
  if (data.prefUnfurnished) prefs.push('Unfurnished');
  if (data.prefPetFriendly) prefs.push('Pet-friendly');
  if (data.prefParkirMobil) prefs.push('Parkir Mobil');
  if (data.prefAc) prefs.push('AC');
  if (data.prefWaterHeater) prefs.push('Water Heater');
  if (data.prefDekatTransportasi) prefs.push('Dekat transportasi umum');
  return prefs;
}

/**
 * Prioritas tersimpan ({ budget: 3, location: 1, facilities: 2 }) → susunan tingkat.
 * Hanya diisi kalau level-nya tepat 3, 2, 1 (satu kriteria per tingkat, seperti yang
 * disimpan form ini). Selain itu dikosongkan supaya pengguna menyusun ulang.
 */
export function prioritiesToRanking(priorities: Priorities | null | undefined): PriorityRanking {
  if (!priorities) return { ...EMPTY_RANKING };
  const ranking: PriorityRanking = { ...EMPTY_RANKING };
  for (const tier of Object.keys(TIER_LEVEL) as PriorityTier[]) {
    const keys = (Object.keys(priorities) as CriteriaKey[]).filter((k) => priorities[k] === TIER_LEVEL[tier]);
    if (keys.length !== 1) return { ...EMPTY_RANKING };
    ranking[tier] = keys[0];
  }
  return ranking;
}

/** Susunan tingkat → { budget, location, facilities } berisi level 1-3. */
export function rankingToPriorities(ranking: PriorityRanking): Priorities {
  const priorities = {} as Priorities;
  for (const tier of Object.keys(TIER_LEVEL) as PriorityTier[]) {
    const key = ranking[tier];
    if (key) priorities[key] = TIER_LEVEL[tier];
  }
  return priorities;
}
