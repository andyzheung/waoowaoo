# 分阶段实施计划

> 版本: v1.0 | 日期: 2026-04-04
> 评估方式: AI Coding (Claude Code) 辅助开发

## 总览

| 阶段 | 名称 | AI Coding 预估 | 依赖 |
|------|------|----------------|------|
| Phase 0 | 项目基础设施 | 0.5 天 | 无 |
| Phase 1 | 后端本地化 | 2-3 天 | Phase 0 |
| Phase 2 | Tauri 壳搭建 | 1-2 天 | Phase 0 |
| Phase 3 | 前端适配 | 1-2 天 | Phase 1 + 2 |
| Phase 4 | 代码隔离重构 | 1-2 天 | Phase 3 |
| Phase 5 | 构建与分发 | 2-3 天 | Phase 4 |
| Phase 6 | UI 全新改版 | 5-7 天 | Phase 4 |
| **总计** | | **~12-19 天** (AI Coding) | |

> **AI Coding 效率说明**: 以上时间估算基于 Claude Code 辅助开发。传统手动开发预计需要 3-5x 时间（约 36-95 天）。AI Coding 的主要加速点在于：批量文件修改、代码生成、类型适配、测试编写。

---

## Phase 0: 项目基础设施 (0.5 天)

### 目标
搭建开发环境和分支结构。

### 任务清单

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 0.1 | 安装 Rust 工具链 + Tauri CLI | 15min | 手动 |
| 0.2 | 添加 upstream remote + 创建 upstream-sync 分支 | 10min | 命令生成 |
| 0.3 | 创建 `src/custom/` 目录结构 | 15min | 自动创建 |
| 0.4 | 配置 tsconfig.json 路径别名 (@custom/*) | 5min | 自动 |
| 0.5 | 创建 UPSTREAM_TOUCHPOINTS.md | 10min | 自动生成 |
| 0.6 | 创建 .env.custom + .env.tauri 模板 | 10min | 自动生成 |

### 验收标准
- [x] `rustc --version` 和 `cargo tauri --version` 正常
- [x] `git remote -v` 显示 upstream
- [x] `src/custom/` 目录结构完整
- [x] `@custom/*` 路径别名可用

---

## Phase 1: 后端本地化 (2-3 天)

### 目标
将 MySQL/Redis/MinIO/BullMQ 替换为本地化方案，应用可在纯 Node.js 环境运行。

### 1A: Prisma SQLite 迁移 (1 天)

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 1.1 | Schema provider 改为 sqlite | 5min | 自动 |
| 1.2 | 批量移除 ~140 处 @db.* 注解 | 30min | **AI 批量替换** |
| 1.3 | 审计 12 处 Json 字段的查询用法 | 1h | **AI 代码搜索** |
| 1.4 | 重写不兼容的 JSON path 查询 | 1-2h | AI 辅助 |
| 1.5 | 删除旧迁移、生成 SQLite 初始迁移 | 15min | 命令 |
| 1.6 | 验证 prisma generate + 基本 CRUD | 30min | 手动 |

### 1B: Redis 替换 (0.5 天)

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 1.7 | 创建 EventBus 模块替代 Redis Pub/Sub | 1h | **AI 生成** |
| 1.8 | 改造 `task/publisher.ts` → EventBus emit | 30min | AI 辅助 |
| 1.9 | 改造 `run-runtime/publisher.ts` → EventBus | 15min | AI 辅助 |
| 1.10 | 改造 `sse/shared-subscriber.ts` → EventBus on | 1h | AI 辅助 |
| 1.11 | 移除或简化 `rate-limit.ts` | 15min | AI 辅助 |

### 1C: BullMQ → p-queue (1 天)

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 1.12 | 安装 p-queue，创建 LocalTaskQueue 模块 | 1h | **AI 生成** |
| 1.13 | 改造 `task/queues.ts` | 1h | AI 辅助 |
| 1.14 | 改造 4 个 Worker 文件 | 2h | **AI 批量改造** |
| 1.15 | 适配 `workers/shared.ts` 移除 BullMQ 类型 | 30min | AI 辅助 |
| 1.16 | 适配 `workers/index.ts` 为模块初始化 | 15min | AI 辅助 |
| 1.17 | 适配 37 个 handler 文件的类型导入 | 1h | **AI 批量修复** |
| 1.18 | 适配 `task/reconcile.ts` + `instrumentation.ts` | 1h | AI 辅助 |

### 1D: 存储 + 配置 (0.5 天)

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 1.19 | 配置 STORAGE_TYPE=local | 5min | 配置 |
| 1.20 | 调整 local provider 支持绝对路径 | 15min | AI 辅助 |
| 1.21 | 清理环境变量，创建桌面端配置 | 30min | AI 辅助 |
| 1.22 | 移除 Bull Board 相关代码和依赖 | 15min | AI 辅助 |
| 1.23 | 清理 package.json (移除 bullmq/ioredis) | 10min | AI 辅助 |

### Phase 1 验收标准
- [ ] `npm run build` 通过（无 Redis/MySQL 依赖）
- [ ] `npm run typecheck` 零错误
- [ ] 可用 SQLite 启动 Next.js dev server
- [ ] 创建项目 → 提交任务 → 任务执行完整流程跑通

---

## Phase 2: Tauri 壳搭建 (1-2 天)

### 目标
搭建 Tauri 2.0 项目框架，实现 WebView 加载 Next.js。

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 2.1 | `npx tauri init` 初始化 src-tauri/ | 15min | 命令 |
| 2.2 | 编写 tauri.conf.json 配置 | 30min | **AI 生成** |
| 2.3 | 安装 Tauri 前端 + Rust 插件 | 15min | 命令 |
| 2.4 | 编写 lib.rs 主入口（插件注册） | 30min | **AI 生成** |
| 2.5 | 编写 sidecar.rs（Sidecar 生命周期管理） | 2h | AI 辅助 |
| 2.6 | 配置 capabilities/default.json | 30min | **AI 生成** |
| 2.7 | `tauri dev` 联调验证 | 1h | 手动 |
| 2.8 | 实现 Splash Screen（等待 Sidecar 就绪） | 1h | AI 辅助 |

### Phase 2 验收标准
- [ ] `tauri dev` 启动后 WebView 正常显示 Next.js 页面
- [ ] Sidecar 进程正常启动和关闭
- [ ] 关闭窗口时 Sidecar 进程被正确清理

---

## Phase 3: 前端适配 (1-2 天)

### 目标
适配桌面端特有的 UI 交互。

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 3.1 | 创建 `custom/tauri/platform.ts` 环境检测 | 15min | **AI 生成** |
| 3.2 | 创建 `custom/tauri/file-save.ts` 文件保存桥接 | 1h | **AI 生成** |
| 3.3 | 适配文件下载组件 (useVideoDownloadAll 等) | 2h | AI 辅助 |
| 3.4 | 创建 `custom/tauri/external-link.ts` | 15min | **AI 生成** |
| 3.5 | 适配外部链接打开方式 | 30min | AI 辅助 |
| 3.6 | 集成 Tauri Updater 替代 GitHub Release 检查 | 1h | AI 辅助 |
| 3.7 | NEXTAUTH_URL 配置适配 | 15min | 配置 |
| 3.8 | 首次启动自动生成 NEXTAUTH_SECRET | 30min | AI 辅助 |
| 3.9 | 端到端功能测试 | 2h | 手动 |

### Phase 3 验收标准
- [ ] 文件下载弹出系统保存对话框
- [ ] 外部链接在系统浏览器打开
- [ ] 认证登录/注册正常
- [ ] SSE 任务状态推送正常
- [ ] 自动更新检查功能正常

---

## Phase 4: 代码隔离重构 (1-2 天)

### 目标
将所有自定义改动迁移到隔离架构。

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 4.1 | 创建 CustomLayoutAdapter | 1h | **AI 生成** |
| 4.2 | 最小化 layout.tsx 修改（仅 Adapter 包裹） | 30min | AI 辅助 |
| 4.3 | 创建 custom-theme-layer.css | 30min | **AI 生成** |
| 4.4 | globals.css 添加 @import | 5min | 手动 |
| 4.5 | 创建 next-config-custom.ts | 30min | **AI 生成** |
| 4.6 | 将已有自定义代码迁移到 src/custom/ | 2h | **AI 批量迁移** |
| 4.7 | 创建 GitHub Actions upstream-sync.yml | 30min | **AI 生成** |
| 4.8 | 创建 scripts/upstream-sync.sh | 15min | **AI 生成** |
| 4.9 | 验证上游同步流程 | 1h | 手动 |

### Phase 4 验收标准
- [ ] 上游文件修改量不超过 6 个文件
- [ ] `src/custom/` 目录包含所有自定义逻辑
- [ ] `scripts/upstream-sync.sh` 可正常执行
- [ ] 模拟上游合并无冲突

---

## Phase 5: 构建与分发 (2-3 天)

### 目标
实现跨平台构建和分发流水线。

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 5.1 | next.config.ts 添加 `output: 'standalone'` | 5min | 配置 |
| 5.2 | 编写 sidecar 打包脚本 (下载 Node.js + standalone) | 2h | **AI 生成** |
| 5.3 | 本地 `tauri build` 验证 (macOS) | 2h | 手动 |
| 5.4 | 编写 GitHub Actions release.yml | 2h | **AI 生成** |
| 5.5 | macOS 代码签名 + 公证配置 | 2h | 手动 + AI |
| 5.6 | Windows 构建验证 | 2h | CI |
| 5.7 | Linux 构建验证 | 1h | CI |
| 5.8 | 配置 Tauri Updater + 签名 | 1h | AI 辅助 |
| 5.9 | 发布 v0.5.0-alpha.1 测试版 | 1h | CI |

### Phase 5 验收标准
- [ ] macOS .dmg 安装后应用正常运行
- [ ] Windows .msi 安装后应用正常运行
- [ ] Linux .AppImage 运行正常
- [ ] 自动更新流程跑通
- [ ] GitHub Release 自动发布

---

## Phase 6: UI 全新改版 (5-7 天)

### 目标
在不影响任何后端接口的前提下，完成界面全新设计和实现。

| # | 任务 | 预估 | AI 辅助 |
|---|------|------|---------|
| 6.1 | 设计系统定义（色彩、字体、间距、组件规范） | 1 天 | AI 生成 |
| 6.2 | 自定义标题栏 + 窗口控制 | 0.5 天 | **AI 生成** |
| 6.3 | 全局导航栏改版 | 0.5 天 | AI 辅助 |
| 6.4 | 工作台页面改版（核心） | 2 天 | AI 辅助 |
| 6.5 | 首页/项目管理改版 | 0.5 天 | AI 辅助 |
| 6.6 | 素材库改版 | 0.5 天 | AI 辅助 |
| 6.7 | 设置页面改版 | 0.5 天 | AI 辅助 |
| 6.8 | 系统托盘交互实现 | 0.5 天 | AI 辅助 |

### UI 改版原则
- 所有新 UI 代码放在 `src/custom/components/`
- 通过 Adapter 模式替换上游组件
- 不修改任何 API Route 或 lib 函数
- 深色主题为主（创作工具标配），可选浅色
- 桌面优先设计，参考 Figma/Linear 设计质感

### Phase 6 验收标准
- [ ] 所有页面 UI 焕然一新
- [ ] 所有功能完整可用（API 层零改动）
- [ ] 深色/浅色主题切换正常
- [ ] 自定义标题栏 + 系统托盘正常

---

## 实施路线图

```
Week 1: Phase 0 + Phase 1 (基础设施 + 后端本地化)
  ├─ Day 1: Phase 0 + Phase 1A (SQLite 迁移)
  ├─ Day 2: Phase 1B + 1C (Redis + BullMQ 替换)
  └─ Day 3: Phase 1D + 验证

Week 2: Phase 2 + Phase 3 + Phase 4 (Tauri + 前端 + 隔离)
  ├─ Day 4-5: Phase 2 (Tauri 壳)
  ├─ Day 6: Phase 3 (前端适配)
  └─ Day 7: Phase 4 (代码隔离)

Week 3: Phase 5 (构建与分发)
  ├─ Day 8-9: Sidecar 打包 + 本地构建
  └─ Day 10: CI/CD + 签名 + 发布

Week 3-4: Phase 6 (UI 改版，可与 Phase 5 并行)
  ├─ Day 8: 设计系统
  ├─ Day 9-12: 各页面实现
  └─ Day 13: 联调 + 修复
```

### 并行化策略

以下任务可以并行：
- Phase 1 (后端本地化) 和 Phase 2 (Tauri 壳) 可部分并行
- Phase 5 (构建分发) 和 Phase 6 (UI 改版) 可完全并行
- Phase 6 内各页面改版可通过 Agent Teams 并行

### AI Coding 加速关键点

| 加速场景 | 方式 | 节省时间 |
|---------|------|---------|
| Prisma 注解批量移除 (~140处) | AI 正则替换 | 3h → 30min |
| Worker 文件批量改造 (37 个 handler) | AI 批量类型修复 | 8h → 1h |
| Tauri 配置文件生成 | AI 生成模板 | 4h → 30min |
| GitHub Actions workflow | AI 生成 | 4h → 30min |
| Adapter/Wrapper 代码生成 | AI 生成 | 6h → 1h |
| 组件 UI 实现 | AI 辅助开发 | 2x 加速 |
