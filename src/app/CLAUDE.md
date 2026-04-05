# src/app/ - Next.js App Router

## Pages (`[locale]/`)

All user-facing pages live under the `[locale]` dynamic segment for i18n routing (en, zh).

| Route | Purpose |
|-------|---------|
| `page.tsx` | Landing page (web) / Desktop landing (Tauri) |
| `home/` | Authenticated dashboard |
| `workspace/` | Main project workspace editor |
| `workspace/[projectId]/` | Single project view |
| `profile/` | User profile and settings |
| `layout.tsx` | Root layout: fonts, providers, auth session |

Desktop-specific page variants: `DesktopLanding.tsx`, `DesktopWorkspace.tsx` etc.

## API Routes (`api/`)

130+ API endpoints organized by domain:

| Route Group | Purpose |
|-------------|---------|
| `novel-promotion/` | Core workflow APIs (110+ routes): episodes, clips, storyboards, panels, characters, locations, voices, shots |
| `asset-hub/` | Global asset library CRUD |
| `assets/` | Asset file operations |
| `auth/` | NextAuth.js handlers |
| `projects/` | Project CRUD |
| `tasks/` | Task status and management |
| `runs/` | Workflow execution (GraphRun) |
| `sse/` | Server-Sent Events endpoint |
| `storage/` | File upload/download |
| `user-preference/` | User settings and API keys |
| `user/` | User profile operations |
| `admin/` | Admin utilities |
| `system/` | Health checks, system info |
| `cos/` | COS storage operations |
| `files/` | File management |
| `task-target-states/` | Task state machine transitions |

## API Conventions

- Every route uses Zod schemas for input validation
- Route handlers delegate to `src/lib/` services for business logic
- Auth: use `getServerSession()` from NextAuth for protected routes
- Error responses use standardized format from `src/lib/errors/`
- No direct LLM calls in API routes (enforced by `check:no-api-direct-llm-call`)
- No direct database queries in route handlers; use service functions
