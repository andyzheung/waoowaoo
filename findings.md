# Findings: Waoowaoo 跨PC本地运行方案研究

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

## 已有参考文档 (ref-doc/)
- tauri-migration-plan.md - Tauri桌面化迁移方案（之前的工作）
- architecture-design.md
- implementation-phases.md
- risk-assessment.md
- module-change-matrix.md
- ui-redesign-brief.md

## 高保真原型 (.superdesign/design_iterations/prototype/)
- 01-home.html - 首页
- 02-workspace.html - 工作台编辑器（核心）
- 03-asset-hub.html - 素材库
- 04-settings.html - 设置页
- workspace-parts/ - 共享组件和样式

## 当前运行模式
- npm run dev - 开发模式（Next.js + Workers + Bull Board + Watchdog）
- npm run build - 构建生产版本
- npm run start - 生产环境运行

## 技术架构分析总结

### 当前运行模式
- **开发模式**: `npm run dev` 启动 Next.js + Workers + Bull Board + Watchdog
- **生产模式**: `npm run build` + `npm run start`
- **外部依赖**: MySQL (13306), Redis (16379), MinIO (19000)

### 关键发现
1. **本地存储已实现**: `LocalStorageProvider` 已存在，STORAGE_TYPE=local 即可使用
2. **队列可替换**: p-queue 可替代 BullMQ + Redis
3. **数据库可迁移**: Prisma 支持 SQLite
4. **设计系统完整**: prototype 目录有完整 CSS 变量定义

### 跨PC同步方案分析
方案对比：
- 方案A: 文件同步 (OneDrive/iCloud/Resilio) - 最简单
- 方案B: Git仓库同步 - 适合项目数据
- 方案C: 自建小型同步服务 - 复杂度高
- 方案D: SQLite + CRDT - 理想但复杂

推荐：方案A（文件同步）作为最小代价方案

## Research Findings
(待子任务执行后填充)

## 相关 Skills (阶段1搜索结果)
- `martinholovsky/claude-skills-generator@sqlite database expert` - SQLite 数据库专家
- `abelv22/project-foundation@offline-sync` - 离线同步 (87 installs)
- `itechmeat/llm-code@turso` - Turso (LibSQL)
- `secondsky/claude-skills@cloudflare-d1` - Cloudflare D1

这些Skills可作为参考，但本任务不直接调用。
