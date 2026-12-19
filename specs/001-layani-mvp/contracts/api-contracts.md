# API & Server Action Contracts: LAYANI MVP

**Feature**: `001-layani-mvp` | **Date**: 2026-12-19

All inputs are validated server-side with Zod. All public endpoints exclude user identity and conversation persistence. All `/api/admin/*` endpoints and admin Server Actions enforce `session?.user?.role === "admin"`.

## 1. Public Route Handlers

### `POST /api/assistant`
- **Purpose**: Execute grounded RAG pipeline for a citizen question without persisting conversation history.
- **Rate Limit & Bounds**: Per-IP sliding window rate limit (e.g. 20 req/min); `question` trimmed string (3–1000 chars); optional `categorySlug` enum (`administrasi | kesehatan | pendidikan`); optional ephemeral `history` array (max 6 recent turns in-memory from client, never logged or saved).
- **Privacy Guard**: Rejects or redacts prompt attempts requesting private persistence; never logs raw user questions or conversation text on server.
- **Response (`200 OK`)**:
  ```json
  {
    "status": "answered | insufficient_evidence",
    "detectedCategory": "administrasi | kesehatan | pendidikan | null",
    "answer": {
      "directAnswer": "string",
      "explanation": "string",
      "steps": ["string"],
      "checklist": ["string"],
      "importantNotes": ["string"]
    },
    "sources": [
      {
        "documentId": "string",
        "title": "string",
        "institutionName": "string | null",
        "publicationDate": "ISO8601 | null",
        "checkedAt": "ISO8601",
        "pageNumber": "number | null",
        "verificationStatus": "ACTIVE",
        "sourceUrl": "string | null",
        "excerpt": "string"
      }
    ],
    "suggestedDirectoryLinks": [
      { "name": "string", "website": "string | null", "sourceUrl": "string" }
    ]
  }
  ```
- **Error Responses**: `400` validation error, `429` rate limit exceeded, `503` missing/unconfigured Gemini provider (explicit Indonesian error, never simulated).

### `GET /api/categories`
- **Purpose**: Return cached active categories and nested active service topics.
- **Caching**: Delegates to `"use cache"` DAL helper (`cacheTag("categories", "service-topics")`, `cacheLife("hours")`).

### `GET /api/services`
- **Purpose**: Return active service topics and active verified documents filtered by optional `category` slug and `q` search query.
- **Caching**: Delegates to `"use cache"` DAL helper (`cacheTag("service-topics", "documents:public")`).

### `GET /api/directory`
- **Purpose**: Return active `Institution` directory entries filtered by optional `category` slug and `q` search query.
- **Caching**: Delegates to `"use cache"` DAL helper (`cacheTag("institutions")`).

### `POST /api/feedback`
- **Purpose**: Create anonymous feedback (`feedbackType`, optional `documentId`, optional `message` max 500 chars).
- **Side Effects**: Invalidates `admin:feedback` tag via `revalidateTag("admin:feedback", "max")` and `revalidateTag("admin:stats", "max")`.
- **Response (`201 Created`)**: `{ "ok": true }`.

## 2. Authentication & Upload Endpoints

### `/api/auth/[...all]`
- **Purpose**: Better Auth catch-all handler (`emailAndPassword` with `disableSignUp: true`, `admin()`, `multiSession()`). Public sign-up routes return forbidden/not-found.

### `/api/uploadthing`
- **Purpose**: UploadThing v7 FileRouter exposing `documentUploader` ONLY (`pdf`, `text/plain`, `.docx`, max `16MB`, max `1` file).
- **Middleware**: Requires valid Better Auth admin session (`session.user.role === "admin"`).

## 3. Admin Route Handlers & Server Actions

All admin mutations log non-sensitive operational events on the server (`console.log`) and trigger immediate cache invalidation (`updateTag` in Server Actions; `revalidateTag(..., "max")` in Route Handlers).

### `GET /api/admin/dashboard`
- **Returns**: Real database counts (`totalDocuments`, `activeDocuments`, `pendingReviewDocuments`, `outdatedDocuments`, `indexedChunks`, `feedbackCount`).

### Documents CRUD & Processing
- `GET /api/admin/documents`: Filter by `verificationStatus`, `processingStatus`, `categoryId`, `q`.
- `POST /api/admin/documents`: Create draft/unverified document from `FILE` (UploadThing `fileKey`, `fileUrl`, `fileName`, `mimeType`) or `URL` (`sourceUrl`). Invalidates `admin:documents`, `admin:stats`.
- `GET /api/admin/documents/[id]`: Full document metadata, `extractedText`, chunk count, and status.
- `PATCH /api/admin/documents/[id]`: Update metadata and `verificationStatus` (`DRAFT | UNVERIFIED | ACTIVE | OUTDATED | ARCHIVED`). Invalidates `admin:documents`, `admin:stats`, `documents:public`, `category:${slug}`.
- `DELETE /api/admin/documents/[id]`: Deletes document + cascading chunks + UploadThing file via `UTApi.deleteFiles(fileKey)` if present. Invalidates `admin:documents`, `admin:stats`, `documents:public`, `category:${slug}`.
- `POST /api/admin/documents/[id]/process`: Runs text extraction (`unpdf` / `mammoth` / UTF-8 / URL fetch), page-aware chunking, `gemini-embedding-001` vector generation, and `$executeRaw` storage. Sets `FAILED` + clear message on scanned PDFs. Invalidates `admin:documents`, `admin:stats`.

### Categories, Service Topics, Institutions, Suggested Questions (Full CRUD)
- Server Actions (and REST handlers `/api/admin/categories`, `/api/admin/service-topics`, `/api/admin/directory`, `/api/admin/suggested-questions`) supporting:
  - **Create / Update / Delete** with Zod validation and `updateTag(...)` for read-your-own-writes immediacy.
  - **Category Delete Guard**: Returns `409 Conflict` / validation error when referenced by active topics, institutions, or documents.

### Feedback (Admin Read & Delete Only)
- `GET /api/admin/feedback` (and Server Action `deleteFeedbackAction`): Lists anonymous feedback entries and deletes selected feedback (`revalidateTag("admin:feedback", "max")` / `updateTag("admin:feedback")` + `admin:stats`). No update operation exists per spec Q3:C.
