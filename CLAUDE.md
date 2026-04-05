# waoowaoo

AI-powered short drama/manga video creation studio. Converts novel text into complete videos through multi-stage AI workflow: story analysis, character extraction, storyboard generation, image/video/voice synthesis, and final assembly.

## Communication

- 请始终使用中文与用户交流

## Tech Stack

- **Frontend**: Next.js 15 + React 19 + Tailwind CSS v4 + CSS Modules
- **Backend**: Next.js API Routes + Express.js, TypeScript (strict)
- **ORM**: Prisma 6 (MySQL for web, SQLite for desktop)
- **Queue**: BullMQ + Redis (web) / in-memory EventBus (desktop)
- **Storage**: MinIO/S3 (web) / local filesystem (desktop)
- **Auth**: NextAuth.js v4
- **i18n**: next-intl (en, zh)
- **Desktop**: Tauri 2.x (Rust)
- **Testing**: Vitest
- **AI**: 20+ providers via model-gateway (OpenAI, Google, FAL, ARK, etc.)

## Dual-Mode Architecture

The app runs in two modes controlled by `APP_MODE`:

- **Web mode**: MySQL + Redis + BullMQ + MinIO, multi-user, Docker deployment
- **Desktop mode**: SQLite + EventBus + p-queue + local FS, single-user, Tauri app

Adaptation layer at `src/custom/adapters/` handles component/service swapping.

## Development Commands

```bash
npm run dev              # Full stack: Next.js + workers + watchdog + bull-board
npm run dev:desktop      # Desktop mode (Next.js only, no workers)
npm run build            # Production build
npm run tauri:dev        # Tauri desktop dev
npm run tauri:build      # Tauri desktop build
```

## Quality Guards

Run before commit:

```bash
npm run verify:commit    # lint + typecheck + tests
npm run check:api-handler
npm run check:config-center-guards
npm run verify:outbound-image
```

20+ `check:*` scripts enforce API contracts, billing rules, media normalization, model config, etc.

## Key Conventions

- **Path aliases**: `@/*` maps to `src/*`, `@custom/*` maps to `src/custom/*`
- **API routes**: All under `src/app/api/`, use Zod for request/response validation
- **Workers**: BullMQ workers in `src/lib/workers/` (text, image, video, voice)
- **Error handling**: Domain-specific error classes in `src/lib/errors/`
- **Logging**: Structured JSON logging via `src/lib/logging/`
- **Billing**: Usage-based tracking with balance freeze/unfreeze in `src/lib/billing/`
- **i18n messages**: `/messages/{en,zh}/` catalogs, AI prompts also i18n-aware

## Environment

Key env vars (see `.env.example`):

- `DATABASE_URL` - MySQL or SQLite connection
- `STORAGE_PROVIDER` - `minio` | `local` | `cos`
- `REDIS_URL` - Redis connection (web mode only)
- `APP_MODE` - `desktop` for Tauri mode
- `NEXTAUTH_SECRET` - Auth secret
- AI provider keys stored encrypted in `UserPreference` table
