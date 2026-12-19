# Deployment Guide: LAYANI MVP

## Target Deployment

Platform dirancang untuk berjalan di **Vercel** (atau host Node/Bun yang mendukung Next.js 16 App Router) terhubung ke **Neon Serverless PostgreSQL (`pgvector`)**, **UploadThing v7**, dan **Google Gemini API**.

## Daftar Variabel Lingkungan Produksi

Pastikan seluruh variabel berikut tersedia pada dashboard environment provider deployment Anda:

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | Ya | Connection string Neon PostgreSQL (`sslmode=verify-full`) |
| `BETTER_AUTH_SECRET` | Ya | Secret acak kuat minimal 32 karakter untuk penandatanganan sesi |
| `BETTER_AUTH_URL` | Ya | URL kanonik aplikasi produksi (mis. `https://layani.example.com`) |
| `NEXT_PUBLIC_APP_URL` | Ya | URL publik aplikasi untuk asal CORS & callback autentikasi |
| `ADMIN_EMAIL` | Saat seed | Email akun administrator awal |
| `ADMIN_PASSWORD` | Saat seed | Kata sandi akun administrator awal |
| `UPLOADTHING_TOKEN` | Ya | Token UploadThing v7 saja (tanpa `app_id`) |
| `GEMINI_API_KEY` | Ya | Kunci API Google Gemini server-side |
| `GEMINI_MODEL` | Opsional | Model generasi Gemini (bawaan `gemini-4-hydrogen`; atau model aktif lain sesuai kuota) |
| `GEMINI_EMBEDDING_MODEL` | Opsional | Model embedding (bawaan `gemini-embedding-001`, 768 dimensi) |

## Langkah Deployment

1. **Siapkan Database Neon**: Pastikan proyek Neon aktif dan ekstensi `vector` diizinkan.
2. **Jalankan Migrasi & Seed dari Lingkungan Target**:
   ```bash
   bun x prisma generate
   bun x prisma migrate deploy
   bun run db:seed
   bun prisma/seed-knowledge.ts
   ```
3. **Verifikasi Build Produksi Lokal**:
   ```bash
   bun run typecheck
   bun run lint
   bun test
   bun run build
   ```
4. **Deploy ke Vercel**: Hubungkan repositori GitHub, isi seluruh environment variables produksi, lalu gunakan Build Command `bun run build` (yang otomatis menjalankan `prisma generate && next build`).
5. **Pemeriksaan Pasca-Deploy**: Uji `/`, `/assistant`, `/layanan/administrasi`, `/direktori`, `/tentang`, dan login `/admin/login` untuk memastikan koneksi database, embedding, dan UploadThing v7 berjalan normal.
