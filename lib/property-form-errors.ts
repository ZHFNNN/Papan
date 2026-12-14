/**
 * Memetakan pesan error 400 dari API properti ke field form yang bersangkutan.
 *
 * API (app/api/owner/properties/[id]/route.ts) hanya mengirim `{ message }`,
 * jadi field dicari dari isi pesannya. Kalau suatu hari API mengirim
 * `{ message, field }`, nilai `field` dipakai lebih dulu.
 */
export const PROPERTY_FORM_FIELDS = [
  'title',
  'address',
  'price',
  'description',
  'listingType',
  'category',
  'genderTarget',
  'photos',
  'facilities',
  'discountPercentage',
  'discountActiveUntil',
] as const;

export type PropertyFormField = (typeof PROPERTY_FORM_FIELDS)[number];

// Urutan penting: aturan yang lebih spesifik ditaruh di atas.
const MESSAGE_RULES: ReadonlyArray<{ field: PropertyFormField; pattern: RegExp }> = [
  { field: 'discountActiveUntil', pattern: /tanggal diskon/i },
  { field: 'discountPercentage', pattern: /diskon/i },
  { field: 'genderTarget', pattern: /gender/i },
  { field: 'category', pattern: /kategori/i },
  { field: 'photos', pattern: /foto/i },
];

function isFormField(value: unknown): value is PropertyFormField {
  return typeof value === 'string' && (PROPERTY_FORM_FIELDS as readonly string[]).includes(value);
}

/**
 * @returns field + pesan untuk ditampilkan di bawah field itu, atau `null`
 * kalau error tidak bisa dikaitkan ke satu field (mis. "Data tidak lengkap.")
 * sehingga pemanggil menampilkannya di banner umum.
 */
export function resolveServerFieldError(
  body: unknown,
): { field: PropertyFormField; message: string } | null {
  if (!body || typeof body !== 'object') return null;

  const { message, field } = body as { message?: unknown; field?: unknown };
  if (typeof message !== 'string' || !message.trim()) return null;

  if (isFormField(field)) return { field, message };

  const rule = MESSAGE_RULES.find((r) => r.pattern.test(message));
  return rule ? { field: rule.field, message } : null;
}
