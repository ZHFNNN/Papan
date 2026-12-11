# Persiapan UAS PPL II: Menjalankan Papan di Laptop Sendiri

Panduan ini untuk setiap anggota tim supaya seluruh aplikasi (frontend, backend, database + data contoh) bisa berjalan di laptop masing-masing sebelum UAS. Untuk gambaran umum proyek, lihat [README.md](README.md).

Setiap anggota memakai **database PostgreSQL lokal sendiri** (lewat Docker), bukan database Supabase production. Dengan begitu perubahan skema saat development tidak mengganggu data production maupun laptop anggota lain.

## Prasyarat
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (harus sudah berjalan sebelum langkah 2, lihat cara memastikannya di langkah 2)
- Git

## 1. Clone & install dependencies
```bash
git clone https://github.com/ZHFNNN/Papan.git
cd Papan
npm install
```

## 2. Jalankan database lokal

**Nyalakan Docker Desktop dulu:**
1. Buka aplikasi **Docker Desktop** dari Start Menu.
2. Tunggu sampai di pojok kiri bawah jendela Docker Desktop muncul status **Engine running** (hijau). Biasanya 30 detik sampai 1 menit, lebih lama saat pertama kali dibuka setelah laptop menyala. Kalau masih *Starting...*, tunggu.
3. Pastikan dari terminal:
   ```bash
   docker info
   ```
   Kalau keluar info panjang tanpa error, Docker sudah siap. Kalau muncul `failed to connect to the docker API ... daemon is running`, Docker Desktop belum menyala atau masih loading.

**Lalu jalankan database:**
```bash
docker compose up -d
```
Perintah ini menjalankan PostgreSQL 16 di `localhost:5433` (user `papan`, password `papan`, database `papan`). Port 5433 dipakai supaya tidak bentrok dengan PostgreSQL yang mungkin sudah terpasang di laptop (port 5432). Data tersimpan di volume Docker, jadi tidak hilang saat container dimatikan.

## 3. Siapkan file `.env`
Pakai file `.env` yang dibagikan Lead. Lalu pastikan nilai berikut sudah mengarah ke lokal:
```env
DATABASE_URL="postgresql://papan:papan@localhost:5433/papan"
DIRECT_URL="postgresql://papan:papan@localhost:5433/papan"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="isi-string-acak-minimal-32-karakter"
```

Untuk `NEXTAUTH_SECRET`, buat string acak dengan perintah berikut lalu tempel hasilnya di antara tanda kutip:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

File `.env` berisi kunci rahasia tim, jadi jangan di-commit dan jangan dibagikan di grup publik.

## 4. Buat tabel & isi data contoh
```bash
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```
`migrate deploy` menjalankan semua file di `prisma/migrations` secara berurutan, sehingga skema database lokal sama persis dengan production.
Seed mengisi 10 fasilitas, 225 properti contoh (Jakarta, Bandung, Surabaya, Yogyakarta, Semarang), dan akun dummy di bawah. Seed aman dijalankan berulang kali.

> Seed hanya mau berjalan kalau `DATABASE_URL` mengarah ke database lokal (`localhost`).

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
| `failed to connect to the docker API ... daemon is running` | Docker Desktop belum dibuka atau engine-nya belum siap. Buka Docker Desktop, tunggu status *Engine running*, lalu ulangi perintahnya. |
| `Can't reach database server at localhost:5433` | Pastikan Docker Desktop berjalan, lalu `docker compose up -d`. Cek dengan `docker ps`. |
| `Seed dibatalkan: DATABASE_URL mengarah ke host ...` | `DATABASE_URL` di `.env` masih mengarah ke Supabase. Ganti dengan URL lokal di langkah 3. |
| Login gagal / redirect ke domain lain | Pastikan `NEXTAUTH_URL="http://localhost:3000"` dan `NEXTAUTH_SECRET` sudah diisi, lalu restart `npm run dev`. |
| `migrate deploy` gagal dengan `P3005` (database tidak kosong), atau `migrate dev` meminta reset | Database lokal dibuat dengan cara lama (`db push`). Ulang dari nol: `docker compose down -v`, `docker compose up -d`, lalu langkah 4. |
| Ingin mengulang database dari nol | `docker compose down -v`, lalu ulangi langkah 2 dan 4. |
| Mematikan database | `docker compose stop` (data tetap tersimpan). |
