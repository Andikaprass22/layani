# LAYANI — Asisten Informasi Layanan Publik Kabupaten Lombok Timur

> **"Semua Informasi Layanan Publik, Lebih Mudah Dipahami."**

LAYANI adalah platform informasi layanan publik berbasis AI (Retrieval-Augmented Generation) untuk masyarakat Kabupaten Lombok Timur, Nusa Tenggara Barat. LAYANI membantu warga memahami persyaratan, alur, dan kanal resmi layanan **Administrasi Kependudukan**, **Kesehatan**, dan **Pendidikan** secara gratis tanpa akun, dengan jawaban yang berlandaskan dokumen publik terverifikasi dan menyertakan sitasi nyata.

> **Penting:** LAYANI adalah asisten informasi publik independen dan **bukan** aplikasi resmi Pemerintah Kabupaten Lombok Timur.

---

## Fitur Utama

- **Akses Publik Tanpa Login**: Seluruh fitur publik (`/`, `/assistant`, `/layanan/[slug]`, `/direktori`, `/tentang`) dapat digunakan langsung tanpa pendaftaran akun.
- **Privasi Percakapan Sementara**: Riwayat obrolan di `/assistant` hanya disimpan sementara di memori sesi browser aktif—tidak ada tabel riwayat chat permanen, tidak disimpan di `localStorage`/`IndexedDB`, dan tidak dicatat ke log server.
- **RAG Nyata Berbasis Bukti (`pgvector` + `@google/genai`)**: Pertanyaan prosedural dicocokkan menggunakan vektor 768-dimensi (`gemini-embedding-001`) pada Neon Postgres `pgvector` (indeks HNSW) khusus pada potongan dokumen berstatus `ACTIVE`, lengkap dengan Evidence Sufficiency Gate dan verifikasi sitasi di sisi server.
- **Percakapan Adaptif & Aman**: Sapaan santai dijawab secara natural, sedangkan pertanyaan prosedural mengikuti pagar ketat anti-halusinasi, anti-prompt-injection, pemisahan aturan nasional vs daerah, dan pembatasan topik kesehatan hanya pada navigasi layanan.
- **Direktori Instansi & Halaman Kategori Dinamis**: Seluruh kategori, topik layanan, pertanyaan populer, dokumen sumber, direktori instansi, dan umpan balik anonim dikelola penuh secara dinamis melalui basis data.
- **Dasbor Admin Terproteksi**: Pengelolaan dokumen pengetahuan (PDF/DOCX/TXT via UploadThing v7 atau URL resmi), ekstraksi teks per halaman (termasuk deteksi jujur PDF hasil pindaian), pengindeksan chunk ke `pgvector`, serta CRUD penuh kategori, topik, pertanyaan populer, direktori instansi, dan moderasi umpan balik anonim.

---

## Stack Teknologi

- **Framework**: Next.js 16 (`App Router`, `cacheComponents: true`, `"use cache"`, `cacheTag`, `cacheLife`, `updateTag`, `revalidateTag`, `proxy.ts`)
- **Bahasa & UI**: TypeScript (`strict`), React 19, Tailwind CSS v4, Shadcn UI (`radix-vega`), Lucide Icons, Motion (`motion/react` dengan `<MotionConfig reducedMotion="user">`)
- **Database & ORM**: Neon Serverless PostgreSQL + `pgvector` melalui Prisma V7 (`@prisma/adapter-neon`)
- **Autentikasi Admin**: Better Auth (`@better-auth/prisma-adapter`, `emailAndPassword` dengan `disableSignUp: true`, plugin `admin()`, `multiSession()`, `nextCookies()`)
- **Unggah Dokumen Admin**: UploadThing v7 (`UPLOADTHING_TOKEN` saja; khusus `pdf`, `text/plain`, `.docx` maks. `16MB`)
- **AI & Pemrosesan Dokumen**: `@google/genai` (`gemini-4-hydrogen` / configurable via `GEMINI_MODEL`, `gemini-embedding-001`), `unpdf`, `mammoth`, `zod`
- **Package Manager & Runtime**: Bun

---

## Pengaturan Lokal

### 1. Prasyarat

- [Bun](https://bun.sh/) terpasang di sistem Anda.
- Proyek database [Neon](https://neon.tech/) PostgreSQL (mendukung ekstensi `pgvector`).
- Token [UploadThing v7](https://uploadthing.com/) (`UPLOADTHING_TOKEN`).
- Kunci API [Google Gemini](https://ai.google.dev/) (`GEMINI_API_KEY`).

### 2. Variabel Lingkungan

Salin `.env.example` menjadi `.env` dan isi seluruh nilai yang diperlukan (jangan pernah commit `.env`):

```env
DATABASE_URL=postgresql://user:password@host/database

ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-secure-password

BETTER_AUTH_SECRET=your-super-secret-key-here
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

UPLOADTHING_TOKEN=your-uploadthing-token

GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-4-hydrogen
GEMINI_EMBEDDING_MODEL=gemini-embedding-001
```

### 3. Instalasi Dependensi, Migrasi & Seed

```bash
bun i
bun x auth@latest generate
bun x prisma generate
bun x prisma migrate dev
bun run db:seed
```

Untuk mengisi basis pengetahuan awal terverifikasi (instansi resmi, topik layanan, pertanyaan populer, dokumen `ACTIVE`, serta vektor chunk awal di `pgvector`), jalankan:

```bash
bun prisma/seed-knowledge.ts
```

### 4. Menjalankan Aplikasi & Verifikasi

```bash
bun run dev
bun run typecheck
bun run lint
bun test
bun run build
```

---

## Dokumentasi Lengkap

- [Product Requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Database Schema & Caching](docs/DATABASE.md)
- [RAG Pipeline & Grounding Rules](docs/RAG_PIPELINE.md)
- [Admin Guide](docs/ADMIN_GUIDE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Testing Guide](docs/TESTING.md)
