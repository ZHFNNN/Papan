'use client';

import { useEffect } from 'react';

export const UNSAVED_CHANGES_MESSAGE =
  'Perubahan belum disimpan. Yakin ingin meninggalkan halaman ini?';

/**
 * Memperingatkan user kalau meninggalkan halaman saat `when` bernilai true
 * (ada perubahan yang belum disimpan).
 *
 * Dua jalur keluar yang ditangani:
 * 1. Keluar dari aplikasi: refresh, tutup tab, ketik URL lain, atau klik tautan
 *    eksternal. Browser menampilkan dialog bawaannya lewat `beforeunload`
 *    (teksnya tidak bisa diubah oleh aplikasi).
 * 2. Pindah halaman di dalam aplikasi lewat tautan (`<Link>` / `<a>`). App Router
 *    tidak punya event "route change", jadi klik pada tautan internal
 *    dicegat dan ditanyakan lewat `window.confirm`.
 *
 * Tidak ditangani: tombol Back/Forward browser dan `router.push` dari kode.
 * Untuk `router.push` buatan sendiri, panggil `confirm` secara manual.
 */
export function useUnsavedChangesWarning(when: boolean, message = UNSAVED_CHANGES_MESSAGE) {
  useEffect(() => {
    if (!when) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Beberapa browser lama baru menampilkan dialog kalau returnValue diisi
      e.returnValue = '';
    };

    const handleClick = (e: MouseEvent) => {
      // Biarkan klik khusus (tab baru, unduh, dsb.) dan klik yang sudah dibatalkan
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target instanceof Element ? e.target : null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      // Tautan eksternal sudah ditangani beforeunload
      if (url.origin !== window.location.origin) return;
      // Tautan ke halaman yang sama (mis. hash) bukan meninggalkan halaman
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      if (!window.confirm(message)) {
        // Capture phase + stopPropagation: Link milik Next tidak ikut memproses klik ini
        e.preventDefault();
        e.stopPropagation();
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    // `true` = capture, berjalan sebelum handler onClick milik <Link>
    document.addEventListener('click', handleClick, true);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('click', handleClick, true);
    };
  }, [when, message]);
}
