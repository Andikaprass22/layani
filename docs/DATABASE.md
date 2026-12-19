# Database Design & Caching Strategy: LAYANI MVP

## Engine & Konfigurasi Prisma V7

- **Database**: Neon Serverless PostgreSQL dengan ekstensi `pgvector`.
- **ORM**: Prisma V7 (`prisma-client`, output `../generated/prisma`) menggunakan `@prisma/adapter-neon` (`PrismaNeon`) pada `lib/prisma.ts` dan `prisma.config.ts` dengan `DATABASE_URL`.
- **Skema Auth**: Model `User`, `Session`, `Account`, `Verification`, `DeviceSession` digenerate melalui `bun x auth@latest generate`.

## Model Domain (`prisma/schema.prisma`)

1. **`Category`**: Kategori utama (`name`, `slug` unik, `description`, `icon`, `sortOrder`, `isActive`). Penghapusan kategori yang masih dirujuk oleh topik, instansi, atau dokumen ditolak dengan HTTP `409` / pesan integritas.
2. **`ServiceTopic`**: Topik layanan di bawah kategori (`categoryId`, opsional `institutionId`, `name`, `slug`, `description`, `sortOrder`, `isActive`).
3. **`Institution`**: Entri direktori instansi resmi (`categoryId`, `name`, `description`, opsional `website`/`address`/`phone`/`email`, wajib `sourceUrl`, `lastCheckedAt`, `status`: `ACTIVE | INACTIVE | ARCHIVED`).
4. **`Document`**: Dokumen sumber pengetahuan (`FILE` dari UploadThing atau `URL` resmi, `verificationStatus`: `DRAFT | UNVERIFIED | ACTIVE | OUTDATED | ARCHIVED`, `processingStatus`: `PENDING | PROCESSING | COMPLETED | FAILED`, `extractedText`, `pageCount`, `checkedAt`, `publicationDate`, `effectiveDate`, `version`, `notes`). Dokumen baru selalu mulai dari `DRAFT` / `PENDING`.
5. **`DocumentChunk`**: Potongan teks per halaman (`documentId`, `chunkIndex`, `content`, `pageNumber`, `embedding Unsupported("vector(768)")?`, `metadata` JSON) dengan indeks HNSW `DocumentChunk_embedding_hnsw_idx` (`vector_cosine_ops`).
6. **`SuggestedQuestion`**: Pertanyaan populer dinamis untuk `/` dan `/assistant` (`categoryId` opsional, `question`, `sortOrder`, `isActive`).
7. **`Feedback`**: Masukan anonim (`documentId` opsional, `feedbackType`: `HELPFUL | NOT_HELPFUL | INACCURATE | OUTDATED`, `message` maks. 500 karakter, `createdAt`).

**Catatan Privasi**: Tidak ada tabel percakapan atau riwayat chat di basis data.

## Peta Cache Tags (`lib/dal/*`)

| Fungsi DAL | `cacheLife` | `cacheTag` | Diinvalidasi Oleh |
| --- | --- | --- | --- |
| `getActiveCategories` | `hours` | `categories`, `service-topics` | Mutasi Kategori, Topik, atau Instansi |
| `getCategoryBySlug` | `hours` | `categories`, `category:${slug}`, `service-topics`, `documents:public` | Mutasi Kategori, Topik, Pertanyaan, Instansi, atau Dokumen |
| `getActiveInstitutions` | `hours` | `institutions` | Mutasi Instansi atau Kategori |
| `getActiveSuggestedQuestions` | `hours` | `suggested-questions` | Mutasi Pertanyaan Populer atau Kategori |
| `getAdminDocuments` / `getAdminDocumentById` | `minutes` | `admin:documents`, `document:${id}` | Create / Edit / Process / Delete Dokumen |
| `getAdminDashboardStats` | `minutes` | `admin:stats` | Mutasi Dokumen, Pemrosesan Chunk, atau Umpan Balik |
| `getAdminFeedback` | `minutes` | `admin:feedback` | `POST /api/feedback` atau Delete Umpan Balik |
