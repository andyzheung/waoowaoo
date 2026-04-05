# src/ - Application Source

## Directory Layout

| Directory | Purpose |
|-----------|---------|
| `app/` | Next.js App Router: pages (`[locale]/`) and API routes (`api/`) |
| `lib/` | Core business logic, services, and utilities |
| `components/` | React UI components organized by domain |
| `custom/` | Desktop/web adaptation layer (adapters, Tauri bridge, config overrides) |
| `features/` | Feature-specific modules |
| `contexts/` | React context providers (auth, theme, etc.) |
| `hooks/` | Shared React hooks |
| `i18n/` | Internationalization setup and routing config |
| `types/` | Shared TypeScript type definitions |
| `styles/` | Global CSS and design tokens |
| `assets/` | Fonts and static assets |
| `pages/` | Legacy pages (migration artifact) |

## Path Aliases

- `@/*` resolves to `src/*`
- `@custom/*` resolves to `src/custom/*`

## Data Flow

```
User UI (components/) -> API Routes (app/api/) -> Services (lib/) -> Prisma DB
                                                      |
                                                      v
                                              Workers (lib/workers/) -> AI Providers
                                                      |
                                                      v
                                              SSE Events -> UI Updates
```

## Conventions

- All TypeScript, strict mode enabled
- React components: functional with hooks, no class components
- API routes return typed JSON, validated with Zod contracts
- Domain logic lives in `lib/`, not in API routes or components
- Desktop adaptation: never import Tauri directly; use `@custom/` adapters
