# src/lib/ - Core Business Logic

All backend services, domain logic, and infrastructure code lives here. API routes and components should delegate to `lib/` for non-trivial operations.

## Domain Modules

| Module | Purpose |
|--------|---------|
| `novel-promotion/` | Core story-to-video workflow: script analysis, storyboard, character/location extraction |
| `llm/` | LLM integrations: prompt building, structured output, multi-provider calls |
| `image-generation/` | Image AI: generation, style transfer, inpainting |
| `voice/` | TTS synthesis, voice preset management |
| `lipsync/` | Lip-sync video processing |
| `media/` | Media handling: URL normalization, format conversion, outbound image pipeline |
| `billing/` | Usage-based billing: balance, freeze/unfreeze, transactions, cost tracking |

## Infrastructure Modules

| Module | Purpose |
|--------|---------|
| `workers/` | BullMQ workers: text, image, video, voice (entry point: `index.ts`) |
| `task/` | Generic task system: creation, status tracking, retries, reconciliation |
| `run-runtime/` | DAG-based workflow orchestration (GraphRun, GraphStep, events) |
| `workflow-engine/` | Low-level DAG execution engine |
| `storage/` | File storage abstraction: MinIO, S3, COS, local filesystem |
| `sse/` | Server-Sent Events for real-time UI updates |
| `logging/` | Structured JSON logging with audit trails |
| `errors/` | Domain-specific error class hierarchy |

## Model & AI Modules

| Module | Purpose |
|--------|---------|
| `model-gateway/` | Unified AI provider routing (20+ providers) |
| `model-pricing/` | Dynamic pricing catalog per model |
| `model-capabilities/` | Feature matrix per model (vision, streaming, etc.) |
| `ai-runtime/` | AI SDK abstractions and provider adapters |
| `providers/` | Concrete AI provider implementations |
| `prompt-i18n/` | Bilingual AI prompt management |

## Utility Modules

| Module | Purpose |
|--------|---------|
| `api/` | API helper utilities (auth, validation) |
| `contracts/` | Shared Zod schemas for API request/response |
| `query/` | React Query key factories and helpers |
| `projects/` | Project CRUD operations |
| `user-api/` | User preference and settings |
| `asset-utils/` | Asset library helpers |
| `async/` | Async utilities (retry, throttle, concurrency) |
| `workspace/` | Workspace state management |
| `home/` | Home page data fetching |
| `ui/` | UI utility functions |
| `generators/` | ID and code generators |
| `migrations/` | Data migration scripts |
| `assistant-platform/` | External assistant integration |
| `llm-observe/` | LLM call observability |

## Conventions

- Each module exposes its public API via `index.ts` barrel exports
- Internal implementation details stay in sub-files, not re-exported
- Workers import from `lib/` modules, never from `app/` or `components/`
- All AI calls go through `model-gateway/`, never call providers directly
- Billing checks happen at the task level, not in individual services
- Use `errors/` classes for domain errors, not generic `Error`
