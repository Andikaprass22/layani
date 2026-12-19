# Data Model: LAYANI MVP

**Feature**: `001-layani-mvp` | **Date**: 2026-12-19 | **ORM**: Prisma V7 (`7.10.0`) + Neon Postgres (`pgvector`)

## 1. Better Auth Models (Auto-Generated)

Managed exclusively via `bun x auth@latest generate` with `prismaAdapter(prisma, { provider: "postgresql" })`, `multiSession()`, and `admin()` plugin:

- **`user`**: `id`, `name`, `email` (unique), `emailVerified`, `image`, `role` (`"admin"` | `"user"`, added by `admin()` plugin), `banned`, `banReason`, `banExpires`, `createdAt`, `updatedAt`
- **`session`**: `id`, `expiresAt`, `token` (unique), `ipAddress`, `userAgent`, `impersonatedBy`, `userId`, `createdAt`, `updatedAt`
- **`account`**: `id`, `accountId`, `providerId`, `userId`, `accessToken`, `refreshToken`, `idToken`, `accessTokenExpiresAt`, `refreshTokenExpiresAt`, `scope`, `password`, `createdAt`, `updatedAt`
- **`verification`**: `id`, `identifier`, `value`, `expiresAt`, `createdAt`, `updatedAt`
- **`deviceSession`**: `id`, `sessionId`, `userId`, `createdAt`, `updatedAt`

Relation added to `user`: `documents Document[]` (`createdById` FK).

## 2. Domain Entities (Replacing Static / Starter Data)

### Enums

- **`InstitutionStatus`**: `ACTIVE`, `INACTIVE`, `ARCHIVED`
- **`DocumentSourceType`**: `FILE`, `URL`
- **`VerificationStatus`**: `DRAFT`, `UNVERIFIED`, `ACTIVE`, `OUTDATED`, `ARCHIVED`
- **`ProcessingStatus`**: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`
- **`FeedbackType`**: `HELPFUL`, `NOT_HELPFUL`, `INACCURATE`, `OUTDATED`

### Entities & Fields

#### `Category`
- `id`: `String @id @default(cuid())`
- `name`: `String` (required, 2–100 chars)
- `slug`: `String @unique` (e.g. `administrasi`, `kesehatan`, `pendidikan`)
- `description`: `String`
- `icon`: `String` (Lucide icon key, e.g. `id-card`, `heart-pulse`, `graduation-cap`)
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`
- **Relations**: `serviceTopics ServiceTopic[]`, `institutions Institution[]`, `documents Document[]`, `suggestedQuestions SuggestedQuestion[]`
- **Indexes**: `@@index([isActive, sortOrder])`

#### `ServiceTopic`
- `id`: `String @id @default(cuid())`
- `categoryId`: `String` (FK -> `Category.id`, `onDelete: Restrict`)
- `institutionId`: `String?` (optional FK -> `Institution.id`, `onDelete: SetNull`)
- `name`: `String` (required, 2–120 chars)
- `slug`: `String @unique`
- `description`: `String`
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`
- **Indexes**: `@@index([categoryId, isActive, sortOrder])`, `@@index([institutionId])`

#### `Institution`
- `id`: `String @id @default(cuid())`
- `categoryId`: `String` (FK -> `Category.id`, `onDelete: Restrict`)
- `name`: `String` (required, 2–160 chars)
- `description`: `String`
- `website`: `String?`
- `address`: `String?`
- `phone`: `String?`
- `email`: `String?`
- `sourceUrl`: `String` (required source verification URL)
- `lastCheckedAt`: `DateTime`
- `status`: `InstitutionStatus @default(ACTIVE)`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`
- **Relations**: `serviceTopics ServiceTopic[]`, `documents Document[]`
- **Indexes**: `@@index([categoryId, status])`

#### `Document`
- `id`: `String @id @default(cuid())`
- `categoryId`: `String` (FK -> `Category.id`, `onDelete: Restrict`)
- `institutionId`: `String?` (optional FK -> `Institution.id`, `onDelete: SetNull`)
- `createdById`: `String` (FK -> `user.id`, `onDelete: Restrict`)
- `title`: `String` (required, 3–200 chars)
- `sourceType`: `DocumentSourceType` (`FILE` | `URL`)
- `sourceUrl`: `String?` (required if `URL`, optional reference URL if `FILE`)
- `fileKey`: `String?` (UploadThing key for server deletion via `UTApi.deleteFiles`)
- `fileUrl`: `String?` (UploadThing `ufsUrl`)
- `fileName`: `String?`
- `mimeType`: `String?` (`application/pdf`, `text/plain`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`)
- `publicationDate`: `DateTime?`
- `effectiveDate`: `DateTime?`
- `checkedAt`: `DateTime` (required date checked by admin)
- `verificationStatus`: `VerificationStatus @default(DRAFT)` (NEVER defaults to `ACTIVE`)
- `processingStatus`: `ProcessingStatus @default(PENDING)`
- `processingError`: `String?`
- `extractedText`: `String?` (full cleaned extracted text for admin review in `/admin/documents/[id]`)
- `pageCount`: `Int?`
- `version`: `Int @default(1)`
- `notes`: `String?`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`
- **Relations**: `chunks DocumentChunk[]`, `feedbacks Feedback[]`
- **Indexes**: `@@index([categoryId, verificationStatus])`, `@@index([processingStatus])`, `@@index([institutionId])`

#### `DocumentChunk`
- `id`: `String @id @default(cuid())`
- `documentId`: `String` (FK -> `Document.id`, `onDelete: Cascade`)
- `chunkIndex`: `Int`
- `content`: `String`
- `pageNumber`: `Int?`
- `embedding`: `Unsupported("vector(768)")?`
- `metadata`: `Json` (`{ title, categorySlug, institutionName, publicationDate, checkedAt, sourceUrl }`)
- `createdAt`: `DateTime @default(now())`
- **Indexes**: `@@unique([documentId, chunkIndex])`, plus raw SQL migration HNSW index:
  `CREATE INDEX "DocumentChunk_embedding_hnsw_idx" ON "DocumentChunk" USING hnsw (embedding vector_cosine_ops);`

#### `SuggestedQuestion`
- `id`: `String @id @default(cuid())`
- `categoryId`: `String?` (optional FK -> `Category.id`, `onDelete: SetNull`)
- `question`: `String` (required, 5–200 chars)
- `sortOrder`: `Int @default(0)`
- `isActive`: `Boolean @default(true)`
- `createdAt`: `DateTime @default(now())`
- `updatedAt`: `DateTime @updatedAt`
- **Indexes**: `@@index([isActive, sortOrder])`, `@@index([categoryId])`

#### `Feedback`
- `id`: `String @id @default(cuid())`
- `documentId`: `String?` (optional FK -> `Document.id`, `onDelete: SetNull`)
- `feedbackType`: `FeedbackType`
- `message`: `String?` (max 500 chars; validated to exclude conversation transcripts)
- `createdAt`: `DateTime @default(now())`
- **Privacy invariant**: Zero user identifiers, zero session tokens, zero IP addresses, zero chat history stored.
- **Indexes**: `@@index([createdAt])`, `@@index([documentId])`

## 3. State Transitions & Integrity Rules

- **Document Upload / Creation**: Always starts as `verificationStatus = DRAFT` (or `UNVERIFIED`) and `processingStatus = PENDING`.
- **Document Processing**:
  - `PENDING | FAILED | COMPLETED` -> `PROCESSING` -> extracts text (`unpdf` for PDF, `mammoth` for DOCX, UTF-8 for TXT, sanitized HTML text for URL).
  - If PDF yields 0 readable characters (scanned PDF) or extraction/embedding fails -> `processingStatus = FAILED`, `processingError` populated, existing active status revoked (`UNVERIFIED`) if reprocessed, zero fake chunks saved.
  - On success -> atomic replacement of `DocumentChunk` rows, `embedding` populated via `$executeRaw`, `processingStatus = COMPLETED`.
  - Admin must explicitly review extracted text and switch `verificationStatus` to `ACTIVE` before RAG retrieval or public category pages expose the document.
- **Category Deletion Guard**: Deleting a `Category` with linked `ServiceTopic`, `Institution`, or `Document` rows is rejected with HTTP 409 / validation error instructing the admin to reassign or remove dependent items first.
- **No Conversation Table**: Zero `Conversation` or `ChatMessage` tables exist in `schema.prisma`.
