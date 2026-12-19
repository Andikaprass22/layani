# Tasks: LAYANI — Asisten Informasi Layanan Publik Kabupaten Lombok Timur

**Input**: Design documents from `/specs/001-layani-mvp/`
**Prerequisites**: [plan.md](file:///c:/CODE/layani/specs/001-layani-mvp/plan.md) (required), [spec.md](file:///c:/CODE/layani/specs/001-layani-mvp/spec.md) (required), [research.md](file:///c:/CODE/layani/specs/001-layani-mvp/research.md), [data-model.md](file:///c:/CODE/layani/specs/001-layani-mvp/data-model.md), [api-contracts.md](file:///c:/CODE/layani/specs/001-layani-mvp/contracts/api-contracts.md), [quickstart.md](file:///c:/CODE/layani/specs/001-layani-mvp/quickstart.md)

**Aturan Wajib Pelaksanaan Setiap Task**:
- Seluruh kode yang ditulis MUST bebas dari komentar (`DILARANG menulis komentar di dalam kode`) dan menyertakan `console.log` operasional di sisi server (tanpa mencatat konten percakapan warga).
- Seluruh instalasi paket dan komponen Shadcn UI MUST dijalankan lewat terminal menggunakan `bun` (`bun add`, `bun x`, `bun x shadcn@latest add`); dilarang mengedit `package.json` secara manual atau memakai `npm`/`yarn`/`pnpm`.
- Dilarang menulis kode atau API deprecated; rujuk [research.md](file:///c:/CODE/layani/specs/001-layani-mvp/research.md) dan `node_modules/next/dist/docs/` (`AGENTS.md`).
- Dilarang auto-commit di phase mana pun.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Dapat berjalan paralel (berkas berbeda, tidak ada ketergantungan task yang belum selesai)
- **[Story]**: Pemetaan ke User Story di `spec.md` (`[US1]`..`[US6]`)

---

## Phase 1: Setup (Shared Infrastructure & Design Tokens)

**Purpose**: Instalasi dependensi & komponen Shadcn UI via Bun, konfigurasi environment, dan penerapan palet desain serta provider Motion tanpa mengubah struktur arsitektur inti.

- [x] T001 Install AI, document parsing, and validation dependencies via terminal `bun add @google/genai unpdf mammoth zod` without manually editing `package.json`
- [x] T002 Install required Shadcn UI components via terminal `bun x shadcn@latest add dialog sheet table tabs sonner tooltip scroll-area alert checkbox` into `components/ui/`
- [x] T003 [P] Update environment template in `.env.example` and runtime validation in `lib/env.ts` to include `GEMINI_API_KEY`, optional `GEMINI_MODEL`, optional `GEMINI_EMBEDDING_MODEL`, and preserve `UPLOADTHING_TOKEN` only without `app_id` (zero code comments)
- [x] T004 [P] Configure LAYANI light-first civic-tech palette tokens (deep teal primary, soft emerald secondary, warm off-white background, white surface, deep charcoal text, soft amber warning, muted red error) in `app/globals.css`
- [x] T005 [P] Update root metadata and Indonesian HTML language attribute in `app/layout.tsx` and mount `Toaster` from `components/ui/sonner.tsx`
- [x] T006 [P] Create reduced-motion-safe Motion provider (`<MotionConfig reducedMotion="user">` with `<LazyMotion features={domAnimation}>`) in `components/providers/motion-provider.tsx` and wrap root children in `app/layout.tsx`
- [x] T007 Run Phase 1 quality gate (`bun run typecheck` and `bun run lint`) and resolve all errors/warnings until clean
- [x] T008 **Panduan Tes untuk User (Phase 1)**: Verifikasi `.env` lokal terisi lengkap, periksa komponen baru di `components/ui/` telah terbuat, jalankan `bun run dev`, lalu buka `http://localhost:3000` untuk memastikan aplikasi berjalan tanpa error konsol dan tema dasar off-white/deep-teal tampil bersih.

---

## Phase 2: Foundational (Database, Auth, UploadThing, Caching DAL & Proxy)

**Purpose**: Infrastruktur inti yang MEMBLOKIR seluruh User Story — skema Prisma V7 + pgvector, skema Better Auth ter-generate, seed awal, UploadThing v7 khusus dokumen, `proxy.ts`, validator Zod, dan lapisan Data Access Layer (`"use cache"`).

**⚠️ CRITICAL**: Tidak ada pekerjaan User Story yang boleh dimulai sebelum Phase 2 selesai dan terverifikasi.

- [x] T009 Configure Better Auth in `lib/auth.ts` with `prismaAdapter(prisma, { provider: "postgresql" })`, `emailAndPassword: { enabled: true, disableSignUp: true }`, `admin()`, `multiSession()`, and `nextCookies()` as the last plugin, plus `adminClient()` in `lib/auth-client.ts` (zero code comments, server `console.log` enabled)
- [x] T010 Define domain Prisma V7 models (`Category`, `ServiceTopic`, `Institution`, `Document`, `DocumentChunk` with `Unsupported("vector(768)")?`, `SuggestedQuestion`, `Feedback` — zero conversation tables) in `prisma/schema.prisma` keeping `provider = "prisma-client"` and `output = "../generated/prisma"`
- [x] T011 Run `bun x auth@latest generate` and `bun x prisma generate` to auto-generate Better Auth models and Prisma V7 client in `generated/prisma/`
- [x] T012 Create initial database migration (`bun x prisma migrate dev --name init_layani_mvp`) ensuring `CREATE EXTENSION IF NOT EXISTS vector;` and `CREATE INDEX "DocumentChunk_embedding_hnsw_idx" ON "DocumentChunk" USING hnsw (embedding vector_cosine_ops);` are included in the migration SQL before execution
- [x] T013 Update `prisma/seed.ts` to idempotently create ONLY the initial admin user (`role: "admin"`, compatible with `disableSignUp: true`) and the 3 main categories (`administrasi`, `kesehatan`, `pendidikan`) without fabricating procedures or institutions, then execute `bun run db:seed`
- [x] T014 Replace `imageUploader` and `fileUploader` in `lib/uploadthing.ts` with admin-only `documentUploader` (`pdf`, `text/plain`, `.docx`, max `16MB`, `UPLOADTHING_TOKEN` only), export `utapi` from `uploadthing/server`, update `lib/uploadthing-client.ts`, and create `components/upload/DocumentUpload.tsx`
- [x] T015 Update `proxy.ts` to enforce optimistic session redirect on `/admin/:path*` (excluding `/admin/login`), redirect authenticated admin users from `/admin/login` to `/admin`, redirect legacy `/dashboard` -> `/admin`, `/upload` -> `/admin/documents/new`, `/login` -> `/admin/login`, and preserve `/api/*` CORS headers
- [x] T016 [P] Create shared Zod schemas (`lib/validators/category.ts`, `lib/validators/directory.ts`, `lib/validators/document.ts`, `lib/validators/question.ts`, `lib/validators/feedback.ts`, `lib/validators/assistant.ts`) and in-memory IP rate limiter (`lib/rate-limit.ts`)
- [x] T017 [P] Create server-side admin guard helper (`requireAdminSession`) in `lib/auth-guard.ts` verifying both `session !== null` and `session.user.role === "admin"`
- [x] T018 Create cached Data Access Layer functions using `"use cache"`, `cacheTag`, `cacheLife`, and server `console.log` in `lib/dal/categories.ts`, `lib/dal/directory.ts`, `lib/dal/documents.ts`, `lib/dal/questions.ts`, and `lib/dal/admin.ts`
- [x] T019 Run Phase 2 quality gate (`bun run typecheck` and `bun run lint`) and verify `bun x prisma validate` passes cleanly
- [x] T020 **Panduan Tes untuk User (Phase 2)**: Buka Prisma Studio (`bun run db:studio`) untuk memastikan tabel `user` (berisi admin awal ber-role `admin`), `Category` (berisi 3 kategori), dan tabel domain lainnya sudah ada tanpa tabel percakapan; uji akses `http://localhost:3000/admin` dan `/dashboard` untuk memastikan redirect menuju `/admin/login`.

---

## Phase 3: User Story 1 - Tanya Jawab Layanan Publik Berbasis Sumber (Priority: P1) 🎯 MVP

**Goal**: Warga Kabupaten Lombok Timur tanpa login dapat bertanya pada `/assistant` dan menerima jawaban terstruktur berbasis dokumen sumber aktif via RAG nyata (`@google/genai` + Neon `pgvector`), sitasi valid, serta status jujur bila bukti tidak mencukupi tanpa menyimpan riwayat percakapan permanen.

**Independent Test**: Kirim pertanyaan untuk tiga skenario (KTP-el, BPJS Kesehatan, SPMB) baik dengan bukti tersedia maupun kosong; cek struktur jawaban, kartu sumber nyata, penolakan data sensitif, dan hilangnya percakapan setelah refresh/clear.

- [x] T021 [P] [US1] Implement modular Gemini API client (`gemini-4-hydrogen` structured output with `store: false`, `gemini-embedding-001` 768-dim embeddings, server `console.log` without logging prompt contents) in `lib/ai/gemini.ts`
- [x] T022 [P] [US1] Implement Neon `pgvector` similarity search (`$queryRaw` cosine distance `<=>` restricted to `verificationStatus = 'ACTIVE'`) and deterministic evidence sufficiency gate in `lib/ai/retrieval.ts`
- [x] T023 [US1] Implement grounded RAG orchestration pipeline (input normalization, category detection, prompt-injection defense treating chunk text as untrusted data, medical-navigation-only guardrail, conflict reporting, and server-verified citation mapping) in `lib/ai/rag.ts` (depends on T021, T022)
- [x] T024 [US1] Implement `POST /api/assistant` Route Handler with Zod validation, rate limiting, `503` unconfigured-key handling, and zero conversation persistence/logging in `app/api/assistant/route.ts` (depends on T016, T023)
- [x] T025 [P] [US1] Build public navigation bar (without public login button, with mobile `Sheet` drawer and prominent `Tanya LAYANI` CTA) in `components/public/Navbar.tsx` and footer (product description, categories, privacy notice, non-government disclaimer, no fabricated contacts) in `components/public/Footer.tsx`
- [x] T026 [P] [US1] Build grounded citation card (`title`, `institutionName`, `publicationDate`, `checkedAt`, `pageNumber`, `verificationStatus`, `sourceUrl`, excerpt) in `components/public/SourceCard.tsx`
- [x] T027 [US1] Build ephemeral conversational AI UI (`AssistantClient.tsx` with in-memory state only, Enter/Shift+Enter composer, abort/stop generation, clear conversation, copy answer, empty state with 3 category sample prompts, insufficient-source fallback, loading/error states, and `m.*` reduced-motion animations) in `components/public/AssistantClient.tsx` (depends on T026)
- [x] T028 [US1] Implement public layout `app/(public)/layout.tsx` and AI Assistant page `app/(public)/assistant/page.tsx` reading dynamic suggested questions from `lib/dal/questions.ts` (depends on T025, T027)
- [x] T029 [P] [US1] Write automated tests for RAG citation integrity, insufficient-evidence fallback, prompt-injection resilience, and zero conversation persistence in `tests/rag-and-privacy.test.ts`
- [x] T030 [US1] Run Phase 3 quality gate (`bun run typecheck`, `bun run lint`, and `bun test tests/rag-and-privacy.test.ts`) until zero errors and zero warnings
- [x] T031 [US1] **Panduan Tes untuk User (Phase 3)**: Buka `http://localhost:3000/assistant` tanpa login; pastikan tampilan sambutan dan 3 tombol kategori muncul; kirim pertanyaan *"Bagaimana cara mengurus KTP-el di Lombok Timur?"* (saat DB belum berisi dokumen aktif) dan verifikasi sistem jujur menampilkan status bukti tidak mencukupi tanpa mengarang prosedur; tekan tombol muat ulang halaman dan pastikan riwayat chat tidak dipulihkan serta `localStorage`/`IndexedDB` tetap kosong.

---

## Phase 4: User Story 2 - Eksplorasi Beranda, Kategori Layanan, Direktori Instansi, dan Halaman Tentang (Priority: P1)

**Goal**: Warga dapat menjelajahi Beranda (`/`), tiga halaman kategori (`/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`), Direktori Instansi (`/direktori`), dan Halaman Tentang (`/tentang`) yang seluruh data dinamisnya bersumber dari database melalui DAL ter-cache.

**Independent Test**: Akses seluruh rute publik tanpa login, uji kotak input tanya cepat di beranda menuju `/assistant`, uji pencarian dalam kategori, uji pencarian/filter di `/direktori`, dan pastikan keadaan kosong tampil rapi bila data instansi/dokumen belum ada.

- [x] T032 [P] [US2] Implement cached public `GET` Route Handlers (`app/api/categories/route.ts`, `app/api/services/route.ts`, `app/api/directory/route.ts`) delegating strictly to `"use cache"` DAL helpers in `lib/dal/`
- [x] T033 [P] [US2] Build Homepage hero AI search composer (`components/public/HeroSearch.tsx`) routing user queries directly to `/assistant?q=...`
- [x] T034 [US2] Replace starter template homepage in `app/(public)/page.tsx` with LAYANI Homepage (Hero + HeroSearch, 3 database-driven Category cards with linked topics, 3-step How It Works, database-driven Popular Questions, Trust & Transparency non-government disclaimer) using `lib/dal/categories.ts` and `lib/dal/questions.ts` (depends on T033)
- [x] T035 [P] [US2] Build Category Explorer client component (`components/public/CategoryExplorer.tsx` with in-category search, service topics list, related active documents, honest empty state, and CTA to `/assistant?category=...`) and implement `app/(public)/layanan/[slug]/page.tsx`
- [x] T036 [P] [US2] Build Directory Explorer client component (`components/public/DirectoryExplorer.tsx` with search, category filter, verified institution details, source link, last checked date, honest empty state) and implement `app/(public)/direktori/page.tsx`
- [x] T037 [P] [US2] Implement About page (`app/(public)/tentang/page.tsx`) explaining LAYANI's purpose, three categories, source-grounded AI workflow, privacy guarantees, limitations, and non-government affiliation disclaimer
- [x] T038 [US2] Run Phase 4 quality gate (`bun run typecheck` and `bun run lint`) until zero errors and zero warnings
- [x] T039 [US2] **Panduan Tes untuk User (Phase 4)**: Buka `/`, klik salah satu Pertanyaan Populer atau ketik pertanyaan di hero untuk memastikan berpindah ke `/assistant` dan langsung memproses pertanyaan; buka `/layanan/administrasi`, `/layanan/kesehatan`, `/layanan/pendidikan`, `/direktori`, dan `/tentang` di desktop maupun layar ponsel untuk memastikan nol luapan horizontal, tidak ada tombol login warga, dan keadaan kosong tampil jelas.

---

## Phase 5: User Story 3 - Autentikasi Admin & Manajemen CRUD Dokumen Pengetahuan (Priority: P1)

**Goal**: Administrator masuk melalui `/admin/login`, melihat statistik nyata di `/admin`, serta melakukan CRUD penuh dokumen (PDF/DOCX/TXT via UploadThing v7 atau URL resmi), ekstraksi teks per halaman, chunking, embedding `pgvector`, tinjauan teks hasil ekstraksi, aktivasi/penonaktifan, dan penghapusan aman.

**Independent Test**: Coba akses `/admin` tanpa login (ditolak ke `/admin/login`), login dengan akun admin seed, unggah PDF berbasis teks maupun PDF pindaian, cek hasil ekstraksi, ubah status ke `ACTIVE`, verifikasi pengaruhnya di `/assistant`, dan hapus dokumen.

- [x] T040 [P] [US3] Build Admin login page (`app/(admin)/admin/login/page.tsx` preserving clean split-screen layout with LAYANI branding and zero public sign-up links) and Admin shell (`app/(admin)/admin/layout.tsx` with `<Suspense>` server session + `role === "admin"` check, `components/admin/AdminNav.tsx`, `components/admin/MobileAdminSidebar.tsx`, `components/admin/AdminLogoutButton.tsx`)
- [x] T041 [P] [US3] Implement document text extraction (`lib/documents/extract.ts` using `unpdf` per-page extraction with scanned-PDF empty-text detection, `mammoth` for DOCX, UTF-8 for TXT, sanitized HTML-to-text for official URLs) and page-preserving text chunker (`lib/documents/chunker.ts`)
- [x] T042 [US3] Implement Admin Dashboard endpoint (`app/api/admin/dashboard/route.ts`) and Admin Documents API Route Handlers (`app/api/admin/documents/route.ts`, `app/api/admin/documents/[id]/route.ts` with `UTApi.deleteFiles` cleanup & `revalidateTag(..., 'max')`, `app/api/admin/documents/[id]/process/route.ts` writing `DocumentChunk` embeddings via `$executeRaw`) enforcing `requireAdminSession` (depends on T017, T021, T041)
- [x] T043 [US3] Implement Admin Documents Server Actions (`lib/actions/documents.ts`) using Zod validation, `requireAdminSession`, `console.log`, and `updateTag` (`admin:documents`, `admin:stats`, `documents:public`, `category:${slug}`) (depends on T042)
- [x] T044 [P] [US3] Implement Admin Dashboard page (`app/(admin)/admin/page.tsx`) rendering real database counts (total documents, active, awaiting review, outdated, indexed chunks, feedback received) with zero fabricated statistics
- [x] T045 [P] [US3] Build Admin Document creation form (`components/admin/DocumentForm.tsx` supporting `DocumentUpload` for PDF/DOCX/TXT and official URL tabs, metadata inputs) and pages `app/(admin)/admin/documents/page.tsx` and `app/(admin)/admin/documents/new/page.tsx`
- [x] T046 [US3] Build Admin Document detail & processing review panel (`components/admin/DocumentDetailPanel.tsx` displaying extracted text preview, status switcher across `DRAFT | UNVERIFIED | ACTIVE | OUTDATED | ARCHIVED`, reprocess button, failed-extraction error alert, metadata editor, delete confirmation) and implement `app/(admin)/admin/documents/[id]/page.tsx` (depends on T043, T045)
- [x] T046a [US3] Build and run verified baseline knowledge ingestion script (`prisma/seed-knowledge.ts`) populating real official `Institution`, `ServiceTopic`, `SuggestedQuestion`, `Document` (`ACTIVE` + `COMPLETED` with real official `sourceUrl` and `checkedAt`), and `DocumentChunk` (768-dim `gemini-embedding-001` vectors in Neon `pgvector`) strictly from `specs/001-layani-mvp/verified-knowledge-sources.md` across all 3 categories (`bun prisma/seed-knowledge.ts`) (depends on T041, T042)
- [x] T046b [US3] Verify baseline knowledge coverage across all 3 categories in `/assistant`, `/layanan/*`, and `/direktori`, while keeping `/admin/documents/new` for uploading special/local/new PDF/DOCX/TXT documents or custom URLs not covered by baseline public sources (depends on T046a)
- [x] T047 [P] [US3] Write automated tests for admin server authorization, document CRUD, scanned PDF failure detection, and active-status gating in `tests/admin-auth-and-docs.test.ts`
- [x] T048 [US3] Run Phase 5 quality gate (`bun run typecheck`, `bun run lint`, and `bun test tests/admin-auth-and-docs.test.ts`) until zero errors and zero warnings
- [x] T049 [US3] **Panduan Tes untuk User (Phase 5)**: (1) Uji langsung `/assistant` untuk pertanyaan umum 3 kategori (`KTP-el / KK / KIA / IKD`, `BPJS / UHC / PKG Puskesmas / RSUD Soedjono`, `SPMB / PIP`) dan pastikan semuanya terjawab dengan sitasi resmi terverifikasi dari basis pengetahuan awal; (2) Login di `http://localhost:3000/admin/login` memakai `ADMIN_EMAIL` dan `ADMIN_PASSWORD`; (3) Buka `/admin/documents/new` untuk mengunggah dokumen khusus/lokal tambahan (PDF/DOCX/TXT atau URL resmi), proses teksnya di `/admin/documents/[id]`, aktifkan ke `ACTIVE`, dan uji di `/assistant` serta uji PDF hasil pindaian untuk memastikan status `FAILED` jujur tampil.

---

## Phase 6: User Story 4 - Manajemen CRUD Kategori Layanan, Topik Layanan, dan Pertanyaan Populer (Priority: P2)

**Goal**: Administrator dapat mengelola penuh (Create, Read, Update, Delete) data `Category`, `ServiceTopic`, dan `SuggestedQuestion` di basis data dengan invalidasi cache instan ke halaman publik.

**Independent Test**: Buat, ubah, nonaktifkan, dan hapus topik layanan serta pertanyaan populer di `/admin/categories`, lalu pastikan perubahan langsung tampil di `/`, `/assistant`, dan `/layanan/[slug]`.

- [x] T050 [P] [US4] Implement Admin CRUD Server Actions and Route Handlers for Categories (`lib/actions/categories.ts`, `app/api/admin/categories/route.ts`) with integrity guard rejecting deletion of referenced categories and calling `updateTag` / `revalidateTag(..., 'max')`
- [x] T051 [P] [US4] Implement Admin CRUD Server Actions and Route Handlers for Service Topics (`lib/actions/service-topics.ts`, `app/api/admin/service-topics/route.ts`) invalidating `service-topics` and `category:${slug}`
- [x] T052 [P] [US4] Implement Admin CRUD Server Actions and Route Handlers for Suggested Questions (`lib/actions/suggested-questions.ts`, `app/api/admin/suggested-questions/route.ts`) invalidating `suggested-questions`
- [x] T053 [US4] Build Admin CRUD management panels (`components/admin/CategoriesCrudPanel.tsx`, `components/admin/ServiceTopicsCrudPanel.tsx`, `components/admin/SuggestedQuestionsCrudPanel.tsx` using `Dialog`, `AlertDialog`, `Table`, `Tabs`) and implement `app/(admin)/admin/categories/page.tsx` (depends on T050, T051, T052)
- [x] T054 [US4] Run Phase 6 quality gate (`bun run typecheck` and `bun run lint`) until zero errors and zero warnings
- [x] T055 [US4] **Panduan Tes untuk User (Phase 6)**: Buka `/admin/categories`, tambahkan satu Topik Layanan baru di kategori Administrasi dan satu Pertanyaan Populer baru; perbarui teks keduanya dan pastikan perubahan langsung terlihat di `/` dan `/layanan/administrasi`; coba hapus kategori yang masih memiliki topik/dokumen (harus ditolak aman), lalu hapus topik dan pertanyaan uji coba.

---

## Phase 7: User Story 5 - Manajemen CRUD Direktori Instansi Layanan Publik (Priority: P2)

**Goal**: Administrator dapat membuat, membaca, memperbarui, dan menghapus entri instansi resmi di `/admin/directory` sehingga `/direktori` dan saran rujukan pada keadaan bukti tidak mencukupi selalu mutakhir.

**Independent Test**: Tambah instansi baru di `/admin/directory`, ubah URL/tanggal pengecekan, cek pembaruannya di `/direktori`, lalu arsipkan atau hapus entri uji coba.

- [x] T056 [P] [US5] Implement Admin CRUD Server Actions and Route Handler for Institutions (`lib/actions/directory.ts`, `app/api/admin/directory/route.ts`) with Zod validation, `requireAdminSession`, `console.log`, and immediate `updateTag('institutions')` / `revalidateTag('institutions', 'max')`
- [x] T057 [US5] Build Admin Directory CRUD panel (`components/admin/DirectoryCrudPanel.tsx` with `Dialog`, `AlertDialog`, `Table`, category selector, verified contact fields, source URL, checked date, status) and implement `app/(admin)/admin/directory/page.tsx` (depends on T056)
- [x] T058 [US5] Run Phase 7 quality gate (`bun run typecheck` and `bun run lint`) until zero errors and zero warnings
- [x] T059 [US5] **Panduan Tes untuk User (Phase 7)**: Buka `/admin/directory`, tambahkan satu instansi resmi (mis. Disdukcapil Lombok Timur dengan URL sumber resmi dan tanggal pengecekan hari ini); buka `/direktori`, cari nama instansi dan filter kategori untuk memastikan entri tampil; ubah catatan/status di `/admin/directory` lalu hapus entri uji coba dan pastikan hilang dari `/direktori`.

---

## Phase 8: User Story 6 - Pengiriman & Manajemen Umpan Balik Warga (Priority: P3)

**Goal**: Warga dapat mengirim umpan balik anonim (tanpa login dan tanpa transkrip percakapan) pada jawaban asisten, dan administrator dapat membaca serta menghapus umpan balik tersebut di `/admin/feedback`.

**Independent Test**: Kirim umpan balik dari kartu jawaban `/assistant`, lihat entri tersebut di `/admin/feedback`, pastikan tidak ada identitas maupun transkrip obrolan tersimpan, lalu hapus entri umpan balik tersebut.

- [x] T060 [P] [US6] Implement `POST /api/feedback` Route Handler (`app/api/feedback/route.ts`) validating anonymous payload (`feedbackType`, optional `documentId`, optional `message` max 500 chars) and calling `revalidateTag('admin:feedback', 'max')` and `revalidateTag('admin:stats', 'max')`
- [x] T061 [P] [US6] Build anonymous feedback widget (`components/public/FeedbackWidget.tsx`) and integrate into `components/public/AssistantClient.tsx`
- [x] T062 [P] [US6] Implement Admin Feedback Read & Delete Server Action and Route Handler (`lib/actions/feedback.ts`, `app/api/admin/feedback/route.ts`) calling `updateTag('admin:feedback')` and `updateTag('admin:stats')` (no update operation per spec Q3:C)
- [x] T063 [US6] Build Admin Feedback table (`components/admin/FeedbackTable.tsx` with `Table` and `AlertDialog` delete confirmation) and implement `app/(admin)/admin/feedback/page.tsx` (depends on T062)
- [x] T064 [US6] Run Phase 8 quality gate (`bun run typecheck` and `bun run lint`) until zero errors and zero warnings
- [x] T065 [US6] **Panduan Tes untuk User (Phase 8)**: Pada `/assistant`, kirim umpan balik pada satu respons asisten; masuk ke `/admin/feedback`, verifikasi pesan umpan balik muncul tanpa data pribadi maupun transkrip percakapan, lalu hapus entri tersebut dan cek angka statistik di `/admin` berkurang kembali.

---

## Phase 9: Polish, Documentation & Final Verification

**Purpose**: Pembersihan berkas templat lama, kelengkapan dokumentasi proyek, audit akhir kepatuhan konstitusi (nol komentar kode, desain konsisten, responsivitas, aksesibilitas), dan verifikasi build produksi.

- [x] T066 Remove obsolete starter template files (`components/upload/ImageUpload.tsx`, `components/upload/FileUpload.tsx`, `app/(dashboard)/*`, `app/(public)/login/page.tsx`) after confirming `proxy.ts` redirects and zero active imports remain
- [x] T067 [P] Update `README.md` and create project documentation files required by specification (`docs/PRODUCT_REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/RAG_PIPELINE.md`, `docs/ADMIN_GUIDE.md`, `docs/DEPLOYMENT.md`, `docs/TESTING.md`) without exposing real secrets
- [x] T068 [P] Audit all modified and created `.ts`/`.tsx` files to ensure zero code comments, zero deprecated APIs, zero dead interactive controls, consistent LAYANI visual design, and working server `console.log` telemetry (excluding chat contents)
- [x] T069 Run final full verification suite (`bun run typecheck`, `bun run lint`, `bun test`, and `bun run build`) and resolve any remaining error or warning until completely clean
- [x] T070 **Panduan Tes untuk User (Final End-to-End)**: Jalankan `bun run start` (production build), uji seluruh 3 skenario demo kompetisi (`KTP-el`, `BPJS Kesehatan`, `SPMB`), uji CRUD seluruh entitas dinamis dari panel `/admin`, verifikasi responsivitas mobile/desktop serta `prefers-reduced-motion`, dan konfirmasi kepada agen apabila Anda ingin melakukan `git commit`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Tidak ada ketergantungan; mulai langsung.
- **Phase 2 (Foundational)**: Bergantung pada Phase 1 (`unpdf`, `mammoth`, `zod`, `@google/genai`, komponen Shadcn) — MEMBLOKIR seluruh Phase 3–8.
- **Phase 3 (US1 - AI Assistant & RAG)**: Bergantung pada Phase 2 (`schema`, `dal`, `validators`, `rate-limit`). Menjadi fondasi MVP.
- **Phase 4 (US2 - Public Pages & Directory)**: Bergantung pada Phase 2 & `Navbar`/`Footer` dari Phase 3 (`T025`).
- **Phase 5 (US3 - Admin Auth & Document CRUD + Processing)**: Bergantung pada Phase 2 (`auth`, `schema`, `uploadthing`, `dal`).
- **Phase 6 (US4 - Categories, Topics & Suggested Questions CRUD)**: Bergantung pada Phase 2 & Admin Shell dari Phase 5 (`T040`).
- **Phase 7 (US5 - Directory CRUD)**: Bergantung pada Phase 2 & Admin Shell dari Phase 5 (`T040`).
- **Phase 8 (US6 - Feedback)**: Bergantung pada Phase 2, `AssistantClient` (Phase 3), dan Admin Shell (Phase 5).
- **Phase 9 (Polish & Docs)**: Bergantung pada selesainya seluruh Phase 3–8.

### Parallel Opportunities

- Setelah Phase 2 selesai, **US1 (Phase 3)** dan **US3 (Phase 5)** memiliki beberapa unit paralel (`lib/ai/*`, `lib/documents/extract.ts`, `components/admin/*`).
- Setelah Admin Shell (`T040`) selesai, **US4 (Phase 6)**, **US5 (Phase 7)**, dan bagian backend **US6 (Phase 8)** dapat dikerjakan paralel karena menyentuh domain berkas yang terpisah.

---

## Parallel Example: Phase 3 (User Story 1)

```text
Paralel Batch 1:
- T021: lib/ai/gemini.ts
- T022: lib/ai/retrieval.ts
- T025: components/public/Navbar.tsx & Footer.tsx
- T026: components/public/SourceCard.tsx

Berurutan setelah Batch 1:
- T023: lib/ai/rag.ts -> T024: app/api/assistant/route.ts
- T027: components/public/AssistantClient.tsx -> T028: app/(public)/assistant/page.tsx
```

---

## Implementation Strategy

### MVP First (Phase 1 + Phase 2 + Phase 3 + Phase 4 + Phase 5)
1. Selesaikan **Phase 1 & 2** agar fondasi database Neon + Prisma V7 + Better Auth + `"use cache"` + `proxy.ts` siap.
2. Selesaikan **Phase 3 (US1)** dan **Phase 4 (US2)** untuk menghasilkan antarmuka publik dan asisten AI yang dapat diuji pada kondisi basis pengetahuan kosong.
3. Selesaikan **Phase 5 (US3)** agar admin dapat mengunggah dokumen PDF/DOCX/TXT, mengekstrak & mengindeks vektor ke `pgvector`, serta mengaktifkan dokumen nyata untuk demo skenario KTP-el, BPJS, dan SPMB.
4. Lanjutkan **Phase 6–8 (US4–US6)** untuk melengkapi CRUD penuh seluruh data dinamis dan umpan balik, lalu tutup dengan **Phase 9**.
