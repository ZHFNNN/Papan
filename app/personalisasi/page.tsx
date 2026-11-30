'use client';

// Onboarding personalisasi setelah login pertama.
// Isi form ada di components/personalisasi/PersonalisasiForm.tsx (dipakai juga oleh halaman profil).

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import styles from './page.module.css';
import PersonalisasiForm from '@/components/personalisasi/PersonalisasiForm';

export default function PersonalisasiPage() {
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push(`/login?callbackUrl=${encodeURIComponent('/personalisasi')}`);
    }
  }, [status, router]);

  return (
    <div className={styles.page}>
      <div className={styles.bgAnim} aria-hidden="true">
        <span className={`${styles.dropCircle} ${styles.dropOne}`} />
        <span className={`${styles.dropCircle} ${styles.dropTwo}`} />
        <span className={`${styles.dropCircle} ${styles.dropThree}`} />
        <span className={`${styles.dropCircle} ${styles.dropFour}`} />
        <span className={`${styles.dropCircle} ${styles.dropFive}`} />
        <span className={`${styles.dropCircle} ${styles.dropSix}`} />
        <span className={`${styles.dropCircle} ${styles.dropSeven}`} />
        <span className={`${styles.dropCircle} ${styles.dropEight}`} />
        <span className={`${styles.dropCircle} ${styles.dropNine}`} />
      </div>

      <div className={styles.wrapper}>
        <PersonalisasiForm mode="onboarding" />
      </div>
    </div>
  );
}
