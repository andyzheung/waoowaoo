# prisma/ - Database Schema & Migrations

ORM: **Prisma 6** with dual database support.

## Database Modes

- **Web/Production**: MySQL via `DATABASE_URL`
- **Desktop/Local**: SQLite via `DATABASE_URL=file:./dev.db`

## Core Entity Models

**User & Auth** (NextAuth.js adapter):
`User`, `Account`, `Session`, `VerificationToken`

**Project & Workflow**:
- `Project` - User's projects
- `NovelPromotionProject` - Story workflow project
- `NovelPromotionEpisode` - Episodes/chapters
- `NovelPromotionClip` - Scene segments with script
- `NovelPromotionStoryboard` - Storyboard per clip
- `NovelPromotionPanel` - Individual shot/frame (image + video)
- `NovelPromotionShot` - Shot-level metadata
- `SupplementaryPanel` - Extra panels

**Characters & Locations**:
- `NovelPromotionCharacter` - Per-project characters
- `CharacterAppearance` - Visual variations
- `NovelPromotionLocation` - Per-project locations
- `LocationImage` - Location visual options
- `GlobalCharacter`, `GlobalLocation` - Reusable asset library

**Voice**:
- `NovelPromotionVoiceLine` - Voice script lines
- `GlobalVoice`, `VoicePreset` - TTS voice options

**Task & Workflow Engine**:
- `Task`, `TaskEvent` - Async task queue
- `GraphRun`, `GraphStep`, `GraphStepAttempt` - DAG execution
- `GraphEvent`, `GraphCheckpoint`, `GraphArtifact` - Execution tracking

**Media & Storage**:
- `MediaObject` - Unified media reference (images, video, audio)
- `GlobalAssetFolder` - Asset library folders

**Billing**:
- `UserBalance`, `BalanceFreeze`, `BalanceTransaction`, `UsageCost`

**User Settings**:
- `UserPreference` - Model choices, API keys (encrypted), concurrency limits
- `VideoEditorProject` - Video editor state

## Migration Commands

```bash
npx prisma migrate dev     # Apply migrations in dev
npx prisma migrate deploy  # Apply migrations in production
npx prisma generate        # Regenerate Prisma Client
npx prisma db push         # Push schema without migration (prototyping)
```

## Conventions

- Schema changes require a migration file
- SQLite compatibility: avoid MySQL-specific features (e.g., `@db.Text` only where needed)
- Init migration for SQLite: `prisma/migrations/20260404172543_init_sqlite/`
- Backup of MySQL migrations: `prisma/migrations.mysql.bak/`
