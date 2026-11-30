'use client';

// Edit personalisasi dari halaman profil.
// Isi form ada di components/personalisasi/PersonalisasiForm.tsx (dipakai juga oleh onboarding),
// jadi tampilannya selalu sama dengan personalisasi saat awal login.

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Sidebar from '@/components/Sidebar';
import PersonalisasiForm from '@/components/personalisasi/PersonalisasiForm';
import styles from './page.module.css';

export default function ProfilePersonalisasiPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className={styles.page}>
      <Navbar />

      <div className={styles.contentArea}>
        <div className={styles.container}>
          <div className={styles.sidebarArea}>
            <Sidebar
              collapsed={sidebarCollapsed}
              onToggle={() => setSidebarCollapsed((prev) => !prev)}
            />
          </div>

          <div className={styles.mainContent}>
            <div className={styles.formCard}>
              <PersonalisasiForm mode="edit" />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
