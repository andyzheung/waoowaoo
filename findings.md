# Findings: Waoowaoo Tauri Migration Research

## Current Tech Stack Summary
- **Frontend**: Next.js 15 (App Router) + React 19 + Tailwind CSS v4 + TanStack Query
- **Backend**: Next.js API Routes + BullMQ Workers (image/video/voice/text)
- **Database**: MySQL 8.0 (Prisma ORM) + Redis 7 (cache/queue)
- **Storage**: MinIO (S3-compatible)
- **AI**: Vercel AI SDK + OpenAI/Google/OpenRouter/FAL/Bailian/SiliconFlow
- **Media**: Remotion (video), Sharp (image), custom lipsync
- **Auth**: NextAuth.js
- **i18n**: next-intl (zh/en)
- **Deploy**: Docker + Caddy

## Key Migration Challenges (Initial)
1. Next.js SSR/API Routes 依赖 Node.js 服务端 — Tauri 无内置 Node runtime
2. BullMQ Workers 需要 Redis 连接 — 桌面端需考虑服务依赖
3. MySQL 数据库 — 桌面端需本地化或远程连接
4. MinIO 存储 — 需替换为本地文件系统或保留远程
5. Remotion 视频渲染 — 依赖 Chromium headless

## Research Findings
(To be populated by research agents)
