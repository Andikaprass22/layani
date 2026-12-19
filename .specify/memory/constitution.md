<!--
Sync Impact Report
- Version change: template (unratified) -> 1.0.0
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Documentation-First & Current Best Practices (NON-NEGOTIABLE)
  - [PRINCIPLE_2_NAME] -> II. Next.js 16 Architecture & Caching Discipline
  - [PRINCIPLE_3_NAME] -> III. Code Purity, Server Observability & Package Hygiene
  - [PRINCIPLE_4_NAME] -> IV. Authentication & Database Integrity
  - [PRINCIPLE_5_NAME] -> V. Conditional Media Uploads (UploadThing v7)
- Added principles & sections:
  - VI. Visual Consistency Preservation (NON-NEGOTIABLE)
  - VII. Zero-Error Quality Gate & Debugging Discipline
  - VIII. Explicit Git Control
  - Technology Stack & Architectural Constraints
  - Development Workflow & Compliance Gates
- Removed sections: None (all template placeholders replaced)
- Templates requiring updates:
  - ✅ updated: .specify/templates/tasks-template.md (aligned git commit note with explicit-commit-only rule and quality gate verification)
  - ✅ aligned (no change required): .specify/templates/plan-template.md
  - ✅ aligned (no change required): .specify/templates/spec-template.md
  - ✅ aligned (no change required): .specify/templates/checklist-template.md
  - ✅ aligned (no change required): .specify/templates/agent-file-template.md
- Follow-up TODOs: None
-->
# Layani Constitution

## Core Principles

### I. Documentation-First & Current Best Practices (NON-NEGOTIABLE)

- Agents MUST read `AGENTS.md` (referred to as `@AGENT.md` in project directives) before starting any task.
- For all Next.js work, agents MUST consult the local Next.js documentation in `node_modules/next/dist/docs/` as directed by `AGENTS.md` and MUST NOT query Context7 for Next.js unless explicitly instructed by the user.
- For all other stack technologies (Shadcn UI, Framer Motion, Prisma V7, Neon Postgres, Better Auth, UploadThing), agents MUST consult Context7 MCP BEFORE writing any code—never after.
- Only current 2026 best practices and non-deprecated APIs MAY be used; deprecated patterns are strictly prohibited.
- Relevant workflow skills (`using-superpowers` / `superpowers`, `brainstorming`, `systematic-debugging`) MUST be loaded before beginning implementation or debugging work.

*Rationale*: Next.js 16 and the surrounding 2026 ecosystem move rapidly; reading local framework docs and querying Context7 upfront prevents stale patterns, broken APIs, and rework.

### II. Next.js 16 Architecture & Caching Discipline

- Caching MUST be maximized using Next.js 16 Cache Components (`"use cache"`) paired with `cacheTag` and `cacheLife`.
- Route segment configs `force-static` and `force-dynamic` are strictly prohibited.
- Cache invalidation after mutations MUST use `revalidateTag` and `updateTag`.
- Request interception MUST use `proxy.ts`; `middleware.ts` is strictly prohibited.
- Direct database queries without a caching layer MUST be avoided wherever data can be cached.

*Rationale*: Cache Components with explicit tag-based invalidation and `proxy.ts` enforce predictable Next.js 16 performance and consistent request handling.

### III. Code Purity, Server Observability & Package Hygiene

- Comments inside source code files are strictly prohibited (no inline, block, or trailing comments in application code).
- Server-side logic MUST include `console.log` statements to facilitate debugging and runtime observability.
- Dependencies MUST be installed exclusively via Bun in the terminal (`bun add`, `bun i`, `bun x`); `npm`, `yarn`, `pnpm`, and manual edits to `package.json` are strictly prohibited.
- Shadcn UI components MUST be added exclusively via `bun x shadcn@latest add <component>`.

*Rationale*: Uniform Bun tooling avoids lockfile drift, zero-comment code keeps diffs clean and self-explanatory, and server `console.log` ensures fast diagnosis during development.

### IV. Authentication & Database Integrity

- Persistence MUST use Neon Postgres with Prisma V7 configured via `DATABASE_URL`, following the latest Prisma V7 setup retrieved from Context7 MCP.
- Authentication MUST use Better Auth with the Prisma adapter (`@better-auth/prisma-adapter`).
- Better Auth database schema MUST be generated automatically using `bun x auth@latest generate` rather than hand-crafted.

*Rationale*: Generated auth schemas and Context7-verified Prisma V7 + Neon configuration prevent schema mismatches and adapter incompatibilities.

### V. Conditional Media Uploads (UploadThing v7)

- UploadThing v7 MUST only be installed or used if the feature specification explicitly requires image or file uploads; if no upload requirement exists in the spec, it MUST NOT be installed or wired in.
- If upload requirements are ambiguous or uncertain, the agent MUST ask the user for clarification before proceeding.
- When used, UploadThing MUST be configured using `UPLOADTHING_TOKEN` only (without `app_id` / `UPLOADTHING_APP_ID`) and the latest v7 API from Context7 MCP.

*Rationale*: Keeping media infrastructure strictly opt-in prevents unnecessary dependencies and token misconfiguration.

### VI. Visual Consistency Preservation (NON-NEGOTIABLE)

- UI implementation MUST remain 100% visually consistent with the existing design.
- Unrequested visual, layout, color, typography, spacing, or styling changes are strictly prohibited.

*Rationale*: Preserving the established visual baseline guarantees brand and UX continuity across incremental features.

### VII. Zero-Error Quality Gate & Debugging Discipline

- After any code change, agents MUST run both typechecking (`bun run typecheck`) and linting (`bun run lint`).
- The final delivered state MUST have zero errors and zero warnings.
- If any error or warning appears, the agent MUST return to Context7 MCP (or `node_modules/next/dist/docs/` for Next.js), verify current best practices, and fix the root cause until clean.
- Difficult or non-trivial bugs MUST be investigated using the `systematic-debugging` skill before applying fixes.

*Rationale*: Enforcing a strict zero-error, zero-warning gate prevents technical debt and ensures every change adheres to verified documentation.

### VIII. Explicit Git Control

- Auto-committing changes is strictly prohibited.
- `git commit` MAY only be executed when the user explicitly requests a commit.

*Rationale*: The user retains full control over repository history and commit boundaries.

## Technology Stack & Architectural Constraints

- **Framework**: Next.js 16 (App Router, Cache Components `"use cache"`, `cacheTag`, `cacheLife`, `revalidateTag`, `updateTag`, `proxy.ts`)
- **UI & Motion**: Shadcn UI (`bun x shadcn@latest add`), Framer Motion (`motion`)
- **Database & ORM**: Neon Postgres + Prisma V7 via `DATABASE_URL`
- **Authentication**: Better Auth with Prisma adapter (`bun x auth@latest generate`)
- **File Uploads (Conditional)**: UploadThing v7 via `UPLOADTHING_TOKEN` only (no `app_id`)
- **Package Manager & Runtime**: Bun (`bun add`, `bun i`, `bun x`, `bun run`)
- **Documentation Sources**: `AGENTS.md` + `node_modules/next/dist/docs/` for Next.js; Context7 MCP (current 2026 docs) for all other stack libraries

## Development Workflow & Compliance Gates

1. **Pre-Work Setup**: Read `AGENTS.md` and load applicable skills (`using-superpowers`, `brainstorming`, `systematic-debugging`).
2. **Pre-Code Documentation**: Read relevant docs in `node_modules/next/dist/docs/` for Next.js; query Context7 MCP BEFORE writing code for Shadcn UI, Framer Motion, Prisma V7, Neon, Better Auth, and UploadThing.
3. **Scope Check**: Confirm whether the spec requires file/image uploads before touching UploadThing; ask the user if uncertain.
4. **Implementation**: Write comment-free code, add server-side `console.log` statements, route database reads through cached layers (`"use cache"`, `cacheTag`, `cacheLife`), invalidate mutations via `revalidateTag` / `updateTag`, and preserve 100% visual consistency.
5. **Verification Gate**: Run `bun run typecheck` and `bun run lint`; resolve all errors and warnings using documentation/Context7 and `systematic-debugging` as required until output is completely clean.
6. **Handoff**: Do NOT auto-commit; await explicit user instruction before creating any Git commit.

## Governance

- This Constitution supersedes all conflicting practices, templates, or ad-hoc conventions in the repository.
- Every feature specification (`/speckit.spec`), implementation plan (`/speckit.plan`), task breakdown (`/speckit.tasks`), and execution (`/speckit.implement`) MUST pass a Constitution Check verifying compliance with all eight principles above.
- Runtime agent guidance MUST stay synchronized with `AGENTS.md` and `.specify/templates/`.
- Amendments require explicit user approval, documentation of rationale, and a Sync Impact Report updating dependent templates.
- Versioning follows Semantic Versioning (`MAJOR.MINOR.PATCH`):
  - **MAJOR**: Removal or backward-incompatible redefinition of core principles or governance rules.
  - **MINOR**: Addition of new principles/sections or material expansion of mandatory rules.
  - **PATCH**: Clarifications, wording improvements, or non-semantic refinements.

**Version**: 1.0.0 | **Ratified**: 2026-12-19 | **Last Amended**: 2026-12-19
