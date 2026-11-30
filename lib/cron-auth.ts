// lib/cron-auth.ts
// Otorisasi endpoint cron. Vercel Cron memanggil endpoint dengan header
// `Authorization: Bearer <CRON_SECRET>`; request lain harus ditolak.

import { timingSafeEqual } from "node:crypto";

/**
 * True hanya jika header Authorization = `Bearer <CRON_SECRET>`.
 * Fail-closed: kalau CRON_SECRET belum diset, semua request ditolak.
 */
export function isAuthorizedCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;

  const header = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);

  // timingSafeEqual butuh panjang sama; cek panjang dulu agar tidak throw
  return received.length === expected.length && timingSafeEqual(received, expected);
}
