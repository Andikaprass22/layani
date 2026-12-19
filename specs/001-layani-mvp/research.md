# Research Findings: LAYANI MVP (2026 Best Practices)

**Feature**: `001-layani-mvp` | **Date**: 2026-12-19 | **Sources**: Local `node_modules/next/dist/docs/` (`AGENTS.md`) & Context7 MCP (current 2026 docs)

## 1. Next.js 16 Architecture, Cache Components & Proxy

**Source**: Local documentation at `node_modules/next/dist/docs/` (`01-app/01-getting-started/08-caching.md`, `09-revalidating.md`, `15-route-handlers.md`, `16-proxy.md`, `02-guides/authentication-with-cache-components.md`).

- **Decision**: Enable `cacheComponents: true` in `next.config.ts` (already enabled) and adopt `"use cache"`, `cacheLife`, `cacheTag`, `updateTag`, `revalidateTag`, `<Suspense>`, and `proxy.ts`.
- **Rationale**:
  - **Data-level & UI-level caching**: Place `"use cache"` at the top of async data-fetching functions in `lib/dal/*` (and cacheable UI components), paired with explicit `cacheLife(...)` and `cacheTag(...)`.
  - **Route Handlers with Cache Components**: `use cache` cannot be placed directly inside a `GET` Route Handler body; extract cached queries into helper functions in `lib/dal/*` and call them from Route Handlers.
  - **Prohibited configs**: Never use `export const dynamic = 'force-dynamic'` or `export const dynamic = 'force-static'`.
  - **Cache Invalidation**:
    - Use `updateTag(tag)` inside **Server Actions** for read-your-own-writes immediacy (admin sees created/updated/deleted records immediately).
    - Use `revalidateTag(tag, 'max')` inside **Route Handlers** (or Server Actions when stale-while-revalidate is desired) with the required `'max'` profile second argument in Next.js 16.
  - **Authentication & Runtime APIs with Cache Components**: Reading `headers()` / `cookies()` for Better Auth sessions must be wrapped in `<Suspense>` boundaries so static/cached shells prerender cleanly. Never call `headers()` or `cookies()` inside a `"use cache"` function; resolve the session outside and pass primitive IDs if needed.
  - **Proxy (`proxy.ts`)**: Replaces `middleware.ts` in Next.js 16. Export `proxy(req: NextRequest)` for optimistic session redirects on `/admin/*` (excluding `/admin/login`), legacy `/dashboard` -> `/admin` and `/upload` -> `/admin/documents/new` redirects, and `/api/*` CORS headers. Full server-side authorization checks still execute inside layouts, Server Actions, and Route Handlers.
- **Alternatives Considered**: Legacy `unstable_cache` or `force-dynamic` — rejected because they are deprecated or banned by the project Constitution and incompatible with `cacheComponents: true`.

## 2. Prisma V7 (`7.10.0`) & Neon Postgres (`@prisma/adapter-neon` + `pgvector`)

**Source**: Context7 MCP (`/prisma/web`, `/websites/neon`).

- **Decision**: Use Prisma V7 ESM-first `prisma-client` generator (`output = "../generated/prisma"`), `prisma.config.ts` with `env("DATABASE_URL")`, `@prisma/adapter-neon` (`PrismaNeon`) singleton in `lib/prisma.ts`, and Neon `pgvector` extension with `Unsupported("vector(768)")?` + HNSW index.
- **Rationale**:
  - **Prisma V7 Schema & Config**: In Prisma V7, `datasource db` in `prisma/schema.prisma` declares `provider = "postgresql"` WITHOUT `url = env(...)`; connection URL lives in `prisma.config.ts` via `defineConfig({ datasource: { url: env("DATABASE_URL") } })`.
  - **Client Generation & Adapter**: Import `PrismaClient` from `@/generated/prisma/client` and instantiate with `new PrismaNeon({ connectionString: process.env.DATABASE_URL! })` (already patterned in `lib/prisma.ts`). Note: Neon supports a single pooled `DATABASE_URL` with Prisma Client; if `prisma migrate` requires direct connection in CI/prod, `DATABASE_URL_UNPOOLED` can be configured optionally in `.env`.
  - **pgvector Storage & Retrieval**: Because Prisma ORM does not natively type Postgres `VECTOR`, declare `embedding Unsupported("vector(768)")?` on `DocumentChunk`, enable `CREATE EXTENSION IF NOT EXISTS vector;` and create `CREATE INDEX ... USING hnsw (embedding vector_cosine_ops);` in SQL migrations. Write vectors via `prisma.$executeRaw` and perform cosine similarity search (`1 - (embedding <=> $1::vector)`) via `prisma.$queryRaw` filtered strictly to `verification_status = 'ACTIVE'`.
- **Alternatives Considered**: Storing embeddings as `Float[]` and computing cosine similarity in JS memory — rejected because Neon natively supports `pgvector` HNSW indexes for scalable, accurate SQL vector retrieval.

## 3. Better Auth (`1.7.7`) with Prisma Adapter

**Source**: Context7 MCP (`/better-auth/better-auth`).

- **Decision**: Use Better Auth `1.7.7` with `prismaAdapter(prisma, { provider: "postgresql" })`, `emailAndPassword: { enabled: true, disableSignUp: true }`, the `admin()` plugin from `better-auth/plugins`, `multiSession()`, and `nextCookies()` as the **last** plugin in `plugins`. Generate auth tables via `bun x auth@latest generate`.
- **Rationale**:
  - **No Public Sign-Up**: Setting `disableSignUp: true` disables public `/sign-up/email` registration completely. Admin accounts are seeded safely via `prisma/seed.ts` (using Better Auth password hashing / internal context or `auth.api.createUser` with `role: "admin"`).
  - **Role Enforcement**: Adding `admin()` plugin adds `role` (`"admin"` / `"user"`), `banned`, `banReason`, `banExpires` fields to `user`. Every admin Server Action, Route Handler, and `(admin)` layout must verify both `session !== null` and `session.user.role === "admin"`.
  - **Next.js Integration**: `nextCookies()` MUST be placed last in the `plugins` array so Server Actions automatically propagate auth cookies.
  - **Schema Sync**: Run `bun x auth@latest generate` before `bun x prisma generate` whenever auth plugins change, never hand-write Better Auth columns.
- **Alternatives Considered**: Custom JWT/cookie auth or Supabase Auth — rejected by Project Constitution Principle IV.

## 4. Shadcn UI (`4.21.1`) & Tailwind CSS v4

**Source**: Context7 MCP (`/shadcn-ui/ui`).

- **Decision**: Keep the existing `radix-vega` style and Tailwind CSS v4 CSS-variable architecture in `components.json` and `app/globals.css`. Add missing UI components exclusively via `bun x shadcn@latest add <component>`.
- **Rationale**:
  - Already installed in `components/ui/`: `alert-dialog`, `badge`, `button`, `card`, `combobox`, `dropdown-menu`, `field`, `input-group`, `input`, `label`, `select`, `separator`, `skeleton`, `textarea`.
  - Needed components for LAYANI public & admin CRUD interfaces: `dialog`, `sheet`, `table`, `tabs`, `sonner`, `tooltip`, `scroll-area`, `alert`, `checkbox`.
  - Installing via `bun x shadcn@latest add ...` ensures dependencies and Tailwind v4 tokens stay synchronized.
- **Alternatives Considered**: Manually writing modal/table/drawer primitives — rejected for accessibility risk and constitution compliance.

## 5. Motion (`motion` `^14.0.0`, formerly Framer Motion)

**Source**: Context7 MCP (`/websites/motion_dev`).

- **Decision**: Import from `"motion/react"` (and `"motion/react-m"` inside `<LazyMotion features={domAnimation}>`) strictly inside `"use client"` components, wrapped in a root client provider `<MotionConfig reducedMotion="user">`.
- **Rationale**:
  - Next.js App Router Server Components cannot import `motion`; keep server data fetching in Server Components and pass serializable props to Client Components.
  - `<MotionConfig reducedMotion="user">` enforces OS `prefers-reduced-motion` across all transform and layout transitions (spec Section 5 & FR-004).
  - `<LazyMotion features={domAnimation}>` + `m.*` shrinks the client bundle from ~43KB to ~5KB while keeping micro-interactions crisp and restrained.
- **Alternatives Considered**: Heavy CSS keyframe overrides or unguarded `motion.*` animations — rejected due to bundle overhead and accessibility requirements.

## 6. UploadThing v7 (`7.7.4`)

**Source**: Context7 MCP (`/pingdotgg/uploadthing`).

- **Decision**: Retain UploadThing v7 configured exclusively via `UPLOADTHING_TOKEN` (no `app_id` or `UPLOADTHING_SECRET`). Replace the starter `imageUploader` and `fileUploader` (`blob`) routes with a single admin-authenticated `documentUploader` accepting `pdf`, `text/plain`, and `application/vnd.openxmlformats-officedocument.wordprocessingml.document` (DOCX) up to `16MB`. Remove/retire `ImageUpload` component per spec Q1:C. Clean up remote files on document deletion via `UTApi.deleteFiles(fileKey)`.
- **Rationale**:
  - Spec Q1:C explicitly restricts uploads to administrator knowledge documents (`PDF`, `DOCX`, `TXT`) and disables image uploads.
  - UploadThing v7 `createUploadthing()` middleware enforces Better Auth admin session verification (`session?.user?.role === "admin"`) before issuing presigned URLs.
  - Storing `fileKey` alongside `fileUrl` (`file.ufsUrl`) allows deterministic deletion via `utapi.deleteFiles(fileKey)` when an admin deletes a `Document` record.
- **Alternatives Considered**: Retaining `ImageUpload` or allowing unauthenticated/public uploads — rejected per spec Q1:C and privacy rules.

## 7. Gemini API (`@google/genai` >= `3.8.0`) & Document Parsing

**Source**: Context7 MCP (`/googleapis/js-genai`) & `gemini-api-dev` skill guidelines (2026 current models).

- **Decision**: Install `@google/genai` (`^3.8.0` or latest via `bun add @google/genai`) and configure modular provider helpers in `lib/ai/` using:
  - **Embeddings**: `gemini-embedding-001` via `ai.models.embedContent({ model: "gemini-embedding-001", contents, config: { outputDimensionality: 768 } })` (768 dimensions matches `vector(768)` HNSW index).
  - **Grounded Generation**: `gemini-4-hydrogen` (configurable via `GEMINI_MODEL` env var, defaulting to `gemini-4-hydrogen`; `gemini-3.5-flash-lite` optional for fast category/intent routing) using structured JSON output (`responseMimeType: "application/json"`, `responseJsonSchema`) with `systemInstruction` enforcing strict grounding, prompt-injection defense, medical-navigation-only rule, and conflict reporting. If using Interactions API, pass `store: false` so zero conversation content is retained on Google servers.
  - **Document Parsing Libraries**: Install `unpdf` (lightweight serverless-friendly PDF text + per-page extraction without native canvas/DOM dependencies) and `mammoth` (DOCX to clean text extraction) via `bun add`, with native UTF-8 decoding for `.txt` files and `fetch` + HTML-to-text sanitization for official URLs.
- **Rationale**:
  - Legacy models (`gemini-2.5-*`, `gemini-2.0-*`, `gemini-1.5-*`) and `@google/generative-ai` SDK are deprecated in 2026 and prohibited by project rules.
  - `unpdf` cleanly preserves page boundaries (`pageNumber`) and detects empty/scanned PDFs (`extractedText.trim().length === 0`) so scanned PDFs transition honestly to `FAILED` without pretending OCR succeeded.
  - Deterministic **Evidence Sufficiency Gate** combines SQL vector cosine similarity threshold (e.g. `similarity >= 0.45` and `active` status check) BEFORE invoking the LLM—never relying solely on LLM self-reported confidence.
- **Alternatives Considered**: `pdf-parse` (often hits canvas/worker issues in Next.js serverless bundles) or deprecated `@google/generative-ai` SDK — rejected.
