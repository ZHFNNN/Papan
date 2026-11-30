/**
 * Aturan catatan penolakan KYC, dipakai bersama oleh API
 * (app/api/admin/kyc/[id]/reject) dan form admin (app/admin/kyc).
 * Tidak mengimpor apa pun dari server, jadi aman dipakai di komponen client.
 */
export const KYC_REJECT_REASON_MIN = 3;
export const KYC_REJECT_REASON_MESSAGE = `Catatan penolakan minimal ${KYC_REJECT_REASON_MIN} karakter.`;
