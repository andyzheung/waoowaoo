# src/components/ - React UI Components

Components are organized by domain, not by type. Each subdirectory groups all components related to a specific feature area.

## Directory Layout

| Directory | Purpose |
|-----------|---------|
| `workspace/` | Main project editor: timeline, canvas, panel controls |
| `story-input/` | Novel text input, script editing |
| `image-generation/` | Image generation controls and preview |
| `voice/` | Voice management, TTS controls |
| `media/` | Media player, browser, gallery |
| `task/` | Task status monitoring, progress indicators |
| `ai-elements/` | Reusable AI-powered UI elements |
| `selectors/` | Model, provider, and option selectors |
| `auth/` | Login, registration, auth UI |
| `home/` | Home/landing page components |
| `assistant/` | AI assistant chat interface |
| `llm-console/` | LLM debug/console interface |
| `shared/` | Cross-domain reusable components |
| `providers/` | React context providers (query, theme, auth) |
| `ui/` | Base UI primitives (buttons, inputs, modals, icons) |

## Conventions

- Functional components only, no class components
- Styling: Tailwind CSS v4 utility classes + CSS Modules for complex layouts
- State: React Query for server state, React Context for UI state
- No direct API calls in components; use React Query hooks or `lib/` functions
- Desktop-specific UI goes in `src/custom/components/`, not here
- Icons: use Lucide React via `ui/icons/registry.ts`
- Toast notifications: `react-hot-toast`
- i18n: use `useTranslations()` from next-intl, never hardcode user-facing strings
