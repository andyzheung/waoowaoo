# 模块改动矩阵

> 版本: v1.0 | 日期: 2026-04-04
> 按优先级和改动量排列所有需要修改的模块

## 图例
- 🔴 替换: 核心逻辑需重写
- 🟡 适配: 部分代码需调整
- 🟢 微调: 仅配置或 1-2 行改动
- ⭐ 新增: 全新创建
- ❌ 删除: 移除不再需要的代码

---

## P0 - 核心改造（阻塞应用运行）

| # | 模块 | 文件 | 操作 | 改动量 | 说明 |
|---|------|------|------|--------|------|
| 1 | Prisma Schema | `prisma/schema.prisma` | 🟡 | 大 | provider→sqlite, 移除~140处@db.* |
| 2 | Redis 模块 | `src/lib/redis.ts` | 🔴 | 中 | → EventBus 导出 |
| 3 | 队列定义 | `src/lib/task/queues.ts` | 🔴 | 大 | BullMQ Queue → p-queue |
| 4 | Image Worker | `src/lib/workers/image.worker.ts` | 🟡 | 中 | BullMQ Worker → p-queue 处理函数 |
| 5 | Video Worker | `src/lib/workers/video.worker.ts` | 🟡 | 中 | 同上 |
| 6 | Voice Worker | `src/lib/workers/voice.worker.ts` | 🟡 | 小 | 同上 |
| 7 | Text Worker | `src/lib/workers/text.worker.ts` | 🟡 | 中 | 同上 |
| 8 | Worker 入口 | `src/lib/workers/index.ts` | 🔴 | 小 | 独立进程 → 模块初始化 |
| 9 | Worker 共享 | `src/lib/workers/shared.ts` | 🟡 | 中 | 移除 BullMQ 类型引用 |
| 10 | Task Publisher | `src/lib/task/publisher.ts` | 🟡 | 中 | redis.publish → EventBus emit |
| 11 | Run Publisher | `src/lib/run-runtime/publisher.ts` | 🟡 | 小 | 同上 |
| 12 | SSE Subscriber | `src/lib/sse/shared-subscriber.ts` | 🔴 | 中 | Redis subscribe → EventBus |

---

## P1 - 重要适配（功能不完整但可启动）

| # | 模块 | 文件 | 操作 | 改动量 | 说明 |
|---|------|------|------|--------|------|
| 13 | Task Reconcile | `src/lib/task/reconcile.ts` | 🟡 | 中 | 移除 BullMQ Job 查询 |
| 14 | Instrumentation | `src/instrumentation.ts` | 🟡 | 中 | 移除 BullMQ 重入队 |
| 15 | Task Service | `src/lib/task/service.ts` | 🟡 | 小 | verifyJobAlive 改查内进程 |
| 16 | Rate Limit | `src/lib/rate-limit.ts` | ❌/🔴 | 小 | 移除或改内存限流 |
| 17 | Storage Config | `src/lib/storage/factory.ts` | 🟢 | 小 | 默认 local provider |
| 18 | Local Storage | `src/lib/storage/providers/local.ts` | 🟢 | 小 | 支持绝对路径 |
| 19 | 文件下载 | `src/lib/novel-promotion/.../useVideoDownloadAll.ts` | 🟡 | 中 | Tauri dialog 适配 |
| 20 | 图片下载 | `src/hooks/*/usePanelImageDownload.ts` | 🟡 | 中 | 同上 |
| 21 | 更新检查 | `src/hooks/common/useGithubReleaseUpdate.ts` | 🟡 | 中 | 集成 Tauri Updater |
| 22 | 环境变量 | `.env.example` | 🟢 | 小 | 调整默认值 |

---

## P2 - 优化清理

| # | 模块 | 文件 | 操作 | 改动量 | 说明 |
|---|------|------|------|--------|------|
| 23 | Bull Board | 相关引用 | ❌ | 小 | 移除管理面板 |
| 24 | Worker Utils | `src/lib/workers/utils.ts` | 🟡 | 小 | 移除 BullMQ 类型 |
| 25 | Task Submitter | `src/lib/task/submitter.ts` | 🟡 | 小 | 可能引用 BullMQ |
| 26 | Handler 文件 | `src/lib/workers/handlers/` (37个) | 🟢 | 中 | 类型导入调整 |
| 27 | package.json | `package.json` | 🟢 | 小 | 移除 bullmq/ioredis, 加 p-queue |
| 28 | i18n Routing | `src/i18n/routing.ts` | 🟢 | 小 | localePrefix→as-needed(可选) |
| 29 | Navbar 外链 | `src/components/Navbar.tsx` | 🟢 | 小 | shell.open() 替代 |
| 30 | Dev CDN Script | `src/app/[locale]/layout.tsx` | 🟢 | 小 | 移除/本地化开发脚本 |

---

## ⭐ 新增文件（纯新增，零冲突）

| # | 文件/目录 | 用途 | 改动量 |
|---|----------|------|--------|
| N1 | `src-tauri/` 整个目录 | Tauri 项目 (Rust + 配置) | 大 |
| N2 | `src/custom/` 整个目录 | 自定义代码隔离层 | 大 |
| N3 | `src/custom/tauri/platform.ts` | 环境检测工具 | 小 |
| N4 | `src/custom/tauri/file-save.ts` | 文件保存桥接 | 中 |
| N5 | `src/custom/tauri/external-link.ts` | 外部链接桥接 | 小 |
| N6 | `src/custom/adapters/components/LayoutAdapter.tsx` | 布局适配器 | 中 |
| N7 | `src/custom/theme/custom-theme-layer.css` | 主题覆盖层 | 中 |
| N8 | `src/custom/config/next-config-custom.ts` | 配置扩展 | 小 |
| N9 | `src/lib/event-bus.ts` | EventEmitter 事件总线 (替代 Redis PubSub) | 中 |
| N10 | `src/lib/local-queue.ts` | p-queue 本地任务队列 (替代 BullMQ) | 大 |
| N11 | `.env.custom` + `.env.tauri` | 自定义环境变量 | 小 |
| N12 | `scripts/upstream-sync.sh` | 同步辅助脚本 | 小 |
| N13 | `scripts/build-sidecar.js` | Sidecar 打包脚本 | 中 |
| N14 | `.github/workflows/upstream-sync.yml` | 自动同步 CI | 小 |
| N15 | `.github/workflows/release.yml` | 发布 CI | 中 |
| N16 | `UPSTREAM_TOUCHPOINTS.md` | 上游接触点清单 | 小 |

---

## 统计汇总

| 类别 | 数量 | 说明 |
|------|------|------|
| 🔴 替换 | 5 | 核心逻辑重写 |
| 🟡 适配 | 15 | 部分代码调整 |
| 🟢 微调 | 10 | 配置或极少量改动 |
| ❌ 删除 | 2 | 移除不需要的模块 |
| ⭐ 新增 | 16 | 全新创建的文件/目录 |
| **总计** | **48** | 涉及模块总数 |

**可复用（零改动）模块**:
- 全部 API Routes (~142 个) — 无需修改
- Task Service DB 操作 — 无需修改
- Worker Handlers 业务逻辑 — 仅类型导入调整
- Storage Signed URL — 已有本地模式
- 认证系统 (NextAuth) — 仅配置调整
- 国际化 (next-intl) — 零改动
- 所有前端组件 — 大部分零改动
- 所有 AI Provider 调用 — 零改动
