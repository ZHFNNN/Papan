# Persiapan UAS PPL II: Menjalankan Papan di Laptop Sendiri

Panduan ini untuk setiap anggota tim supaya seluruh aplikasi (frontend, backend, database + data contoh) bisa berjalan di laptop masing-masing sebelum UAS. Untuk gambaran umum proyek, lihat [README.md](README.md).

Setiap anggota memakai **database PostgreSQL lokal sendiri** (lewat Docker), bukan database Supabase production. Dengan begitu perubahan skema saat development tidak mengganggu data production maupun laptop anggota lain.

## Prasyarat
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (harus sudah berjalan sebelum langkah 2)
- Git

## 1. Clone & install dependencies
```bash
git clone https://github.com/ZHFNNN/Papan.git
cd Papan
npm install
```

## 2. Jalankan database lokal
```bash
docker compose up -d
```
Perintah ini menjalankan PostgreSQL 16 di `localhost:5433` (user `papan`, password `papan`, database `papan`). Port 5433 dipakai supaya tidak bentrok dengan PostgreSQL yang mungkin sudah terpasang di laptop (port 5432). Data tersimpan di volume Docker, jadi tidak hilang saat container dimatikan.

## 3. Siapkan file `.env`
Salin `.env.example` menjadi `.env`:
```bash
# macOS / Linux / Git Bash
cp .env.example .env
```
```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Lalu isi minimal nilai berikut untuk development lokal:
```env
DATABASE_URL="postgresql://papan:papan@localhost:5433/papan"
DIRECT_URL="postgresql://papan:papan@localhost:5433/papan"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="isi-string-acak-minimal-32-karakter"
```

Kunci lain hanya dibutuhkan untuk fitur tertentu. Nilainya dibagikan Lead lewat jalur privat, **jangan di-commit**:

| Variabel | Dipakai untuk |
| --- | --- |
| `CLOUDINARY_*` | Upload foto properti, review, dan KYC |
| `SMTP_*` | Email verifikasi saat registrasi akun baru |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Login dengan Google |
| `MIDTRANS_SERVER_KEY`, `MIDTRANS_IS_PRODUCTION=false` | Pembayaran Property Boost (mode sandbox) |
| `CRON_SECRET` | Endpoint `/api/cron/*` |

## 4. Buat tabel & isi data contoh
```bash
npx prisma generate
npx prisma db push
npm run prisma:seed
```
Seed mengisi 10 fasilitas, 225 properti contoh (Jakarta, Bandung, Surabaya, Yogyakarta, Semarang), dan akun dummy di bawah. Seed aman dijalankan berulang kali.

> Seed hanya mau berjalan kalau `DATABASE_URL` mengarah ke database lokal (`localhost`), karena seed membuat akun ADMIN dengan password umum. Jangan menjalankan seed ke database production.

## 5. Jalankan server dev
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser.

## Akun dummy

Semua akun sudah terverifikasi emailnya dan bisa langsung login lewat form email & password.

| Role | Email | Password | Keterangan |
| --- | --- | --- | --- |
| USER (pencari) | `user-demo@papan.local` | `password123` | Personalisasi sudah terisi (Bandung, Mahasiswa, budget 0–2 juta), rekomendasi DSS langsung tampil |
| OWNER | `owner-demo@papan.local` | `password123` | KYC `APPROVED`, pemilik 225 properti contoh |
| ADMIN | `admin-demo@papan.local` | `password123` | Akses dashboard admin |

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `Can't reach database server at localhost:5433` | Pastikan Docker Desktop berjalan, lalu `docker compose up -d`. Cek dengan `docker ps`. |
| `Seed dibatalkan: DATABASE_URL mengarah ke host ...` | `DATABASE_URL` di `.env` masih mengarah ke Supabase. Ganti dengan URL lokal di langkah 3. |
| Login gagal / redirect ke domain lain | Pastikan `NEXTAUTH_URL="http://localhost:3000"` dan `NEXTAUTH_SECRET` sudah diisi, lalu restart `npm run dev`. |
| Ingin mengulang database dari nol | `docker compose down -v`, lalu ulangi langkah 2 dan 4. |
| Mematikan database | `docker compose stop` (data tetap tersimpan). |
