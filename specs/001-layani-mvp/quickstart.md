# Developer Quickstart: LAYANI MVP

**Branch**: `001-layani-mvp` | **Runtime & Package Manager**: Bun

## 1. Environment Variables

Configure `.env` (never commit secrets):

- `DATABASE_URL`: Neon Postgres connection string (`sslmode=verify-full`)
- `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Initial admin seed credentials
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`
- `UPLOADTHING_TOKEN`: UploadThing v7 token only (no `app_id`)
- `GEMINI_API_KEY`: Google Gemini API key
- `GEMINI_MODEL` (optional, default `gemini-4-hydrogen`)
- `GEMINI_EMBEDDING_MODEL` (optional, default `gemini-embedding-001`)

## 2. Install Dependencies & Shadcn Components (Bun Only)

```bash
bun i
bun add @google/genai unpdf mammoth zod
bun x shadcn@latest add dialog sheet table tabs sonner tooltip scroll-area alert checkbox
```

## 3. Auth Schema, Prisma Client & Database Migration

```bash
bun x auth@latest generate
bun x prisma generate
bun x prisma migrate dev --name init_layani_mvp
bun run db:seed
```

Note: Enable `CREATE EXTENSION IF NOT EXISTS vector;` and the `DocumentChunk` HNSW index in the generated migration SQL before applying `prisma migrate dev` if not already present.

## 4. Run & Verify Quality Gates

```bash
bun run dev
bun run typecheck
bun run lint
bun run build
```

All `typecheck`, `lint`, and `build` checks must pass with zero errors and zero warnings before completion.
