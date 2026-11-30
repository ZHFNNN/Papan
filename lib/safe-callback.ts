/**
 * Ambil `callbackUrl` hanya kalau berupa path internal (mis. "/bookmark").
 * URL absolut ("https://evil.com"), protocol-relative ("//evil.com" atau "/\evil.com"),
 * dan halaman login sendiri ditolak supaya tidak jadi open redirect / loop.
 */
export function getSafeCallbackPath(value: string | null | undefined): string | null {
  if (!value) return null;
  const path = value.trim();
  if (!path.startsWith('/')) return null;
  if (path.startsWith('//') || path.startsWith('/\\')) return null;
  if (path === '/login' || path.startsWith('/login?') || path.startsWith('/login/')) return null;
  return path;
}
