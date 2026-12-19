# Implementation Plan: LAYANI — Asisten Informasi Layanan Publik Kabupaten Lombok Timur

**Branch**: `001-layani-mvp` | **Date**: 2026-12-19 | **Spec**: [spec.md](file:///c:/CODE/layani/specs/001-layani-mvp/spec.md)  
**Input**: Feature specification from `specs/001-layani-mvp/spec.md`, backed by [research.md](file:///c:/CODE/layani/specs/001-layani-mvp/research.md), [data-model.md](file:///c:/CODE/layani/specs/001-layani-mvp/data-model.md), [api-contracts.md](file:///c:/CODE/layani/specs/001-layani-mvp/contracts/api-contracts.md), and [quickstart.md](file:///c:/CODE/layani/specs/001-layani-mvp/quickstart.md).

## Summary

Membangun MVP platform **LAYANI** (AI-Powered Public Service Information Assistant untuk warga Kabupaten Lombok Timur) di atas Next.js 16 (`Cache Components`, `proxy.ts`), Neon Postgres + `pgvector` melalui Prisma V7 (`@prisma/adapter-neon`), Better Auth (Prisma adapter + plugin `admin()`), UploadThing v7 (khusus unggah dokumen pengetahuan PDF/DOCX/TXT oleh admin), Shadcn UI (`radix-vega`), Motion (`motion/react` dengan `MotionConfig reducedMotion="user"`), dan Gemini API (`@google/genai` dengan `gemini-4-hydrogen` + `gemini-embedding-001`). Seluruh data dinamis (`Category`, `ServiceTopic`, `Institution`, `Document`, `DocumentChunk`, `SuggestedQuestion`, `Feedback`) disimpan di database dengan CRUD admin penuh dan lapisan cache berbasis `"use cache"` + `cacheTag` + `updateTag` / `revalidateTag`.

## Technical Context

**Language/Version**: TypeScript 5 (`strict`), React 19.2.8, Next.js 16.3.8 (App Router)  
**Primary Dependencies**: Prisma V7 (`7.10.0`) + `@prisma/adapter-neon`, Better Auth (`1.7.7`) + `@better-auth/prisma-adapter`, UploadThing v7 (`7.7.4`), Shadcn UI (`4.21.1` / `radix-vega` + Tailwind CSS v4), Motion (`14.0.0`), `@google/genai`, `unpdf`, `mammoth`, `zod`  
**Storage**: Neon Serverless PostgreSQL + `pgvector` (`vector(768)` + HNSW index) untuk data relasional & vektor; UploadThing v7 (`UPLOADTHING_TOKEN`) untuk berkas dokumen PDF/DOCX/TXT admin  
**Testing**: TypeScript (`bun run typecheck`), ESLint (`bun run lint`), Production Build (`bun run build`), serta skrip uji integrasi/unit Bun (`bun test`) untuk RAG grounding, prompt-injection defense, privasi tanpa persistensi chat, dan otorisasi admin  
**Target Platform**: Web App responsif (Mobile-first, Tablet, Desktop) di-deploy pada Vercel + Neon Postgres  
**Project Type**: Full-stack Next.js 16 Web Application (tanpa direktori `src/`, struktur `app/`, `components/`, `lib/`, `prisma/`)  
**Performance Goals**: Halaman publik statis/ter-cache dimuat instan via Cache Components shell; retrieval vektor HNSW < 100ms; animasi ringan (`LazyMotion` < 5KB ekstra)  
**Constraints**: Tanpa komentar dalam kode; wajib `console.log` server-side tanpa log isi percakapan warga; dilarang `force-static` / `force-dynamic` / `middleware.ts`; dilarang edit `package.json` manual atau memakai `npm`/`yarn`/`pnpm`; dilarang auto-commit  
**Scale/Scope**: MVP Kabupaten Lombok Timur (3 kategori layanan utama, 7 rute publik, 6+ rute admin, 8 model database, RAG end-to-end dengan sitasi terverifikasi)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Prinsip Konstitusi | Status Pre-Design | Status Post-Design | Catatan Kepatuhan |
| --- | --- | --- | --- |
| I. Documentation-First & Current Best Practices | PASS | PASS | Next.js 16 dirujuk dari `node_modules/next/dist/docs/` (`AGENTS.md`); Prisma V7, Neon, Better Auth, Shadcn, Motion, UploadThing v7, dan `@google/genai` diverifikasi lewat Context7 MCP & referensi 2026 (`research.md`). |
| II. Next.js 16 Architecture & Caching Discipline | PASS | PASS | Menggunakan `"use cache"`, `cacheTag`, `cacheLife`, `updateTag`, `revalidateTag(tag, 'max')`, `<Suspense>`, dan `proxy.ts`. Nol `force-static`, `force-dynamic`, maupun `middleware.ts`. |
| III. Code Purity, Server Observability & Package Hygiene | PASS | PASS | Rencana kode bebas komentar, menyertakan `console.log` server-side yang aman (tanpa konten chat), seluruh instalasi paket & Shadcn via `bun` / `bun x shadcn@latest add`. |
| IV. Authentication & Database Integrity | PASS | PASS | Neon Postgres + Prisma V7 via `DATABASE_URL` (`PrismaNeon`), Better Auth + Prisma adapter (`disableSignUp: true`, `admin()`), dan skema auth digenerate via `bun x auth@latest generate`. |
| V. Conditional Media Uploads (UploadThing v7) | PASS | PASS | Spec Q1:C eksplisit membutuhkan unggah dokumen PDF/DOCX/TXT untuk admin (`Uploadthing: YA`); memakai `UPLOADTHING_TOKEN` saja (tanpa `app_id`), `imageUploader` dinonaktifkan. |
| VI. Visual Consistency Preservation | PASS | PASS | Identitas visual LAYANI (`spec` Q2:B) dibangun konsisten di atas token Tailwind v4 (`app/globals.css`) & komponen `shadcn` (`radix-vega`) tanpa perubahan visual mendadak atau inkonsistensi antarhalaman. |
| VII. Zero-Error Quality Gate & Debugging Discipline | PASS | PASS | Rencana memvalidasi `bun run typecheck`, `bun run lint`, `bun run build`, serta uji fungsional sampai 0 error & 0 warning. |
| VIII. Explicit Git Control | PASS | PASS | Nol auto-commit; hanya membuat artefak rencana dan meminta persetujuan user. |

## Arsitektur Teknis (Mengacu ke `research.md`)

### 1. Next.js 16 App Router, Cache Components & `proxy.ts`
- **Cache Components (`next.config.ts`)**: `cacheComponents: true` tetap aktif (`research.md` §1).
- **Pemisahan Shell Statis vs Sesi Dinamis**:
  - Seluruh bacaan data publik (`getCategories`, `getCategoryBySlug`, `getServiceTopics`, `getInstitutions`, `getSuggestedQuestions`, `getPublicDocuments`) dibungkus fungsi async Data Access Layer (`lib/dal/*`) dengan `"use cache"`, `cacheLife`, dan `cacheTag`.
  - Pengecekan sesi admin (`auth.api.getSession({ headers: await headers() })`) di `app/(admin)/admin/layout.tsx` dibungkus `<Suspense>` sesuai panduan lokal `authentication-with-cache-components.md` (`research.md` §1), tidak pernah dipanggil di dalam `"use cache"`.
- **`proxy.ts` (Pengganti `middleware.ts`)**:
  - Melindungi rute `/admin/:path*` (selain `/admin/login`) dengan redirect optimistik ke `/admin/login` jika cookie sesi tidak ada, dan mengarahkan sesi aktif dari `/admin/login` ke `/admin`.
  - Mengalihkan rute bawaan starter `/dashboard` -> `/admin`, `/upload` -> `/admin/documents/new`, dan `/login` -> `/admin/login` (atau mempertahankan `/login` mengarah ke `/admin/login` sesuai alur admin) sehingga tidak ada rute yatim.
  - Mempertahankan header CORS runtime untuk `/api/*` (`research.md` §1).
  - **Otorisasi Berlapis**: Sesuai `research.md` §1 & §3, `proxy.ts` hanya bersifat optimistik; setiap layout admin, Server Action, dan `/api/admin/*` Route Handler wajib memverifikasi `session !== null && session.user.role === "admin"`.

### 2. Arsitektur RAG Berbasis Bukti Nyata (`research.md` §2 & §7)
1. **Input Normalization & Privacy Guard**: Validasi Zod pada `POST /api/assistant` (panjang 3–1000 karakter, rate limit per IP), tanpa menyimpan riwayat chat ke database atau log server.
2. **Query Embedding**: Memanggil `ai.models.embedContent({ model: "gemini-embedding-001", contents: [normalizedQuery], config: { outputDimensionality: 768 } })` (`research.md` §7).
3. **Vector Retrieval (Neon `pgvector`)**: Query SQL via `prisma.$queryRaw` pada `DocumentChunk` bergabung dengan `Document` (`verificationStatus = 'ACTIVE'`, opsional filter `categorySlug`) mengurutkan berdasarkan cosine distance `<=>` dengan indeks HNSW (`vector_cosine_ops`).
4. **Deterministic Evidence Sufficiency Gate**: Sebelum memanggil LLM, periksa apakah ada minimal 1 chunk berstatus `ACTIVE` dengan skor kesamaan di atas ambang batas (mis. `similarity >= 0.45`). Jika tidak ada, sistem langsung mengembalikan `status: "insufficient_evidence"` beserta rekomendasi instansi resmi dari direktori ter-cache—tanpa pernah memanggil LLM untuk menebak prosedur.
5. **Grounded Structured Generation**: Memanggil `gemini-4-hydrogen` (`@google/genai`) dengan `store: false` (nol retensi di server Gemini), `systemInstruction` ketat (anggap konten dokumen sebagai data pasif anti-prompt-injection; laporkan konflik antar sumber; topik kesehatan hanya navigasi layanan bukan diagnosis; bedakan aturan nasional vs daerah), dan `responseJsonSchema` terstruktur (`directAnswer`, `explanation`, `steps`, `checklist`, `importantNotes`, `usedChunkIds`).
6. **Citation Integrity Verification**: Server memetakan `usedChunkIds` kembali ke objek chunk & dokumen nyata dari database (`documentId`, `title`, `institutionName`, `publicationDate`, `checkedAt`, `pageNumber`, `verificationStatus`, `sourceUrl`, `excerpt`). ID sitasi yang tidak berasal dari hasil retrieval otomatis dibuang.

## Skema Data Prisma & Integrasi Better Auth (Mengacu ke `data-model.md` & `research.md` §2–§3)

1. **Konfigurasi Prisma V7**:
   - `prisma.config.ts` memuat `url: env("DATABASE_URL")`; `prisma/schema.prisma` menggunakan `generator client { provider = "prisma-client", output = "../generated/prisma" }` dan `datasource db { provider = "postgresql" }` tanpa `url` (`research.md` §2).
   - `lib/prisma.ts` mempertahankan singleton `PrismaClient` dengan `PrismaNeon` (`@prisma/adapter-neon`).
2. **Model Better Auth (`bun x auth@latest generate`)**:
   - Mengaktifkan plugin `admin()` + `multiSession()` + `nextCookies()` (urutan terakhir) dan `emailAndPassword: { enabled: true, disableSignUp: true }` di `lib/auth.ts` (`research.md` §3).
   - Menjalankan `bun x auth@latest generate` agar model `user` (termasuk kolom `role`, `banned`, `banReason`, `banExpires`), `session`, `account`, `verification`, dan `deviceSession` tersinkron ke `prisma/schema.prisma`.
3. **Model Domain Dinamis (Menggantikan Data Statis / `lib/data.ts`)**:
   - `Category` & `ServiceTopic`: menggantikan daftar statis kategori/subtopik (Administrasi Kependudukan, Kesehatan, Pendidikan).
   - `Institution`: menggantikan data direktori statis/kosong dengan pencarian dan filter kategori.
   - `Document` & `DocumentChunk`: menyimpan dokumen sumber (`FILE` | `URL`), status verifikasi (`DRAFT`, `UNVERIFIED`, `ACTIVE`, `OUTDATED`, `ARCHIVED`), status pemrosesan (`PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`), `extractedText`, dan `embedding Unsupported("vector(768)")?`.
   - `SuggestedQuestion`: mengelola daftar pertanyaan populer secara dinamis untuk `/` dan `/assistant`.
   - `Feedback`: menyimpan umpan balik anonim (`HELPFUL`, `NOT_HELPFUL`, `INACCURATE`, `OUTDATED`) tanpa tabel percakapan.

## Strategi Caching per Data (`"use cache"`, `cacheTag`, `cacheLife`, `updateTag`, `revalidateTag`)

| Data / Fungsi DAL (`lib/dal/*`) | `cacheLife` | `cacheTag` | Titik Invalidasi (Mutasi Admin / Publik) | Metode Invalidasi |
| --- | --- | --- | --- | --- |
| `getActiveCategories()` | `'hours'` | `'categories'`, `'service-topics'` | Create / Update / Delete Kategori atau Topik Layanan | `updateTag('categories')`, `updateTag('service-topics')` (Server Action) / `revalidateTag(..., 'max')` (Route Handler) |
| `getCategoryPageData(slug)` | `'hours'` | `'categories'`, `'category:' + slug`, `'service-topics'`, `'documents:public'` | Mutasi Kategori, Topik, atau perubahan status/hapus Dokumen | `updateTag('category:' + slug)`, `updateTag('documents:public')` |
| `getActiveInstitutions(filter?)` | `'hours'` | `'institutions'` | Create / Update / Delete Instansi Direktori | `updateTag('institutions')` / `revalidateTag('institutions', 'max')` |
| `getActiveSuggestedQuestions()` | `'hours'` | `'suggested-questions'` | Create / Update / Delete Pertanyaan Populer | `updateTag('suggested-questions')` |
| `getPublicDocumentMeta(id)` | `'hours'` | `'documents:public'`, `'document:' + id` | Aktivasi / Nonaktif / Edit / Hapus Dokumen | `updateTag('documents:public')`, `updateTag('document:' + id)` |
| `getAdminDashboardStats()` | `'minutes'` | `'admin:stats'` | Mutasi Dokumen, Chunking selesai, atau Feedback masuk/dihapus | `updateTag('admin:stats')` (Server Action) & `revalidateTag('admin:stats', 'max')` (Route Handler) |
| `getAdminDocuments()` | `'minutes'` | `'admin:documents'` | Create / Edit / Process / Delete Dokumen | `updateTag('admin:documents')` & `revalidateTag('admin:documents', 'max')` |
| `getAdminFeedback()` | `'minutes'` | `'admin:feedback'` | `POST /api/feedback` atau Delete Feedback oleh Admin | `revalidateTag('admin:feedback', 'max')` / `updateTag('admin:feedback')` |
| `POST /api/assistant` (RAG Chat) | **Tidak di-cache** | — | Selalu dievaluasi per pertanyaan agar bebas retensi & responsif terhadap bukti aktif terbaru; membaca chunk `ACTIVE` terbaru dari pgvector | — |

*Catatan**: Untuk pencarian teks bebas (`q`) pada `/direktori` dan `/layanan/[slug]`, daftar dasar (`ACTIVE`) di-cache via DAL dan penyaringan kata kunci dapat dijalankan secara deterministik di memori/filter terindeks atau parameter argumen `"use cache"` agar query database tidak berjalan langsung tanpa lapisan cache.

## Strategi Migrasi Data & Seed (`prisma/seed.ts`)

Sesuai hasil audit (`spec.md`), `lib/data.ts` belum ada dan seluruh data statis saat ini berasal dari templat `CodeNight Starter` (`app/(public)/page.tsx`, `app/(dashboard)/dashboard/page.tsx`, `app/(dashboard)/nav-links.tsx`). Strategi migrasi ke database adalah:
1. **Pembersihan Data Templat**: Menghapus teks hardcoded `CodeNight Starter` / `Quick Start Guide` dari halaman publik dan mengganti sumber data dinamis melalui DAL ter-cache (`lib/dal/*`).
2. **Seed Idempoten (`prisma/seed.ts`)** (memenuhi Spec FR-029 & Master Prompt §9):
   - Membuat akun administrator awal (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) dengan `role: "admin"` menggunakan Better Auth internal/admin user creation agar kompatibel dengan `disableSignUp: true`.
   - Melakukan `upsert` **hanya 3 kategori layanan utama** (`administrasi` -> Administrasi Kependudukan, `kesehatan` -> Kesehatan, `pendidikan` -> Pendidikan) beserta deskripsi & ikon awal.
   - **Dilarang keras** menanamkan data prosedur layanan fiktif, dokumen dummy, atau instansi palsu di seed; seluruh `ServiceTopic`, `Institution`, `Document`, dan `SuggestedQuestion` diisi dan dikelola secara nyata oleh administrator melalui CRUD dashboard.

## Rencana UploadThing v7 (`research.md` §6)

- **Konfigurasi Token**: Hanya menggunakan `UPLOADTHING_TOKEN` (base64 token v7; tanpa `UPLOADTHING_APP_ID` / `UPLOADTHING_SECRET`).
- **Pembatasan FileRouter (`lib/uploadthing.ts`)**:
  - Menghapus endpoint `imageUploader` dan komponen `components/upload/ImageUpload.tsx` (sesuai keputusan spec Q1:C bahwa gambar tidak diperlukan).
  - Mengganti `fileUploader` dengan `documentUploader` yang mengizinkan tipe `pdf`, `text/plain` (`.txt`), dan `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (`.docx`) dengan batas `maxFileSize: "16MB"`, `maxFileCount: 1`.
  - `.middleware()` memverifikasi sesi Better Auth dan `session.user.role === "admin"`; menolak seluruh permintaan non-admin dengan `UploadThingError("Unauthorized")`.
  - Pada saat administrator menghapus dokumen di `/api/admin/documents/[id]`, server memanggil `utapi.deleteFiles(document.fileKey)` dari `uploadthing/server` jika `fileKey` tersedia.

## Daftar Komponen Shadcn UI (Instalasi via Bun)

Komponen yang sudah tersedia di `components/ui/`: `alert-dialog`, `badge`, `button`, `card`, `combobox`, `dropdown-menu`, `field`, `input-group`, `input`, `label`, `select`, `separator`, `skeleton`, `textarea`.

Komponen tambahan yang dipasang via `bun x shadcn@latest add` (`research.md` §4):
```bash
bun x shadcn@latest add dialog sheet table tabs sonner tooltip scroll-area alert checkbox
```
- `dialog` & `alert-dialog`: Form modal CRUD (Kategori, Topik Layanan, Instansi, Pertanyaan Populer) dan konfirmasi hapus aman.
- `sheet`: Navigasi drawer mobile pada halaman publik & sidebar admin responsif.
- `table`: Daftar manajemen Dokumen, Direktori Instansi, Topik Layanan, Pertanyaan Populer, dan Umpan Balik.
- `tabs`: Pergantian mode input PDF/DOCX/TXT vs URL di `/admin/documents/new` dan tab metadata vs teks hasil ekstraksi di `/admin/documents/[id]`.
- `sonner` & `alert`: Notifikasi hasil aksi CRUD, status pemrosesan gagal (PDF pindaian), serta banner disclaimer/error konfigurasi.
- `tooltip`, `scroll-area`, `checkbox`: Kontrol UI asisten (`/assistant`), panel daftar periksa prosedur, dan gulir area percakapan/teks ekstraksi.

## Rencana Menjaga Konsistensi Desain (`research.md` §4 & §5)

- **Sistem Token Terpadu (`app/globals.css`)**: Mempertahankan arsitektur CSS variables Tailwind v4 & konfigurasi `shadcn` `radix-vega` (`components.json`), lalu menyetel token palet cerah civic-tech LAYANI sesuai Spec Q2:B secara terpusat:
  - Primary: Deep Teal / Hijau Tua (`--primary`)
  - Secondary / Accent: Soft Emerald (`--secondary` / `--accent`)
  - Background: Warm Off-White (`--background`)
  - Surface / Card: White (`--card`)
  - Text & Muted: Deep Charcoal (`--foreground`) & Neutral Gray (`--muted-foreground`)
  - Warning & Destructive: Soft Amber & Muted Red (`--destructive`)
- **Kontinuitas Tata Letak & Komponen**:
  - Mempertahankan struktur split-screen pada `/admin/login` (dari `app/(public)/login/page.tsx`) dengan merek LAYANI dan aset yang terjaga.
  - Mempertahankan struktur shell sidebar tetap (`aside w-64`) + `MobileSidebar` + `NavLinks` untuk area `/admin/*` (diadaptasi dari `app/(dashboard)/layout.tsx`).
  - Mematuhi larangan desain generik AI (tanpa gradien berlebihan, tanpa glassmorphism/kartu melayang berlebihan, tanpa angka statistik palsu).
  - Membungkus interaksi animasi ringan dengan `<MotionConfig reducedMotion="user">` dan `<LazyMotion features={domAnimation}>` (`research.md` §5) agar tetap konsisten, halus, dan ramah aksesibilitas.

## Project Structure

### Documentation (this feature)

```text
specs/001-layani-mvp/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-contracts.md
├── checklists/
│   └── requirements.md
└── spec.md
```

### Source Code (repository root)

```text
app/
├── layout.tsx
├── globals.css
├── (public)/
│   ├── layout.tsx
│   ├── page.tsx                       # Beranda LAYANI
│   ├── assistant/page.tsx             # Antarmuka AI Assistant (sesi sementara)
│   ├── layanan/[slug]/page.tsx        # Halaman kategori (administrasi, kesehatan, pendidikan)
│   ├── direktori/page.tsx             # Direktori instansi resmi + cari/filter
│   └── tentang/page.tsx               # Tentang LAYANI, privasi & disclaimer
├── (admin)/
│   ├── admin/
│   │   ├── login/page.tsx             # Login khusus admin (tanpa sign-up)
│   │   ├── layout.tsx                 # Shell admin + <Suspense> session/role guard
│   │   ├── page.tsx                   # Dashboard statistik nyata dari DB
│   │   ├── documents/
│   │   │   ├── page.tsx               # Daftar & filter dokumen
│   │   │   ├── new/page.tsx           # Unggah PDF/DOCX/TXT atau URL resmi
│   │   │   └── [id]/page.tsx          # Review teks ekstraksi, status, reprocess, edit, hapus
│   │   ├── directory/page.tsx         # CRUD Instansi Direktori
│   │   ├── categories/page.tsx        # CRUD Kategori, Topik Layanan & Pertanyaan Populer
│   │   └── feedback/page.tsx          # Read & Delete Umpan Balik anonim
└── api/
    ├── auth/[...all]/route.ts
    ├── uploadthing/route.ts
    ├── assistant/route.ts
    ├── categories/route.ts
    ├── services/route.ts
    ├── directory/route.ts
    ├── feedback/route.ts
    └── admin/
        ├── dashboard/route.ts
        ├── documents/route.ts
        ├── documents/[id]/route.ts
        ├── documents/[id]/process/route.ts
        ├── directory/route.ts
        ├── categories/route.ts
        ├── service-topics/route.ts
        ├── suggested-questions/route.ts
        └── feedback/route.ts

components/
├── ui/                                # Shadcn UI components
├── providers/motion-provider.tsx      # <MotionConfig reducedMotion="user"> + LazyMotion
├── public/                            # Navbar, Footer, HeroSearch, CategoryCards, AssistantClient, SourceCard, FeedbackWidget
├── admin/                             # AdminNav, DocumentForm, DocumentProcessorPanel, CrudDialogs/Tables
└── upload/DocumentUpload.tsx          # Pengganti FileUpload & ImageUpload khusus PDF/DOCX/TXT

lib/
├── auth.ts
├── auth-client.ts
├── prisma.ts
├── env.ts
├── utils.ts
├── uploadthing.ts
├── uploadthing-client.ts
├── rate-limit.ts
├── dal/                               # Cached read functions ("use cache", cacheTag, cacheLife)
├── actions/                           # Admin Server Actions (Zod + role check + updateTag)
├── ai/                                # Gemini client (@google/genai), embeddings, RAG retrieval, prompt-injection guard
└── documents/                         # Ekstraksi teks (unpdf, mammoth, txt, url) & chunking per halaman

prisma/
├── schema.prisma
├── migrations/
└── seed.ts

docs/
├── PRODUCT_REQUIREMENTS.md
├── ARCHITECTURE.md
├── DATABASE.md
├── RAG_PIPELINE.md
├── ADMIN_GUIDE.md
├── DEPLOYMENT.md
└── TESTING.md

tests/
└── ...                                # Unit & integration tests (RAG, privacy, auth, CRUD)

proxy.ts                               # Next.js 16 Proxy (redirects + CORS)
```

**Structure Decision**: Menggunakan struktur root App Router yang sudah ada (`app/`, `components/`, `lib/`, `prisma/`) tanpa direktori `src/`, memisahkan route group `(public)` dan `(admin)` sambil mengalihkan rute lama (`/dashboard`, `/upload`, `/login`) melalui `proxy.ts`.

## Complexity Tracking

> Tidak ada pelanggaran Constitution Check. Seluruh keputusan teknis mematuhi prinsip konstitusi.
