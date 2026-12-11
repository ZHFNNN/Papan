import { hash } from "bcryptjs";
import { KycStatus, Role } from "@prisma/client";
import { prisma } from "../lib/prisma";

const DEFAULT_FACILITIES = [
  { code: "FURNISHED", name: "Furnished" },
  { code: "UNFURNISHED", name: "Unfurnished" },
  { code: "PET_FRIENDLY", name: "Pet-friendly" },
  { code: "PARKIR_MOBIL", name: "Parkir Mobil" },
  { code: "AC", name: "AC" },
  { code: "WATER_HEATER", name: "Water Heater" },
  { code: "DEKAT_TRANSPORTASI", name: "Dekat transportasi umum" },
  { code: "WIFI", name: "WiFi" },
  { code: "KAMAR_MANDI_DALAM", name: "Kamar mandi dalam" },
  { code: "DAPUR", name: "Dapur" },
];

// Hanya untuk development lokal, jangan dipakai di database production.
const DUMMY_PASSWORD = "password123";
const DUMMY_OWNER_EMAIL = "owner-demo@papan.local";
const DUMMY_USER_EMAIL = "user-demo@papan.local";
const DUMMY_ADMIN_EMAIL = "admin-demo@papan.local";

// Komponen deskripsi random agar tidak kembar
const DESC_PARTS = {
  intro: ["Hunian eksklusif", "Tempat tinggal nyaman", "Lokasi premium", "Pilihan cerdas hunian", "Akomodasi terbaik"],
  vibes: ["dengan lingkungan yang tenang", "di pusat keramaian kota", "dengan akses mudah ke perkantoran", "dekat dengan area kampus", "yang aman dan bebas banjir"],
  feature: ["Fasilitas lengkap untuk produktivitas.", "Desain modern minimalis.", "Sangat cocok untuk keluarga.", "Keamanan 24 jam terjamin.", "Pencahayaan sangat baik."]
};

function getRandomDesc() {
  const i = Math.floor(Math.random() * DESC_PARTS.intro.length);
  const v = Math.floor(Math.random() * DESC_PARTS.vibes.length);
  const f = Math.floor(Math.random() * DESC_PARTS.feature.length);
  return `${DESC_PARTS.intro[i]} ${DESC_PARTS.vibes[v]}. ${DESC_PARTS.feature[f]}`;
}

function buildFinalProperties() {
  const result = [];
  const cities = [
    { name: "Jakarta", lat: -6.2088, lng: 106.8456, dists: [
      { d: "Setiabudi", n: ["Kuningan", "Karet", "Sudirman"] },
      { d: "Menteng", n: ["Cikini", "Kebon Sirih", "Gondangdia"] },
      { d: "Tebet", n: ["Manggarai", "Menteng Dalam", "Kebon Baru"] }
    ]},
    { name: "Bandung", lat: -6.9175, lng: 107.6191, dists: [
      { d: "Coblong", n: ["Dago", "Lebak Siliwangi", "Sadang Serang"] },
      { d: "Sukajadi", n: ["Pasteur", "Cipedes", "Sukawarna"] },
      { d: "Lengkong", n: ["Malabar", "Burangrang", "Turangga"] }
    ]},
    { name: "Surabaya", lat: -7.2575, lng: 112.7521, dists: [
      { d: "Gubeng", n: ["Airlangga", "Mojo", "Kertajaya"] },
      { d: "Wonokromo", n: ["Darmo", "Jagir", "Sawunggaling"] },
      { d: "Tegalsari", n: ["Kedungdoro", "Keputran", "Dr. Soetomo"] }
    ]},
    { name: "Yogyakarta", lat: -7.7956, lng: 110.3695, dists: [
      { d: "Gondokusuman", n: ["Terban", "Kotabaru", "Demangan"] },
      { d: "Jetis", n: ["Gowongan", "Cokrodiningratan", "Bumijo"] },
      { d: "Depok", n: ["Caturtunggal", "Maguwoharjo", "Seturan"] }
    ]},
    { name: "Semarang", lat: -6.9932, lng: 110.4203, dists: [
      { d: "Semarang Tengah", n: ["Sekayu", "Miroto", "Brumbungan"] },
      { d: "Tembalang", n: ["Banyumanik", "Bulusan", "Sambiroto"] },
      { d: "Gajahmungkur", n: ["Sampangan", "Bendanduwur", "Lempongsari"] }
    ]}
  ];

  const categories: ('RUMAH' | 'APARTEMEN' | 'KOSAN')[] = ['RUMAH', 'APARTEMEN', 'KOSAN'];
  const baseFacs = ["AC", "WIFI", "WATER_HEATER", "DEKAT_TRANSPORTASI", "KAMAR_MANDI_DALAM", "DAPUR", "PARKIR_MOBIL", "PET_FRIENDLY"];

  let globalCount = 1;

  for (const cityInfo of cities) {
    for (const cat of categories) {
      for (let i = 0; i < 15; i++) {
        // Pilih District & Neighbourhood secara dinamis
        const distData = cityInfo.dists[i % 3];
        const neighbourhood = distData.n[Math.floor(Math.random() * distData.n.length)];

        // Listing Type Logic
        let lType = "RENT";
        if (cat === "RUMAH") lType = "SALE";
        else if (cat === "APARTEMEN") lType = Math.random() > 0.5 ? "SALE" : "RENT";

        // Acak Fasilitas
        const facilityCodes = [...baseFacs].sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 4) + 4);
        facilityCodes.push(Math.random() > 0.5 ? "FURNISHED" : "UNFURNISHED");

        // Harga
        let basePrice = cat === "RUMAH" ? 1_800_000_000 : cat === "APARTEMEN" ? 750_000_000 : 2_000_000;
        if (lType === "RENT" && cat !== "KOSAN") basePrice = 6_000_000;
        const price = basePrice + (Math.floor(Math.random() * 30) * 100_000);

        let title = `${cat.charAt(0) + cat.slice(1).toLowerCase()} di ${neighbourhood} #${globalCount}`;
        let description = getRandomDesc();
        let genderTarget: string | null = null;

        // Variasikan tipe kosan berdasarkan target penghuni (gender)
        if (cat === "KOSAN") {
          const kosTypes: { target: 'PUTRI' | 'PUTRA' | 'CAMPUR'; note: string }[] = [
            { target: "PUTRI", note: "Khusus mahasiswi / karyawati putri." },
            { target: "PUTRA", note: "Khusus mahasiswa / pria." },
            { target: "CAMPUR", note: "Bisa untuk putra maupun putri / pasutri." },
          ];
          const chosen = kosTypes[i % kosTypes.length];
          title = `Kosan di ${neighbourhood} #${globalCount}`;
          description = `${chosen.note} ${description}`;
          genderTarget = chosen.target;
        }

        result.push({
          title,
          category: cat,
          genderTarget,
          description,
          price,
          listingType: lType,
          facilityCodes,
          address: `Jl. Strategis No. ${globalCount}, ${neighbourhood}, ${cityInfo.name}`,
          city: cityInfo.name,
          district: distData.d,
          neighbourhood: neighbourhood,
          latitude: Number((cityInfo.lat + (Math.random() - 0.5) * 0.04).toFixed(6)),
          longitude: Number((cityInfo.lng + (Math.random() - 0.5) * 0.04).toFixed(6)),
          imageUrls: ["https://images.unsplash.com/photo-1560185007-cde436f6a4d0?w=1200"],
        });
        globalCount++;
      }
    }
  }
  return result;
}

// Seed membuat akun ADMIN dengan password yang diketahui umum, jadi hanya boleh
// dijalankan ke database lokal. Set SEED_ALLOW_REMOTE=1 untuk sengaja melewati cek ini.
function assertLocalDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    // URL tidak valid: biarkan Prisma yang melaporkan error koneksinya
    return;
  }
  const isLocal = ["localhost", "127.0.0.1", "::1", "[::1]", "db", "postgres"].includes(host);
  if (!isLocal && process.env.SEED_ALLOW_REMOTE !== "1") {
    throw new Error(
      `Seed dibatalkan: DATABASE_URL mengarah ke host "${host}", bukan database lokal. ` +
        "Seed membuat akun dummy dengan password umum. Set SEED_ALLOW_REMOTE=1 kalau memang sengaja.",
    );
  }
}

async function main() {
  assertLocalDatabase();
  console.log("Membersihkan data lama dan memproses 225 data dengan neighbourhood asli...");

  await Promise.all(DEFAULT_FACILITIES.map(f => prisma.facility.upsert({ where: { code: f.code }, update: {}, create: f })));

  // Akun dummy untuk development lokal. emailVerified wajib diisi karena
  // login credentials menolak akun yang emailnya belum diverifikasi.
  const hashedPassword = await hash(DUMMY_PASSWORD, 10);
  const verifiedAt = new Date();
  const upsertDummy = (email: string, name: string, role: Role, kycStatus: KycStatus) =>
    prisma.user.upsert({
      where: { email },
      update: { name, passwordHash: hashedPassword, role, kycStatus, emailVerified: verifiedAt },
      create: { email, name, passwordHash: hashedPassword, role, kycStatus, emailVerified: verifiedAt },
    });

  const dummyOwner = await upsertDummy(DUMMY_OWNER_EMAIL, "Owner Demo", Role.OWNER, KycStatus.APPROVED);
  const dummyUser = await upsertDummy(DUMMY_USER_EMAIL, "Pencari Demo", Role.USER, KycStatus.NONE);
  await upsertDummy(DUMMY_ADMIN_EMAIL, "Admin Demo", Role.ADMIN, KycStatus.NONE);

  const facilityByCode = new Map((await prisma.facility.findMany()).map(f => [f.code, f.id]));

  // Personalisasi pencari demo supaya rekomendasi DSS langsung tampil tanpa onboarding.
  const userPersonalization = {
    location: "Bandung",
    occupation: "Mahasiswa",
    budgetMin: 0,
    budgetMax: 2_000_000,
    gender: "Laki-laki",
    prefAc: true,
    prefDekatTransportasi: true,
  };
  await prisma.userPersonalization.upsert({
    where: { userId: dummyUser.id },
    update: userPersonalization,
    create: { userId: dummyUser.id, ...userPersonalization },
  });
  await prisma.userPreferenceFacility.deleteMany({ where: { userId: dummyUser.id } });
  const userFacilityIds = ["AC", "DEKAT_TRANSPORTASI"]
    .map(c => facilityByCode.get(c))
    .filter((id): id is string => !!id);
  await prisma.userPreferenceFacility.createMany({
    data: userFacilityIds.map(facilityId => ({ userId: dummyUser.id, facilityId })),
  });

  // Hapus semua data dummy sebelumnya agar bersih
  await prisma.property.deleteMany({ where: { ownerId: dummyOwner.id } });

  const FINAL_PROPERTIES = buildFinalProperties();
  
  for (const item of FINAL_PROPERTIES) {
    const property = await prisma.property.create({
      data: {
        ownerId: dummyOwner.id,
        title: item.title,
        address: item.address,
        city: item.city,
        district: item.district,
        neighbourhood: item.neighbourhood,
        latitude: item.latitude,
        longitude: item.longitude,
        imageUrls: item.imageUrls,
        description: item.description,
        genderTarget: item.genderTarget,
        price: item.price,
        listingType: item.listingType,
        category: item.category,
      },
    });

    const fIds = item.facilityCodes.map(c => facilityByCode.get(c)).filter((id): id is string => !!id);
    if (fIds.length > 0) {
      await prisma.propertyFacility.createMany({
        data: fIds.map(fId => ({ propertyId: property.id, facilityId: fId })),
      });
    }
  }

  console.log("SELESAI! 225 data dengan lokasi nyata sudah masuk.");
  console.log(`Akun dummy (password: ${DUMMY_PASSWORD}): ${DUMMY_USER_EMAIL}, ${DUMMY_OWNER_EMAIL}, ${DUMMY_ADMIN_EMAIL}`);
}

main().catch(e => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });