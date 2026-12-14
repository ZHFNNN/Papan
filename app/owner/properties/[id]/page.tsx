'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ConfirmDialog from '@/components/ConfirmDialog';
import { formatPrice } from '@/lib/format-price';
import styles from './page.module.css';

type Property = {
  id: string;
  title: string;
  category: string;
  listingType: string;
  price: string;
  address: string | null;
  city: string | null;
  description: string | null;
  imageUrls: string[];
};

export default function OwnerPropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showDialog, setShowDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // Ambil detail properti saat halaman dibuka
  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/owner/properties/${id}`);

        if (res.status === 404) {
          setNotFound(true);
          return;
        }
        if (!res.ok) throw new Error();

        const json: Property = await res.json();
        setProperty(json);
      } catch {
        setError('Gagal memuat detail properti.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleCancel = () => {
    if (isDeleting) return;
    setShowDialog(false);
    setDeleteError(null);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const res = await fetch(`/api/owner/properties/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();

      router.push('/owner/dashboard');
    } catch {
      setDeleteError('Gagal menghapus properti. Coba lagi.');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <p className={styles.message}>Memuat detail properti...</p>;
  }

  if (notFound) {
    return (
      <div className={styles.message}>
        <p>Data tidak ditemukan.</p>
        <Link href="/owner/dashboard" className={styles.backLink}>
          Kembali ke daftar
        </Link>
      </div>
    );
  }

  if (error || !property) {
    return <p className={styles.message}>{error}</p>;
  }

  return (
    <div className={styles.container}>
      <Link href="/owner/dashboard" className={styles.backLink}>
        ← Kembali ke daftar
      </Link>

      {property.imageUrls[0] && (
        <img src={property.imageUrls[0]} alt={property.title} className={styles.image} />
      )}

      <h1 className={styles.title}>{property.title}</h1>
      <p className={styles.price}>{formatPrice(property.price)}</p>

      <dl className={styles.info}>
        <dt>Kategori</dt>
        <dd>{property.category}</dd>
        <dt>Tipe</dt>
        <dd>{property.listingType}</dd>
        <dt>Alamat</dt>
        <dd>{property.address ?? '-'}</dd>
        <dt>Kota</dt>
        <dd>{property.city ?? '-'}</dd>
      </dl>

      <p className={styles.description}>{property.description ?? 'Tidak ada deskripsi.'}</p>

      <button className={styles.deleteBtn} onClick={() => setShowDialog(true)}>
        Hapus Properti
      </button>

      <ConfirmDialog
        open={showDialog}
        title="Hapus properti?"
        description={`Properti "${property.title}" akan dihapus permanen.`}
        confirmText="Hapus"
        cancelText="Batal"
        loading={isDeleting}
        errorText={deleteError}
        onCancel={handleCancel}
        onConfirm={handleDelete}
      />
    </div>
  );
}
