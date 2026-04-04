# waoowaoo Tauri 桌面化迁移方案

> 版本: v1.0 | 日期: 2026-04-04 | 分支: dev

## 一、项目概述

### 1.1 当前架构

waoowaoo 是一个 AI 视频/漫画生成工作室，当前为 Web 全栈应用：

| 层级 | 技术栈 |
|------|--------|
| 前端 | Next.js 15 (App Router) + React 19 + Tailwind CSS 4 + TanStack Query |
| 后端 | Next.js API Routes (~142 个) + BullMQ Workers (4 个) |
| 数据库 | MySQL 8.0 (Prisma ORM) |
| 缓存/队列 | Redis 7 (BullMQ + Pub/Sub + 限流) |
| 存储 | MinIO (S3-compatible) |
| 认证 | NextAuth.js (JWT + Credentials Provider) |
| 国际化 | next-intl (zh/en) |
| AI 服务 | OpenAI / Google / OpenRouter / FAL / Bailian / SiliconFlow |

### 1.2 迁移目标

将 Web 应用转化为 **Tauri 2.0 跨平台桌面应用**，支持 macOS / Windows / Linux。

### 1.3 核心决策

| 决策项 | 方案 | 理由 |
|--------|------|------|
| 桌面框架 | **Tauri 2.0** | 体积小（vs Electron ~10x）、安全、Rust 生态 |
| 前端加载 | **Node.js Sidecar** (方案B) | 保留完整 Next.js SSR/API，最小改动量 |
| 数据库 | **SQLite** (替代 MySQL) | 单用户桌面端，Prisma 原生支持 |
| 缓存 | **内存 (lru-cache + EventEmitter)** (替代 Redis) | 去除外部依赖 |
| 任务队列 | **p-queue** (替代 BullMQ) | 轻量内进程队列，单用户无需分布式 |
| 文件存储 | **本地文件系统** (替代 MinIO) | 已有 LocalStorageProvider |
| AI 服务 | **保持远端 API 调用** | AI 生成依赖云端 GPU/模型 |

---

## 二、整体架构

### 2.1 架构图

```
┌─────────────────────────────────────────────────┐
│                   Tauri 2.0 App                  │
│                                                   │
│  ┌───────────────┐         ┌──────────────────┐  │
│  │   Rust Core    │   IPC   │    WebView       │  │
│  │  - 窗口管理     │◄──────►│  (系统原生)       │  │
│  │  - 系统托盘     │         │  localhost:PORT   │  │
│  │  - 文件对话框   │         └────────┬─────────┘  │
│  │  - 自动更新     │                  │ HTTP        │
│  └───────┬───────┘                  │             │
│          │ spawn                     │             │
│  ┌───────▼───────────────────────────▼──────────┐ │
│  │        Node.js Sidecar (localhost:PORT)       │ │
│  │                                                │ │
│  │  ┌──────────────────────────────────────────┐ │ │
│  │  │     Next.js Server (standalone mode)      │ │ │
│  │  │  - SSR Pages + React Server Components    │ │ │
│  │  │  - 142 API Routes                        │ │ │
│  │  │  - Middleware (i18n routing)              │ │ │
│  │  │  - SSE (Server-Sent Events)              │ │ │
│  │  └──────────────────────────────────────────┘ │ │
│  │  ┌──────────────────────────────────────────┐ │ │
│  │  │     本地化服务层                           │ │ │
│  │  │  - SQLite (Prisma) → 数据持久化           │ │ │
│  │  │  - p-queue → 任务队列 (image/video/voice) │ │ │
│  │  │  - EventEmitter → Pub/Sub 事件总线        │ │ │
│  │  │  - Local FS → 文件存储                    │ │ │
│  │  └──────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────┘ │
│                          │                           │
│                          │ HTTPS (远端)              │
│                          ▼                           │
│                  ┌──────────────┐                    │
│                  │  AI API 服务  │                    │
│                  │ OpenAI/Google │                    │
│                  │ FAL/Bailian   │                    │
│                  └──────────────┘                    │
└─────────────────────────────────────────────────────┘
```

### 2.2 进程模型

| 进程 | 职责 | 语言 |
|------|------|------|
| Tauri 主进程 | 窗口管理、系统托盘、IPC、自动更新 | Rust |
| Node.js Sidecar | Next.js 服务端 + 任务队列 + 数据库操作 | Node.js/TypeScript |
| WebView | 用户界面渲染 | HTML/CSS/JS |

### 2.3 通信方式

- **WebView ↔ Sidecar**: HTTP (localhost:PORT)，与 Web 版完全一致
- **WebView ↔ Rust**: Tauri IPC (仅用于原生功能：文件对话框、系统通知等)
- **Rust ↔ Sidecar**: stdio (进程管理) + 环境变量 (配置注入)

---

## 三、各层迁移详解

### 3.1 前端适配 (改动量: 小)

**核心结论**: Sidecar 模式下，前端大部分无需修改。

| 功能 | 状态 | 说明 |
|------|------|------|
| SSR / RSC | ✅ 无需修改 | Sidecar 运行完整 Next.js |
| API Routes | ✅ 无需修改 | 通过 localhost HTTP 访问 |
| next/image | ✅ 无需修改 | 优化端点在 Sidecar 内 |
| next/link + 路由 | ✅ 无需修改 | SPA 路由在 WebView 正常 |
| Middleware | ✅ 无需修改 | Sidecar 内执行 |
| SSE | ✅ 无需修改 | localhost SSE 更稳定 |
| NextAuth | ⚠️ 配置调整 | NEXTAUTH_URL 设为 localhost |
| 文件下载 | ❌ 需适配 | WebView 下载行为不一致 |
| 外部链接 | ⚠️ 小改动 | 用 shell.open() 替代 window.open() |

**必须适配的 3 个点**:

1. **文件下载**: `<a>` 标签触发的下载在 WebView 中不可靠，需检测 Tauri 环境后改用 `dialog.save()` + IPC 写文件
2. **外部链接**: 使用 Tauri `shell.open()` 在系统浏览器打开
3. **自动更新**: 集成 Tauri updater 插件替代当前的 GitHub Release 检查

### 3.2 后端本地化 (改动量: 中)

#### MySQL → SQLite

- Prisma Schema 需移除 **~140 处** `@db.Text`、`@db.VarChar`、`@db.Decimal` 等 MySQL 注解
- 12 处 `Json` 字段底层存为 TEXT，**不支持 JSON path 查询**
- 桌面端是全新安装，无需数据迁移
- SQLite 文件存放在 Tauri `appDataDir`
- 开启 WAL 模式优化并发读

#### Redis → 内存替代

Redis 在项目中仅有 **3 种用途**（经代码审计确认）：

| 用途 | 涉及文件数 | 替代方案 |
|------|-----------|---------|
| BullMQ 队列后端 | 5 | p-queue（见下） |
| Pub/Sub 事件推送 | 3 | Node.js EventEmitter |
| IP 限流 | 1 | 直接移除（单用户无需限流） |

**关键发现**: Redis 未用于通用缓存或 Session 存储。

#### BullMQ → p-queue

| Worker | 当前并发 | 桌面端并发 | 主要工作 |
|--------|---------|-----------|---------|
| Image | 50 | 3 | AI 图片生成 (8 种任务) |
| Video | 4-50 | 2 | 视频合成 + 口型同步 |
| Voice | 20 | 2 | TTS 语音合成 |
| Text | 50 | 3 | LLM 文本处理 (~25 种任务) |

- `user-concurrency-gate.ts` 已是纯内存实现，**无需改动**
- `withTaskLifecycle` 需移除 BullMQ `UnrecoverableError`
- Worker Handlers (37 个文件) 大部分不依赖 BullMQ API，仅需调整类型导入
- Task 表 (SQLite) 继续作为权威状态源，**DB 操作无需改动**

#### MinIO → 本地文件系统

**好消息**: 项目已有完整的 `LocalStorageProvider` 实现，且 signed URL 逻辑已有本地模式特殊处理。

迁移工作: 设置 `STORAGE_TYPE=local`，将 `UPLOAD_DIR` 指向 Tauri appDataDir。

### 3.3 环境变量迁移

| 类别 | 变量 | 处理 |
|------|------|------|
| **保留** | NEXTAUTH_URL, NEXTAUTH_SECRET, API_ENCRYPTION_KEY | 配置为 localhost |
| **自动计算** | DATABASE_URL, UPLOAD_DIR | 基于 Tauri appDataDir |
| **硬编码** | STORAGE_TYPE=local, BILLING_MODE=OFF | 固定值 |
| **大幅降低** | QUEUE_CONCURRENCY_* | image=3, video=2, voice=2, text=3 |
| **删除** | REDIS_*, MINIO_*, BULL_BOARD_*, COS_* | 不再需要 |
| **首次生成** | NEXTAUTH_SECRET | 应用首次启动时自动生成 |

---

## 四、Tauri 项目结构

### 4.1 新增目录

```
src-tauri/
  ├── binaries/                   # Sidecar 二进制
  │   ├── node-server-aarch64-apple-darwin
  │   ├── node-server-x86_64-apple-darwin
  │   ├── node-server-x86_64-pc-windows-msvc.exe
  │   └── node-server-x86_64-unknown-linux-gnu
  ├── capabilities/
  │   └── default.json            # 权限配置
  ├── icons/                      # 应用图标
  ├── src/
  │   ├── lib.rs                  # 主入口
  │   ├── sidecar.rs              # Sidecar 生命周期管理
  │   └── commands.rs             # 自定义 IPC 命令
  ├── Cargo.toml
  ├── build.rs
  └── tauri.conf.json
```

### 4.2 关键 Rust 依赖

```toml
[dependencies]
tauri = { version = "2.0", features = ["tray-icon"] }
tauri-plugin-shell = "2.0"         # Sidecar 管理
tauri-plugin-fs = "2.0"            # 文件系统
tauri-plugin-dialog = "2.0"        # 对话框
tauri-plugin-updater = "2.0"       # 自动更新
tauri-plugin-single-instance = "2.0" # 单实例
tauri-plugin-deep-link = "2.0"     # 深度链接
portpicker = "0.1"                 # 动态端口
```

### 4.3 开发模式 vs 生产模式

| 模式 | 前端加载 | Sidecar | 构建命令 |
|------|---------|---------|---------|
| 开发 | WebView → localhost:3000 (Next.js dev) | 不需要，直接用 `npm run dev` | `tauri dev` |
| 生产 | WebView → localhost:PORT (standalone) | 打包的 Node.js + Next.js standalone | `tauri build` |

---

## 五、构建与分发

### 5.1 Sidecar 打包策略

**推荐: 直接打包 Node.js Runtime + Next.js Standalone**

| 方案 | 成熟度 | 兼容性 | 体积 | 推荐度 |
|------|--------|--------|------|--------|
| Node.js Runtime + Standalone | ⭐⭐⭐⭐⭐ | 100% | ~160MB | ✅ **推荐** |
| Bun compile | ⭐⭐⭐ | 中等 | ~60MB | ⚠️ 备选(风险高) |
| Node.js SEA | ⭐⭐ | 低 | ~80MB | ❌ 不适合 Next.js |
| pkg | ⭐ | - | - | ❌ 已废弃 |

**打包流程**:
1. `next build` (output: standalone)
2. 下载对应平台 Node.js 二进制
3. 将 Node.js + `.next/standalone/` + worker 代码 → sidecar
4. `tauri build` → 最终安装包

### 5.2 跨平台构建矩阵

| 平台 | 产物 | CI Runner | 预计构建时间 |
|------|------|-----------|-------------|
| macOS (Apple Silicon) | .dmg | macos-14 | ~12min |
| macOS (Intel) | .dmg | macos-13 | ~15min |
| Windows (x64) | .msi + .exe | windows-latest | ~10min |
| Linux (x64) | .deb + .AppImage | ubuntu-22.04 | ~8min |

### 5.3 代码签名成本

| 项目 | 年费 |
|------|------|
| Apple Developer Program | $99 |
| Windows OV 证书 | ~$250 |
| **合计** | **~$350/年** |

### 5.4 自动更新

- 使用 Tauri `plugin-updater` + GitHub Releases
- 签名验证（强制，不可禁用）
- 全量更新（~100MB 下载量）

### 5.5 分发渠道路线

| 阶段 | 渠道 |
|------|------|
| MVP | GitHub Releases |
| 公测 | + 自建下载页 |
| 正式 | + Homebrew Cask + Winget + Snap |

---

## 六、预估安装包体积

| 组件 | 体积 |
|------|------|
| Tauri Rust 壳 | ~3-5 MB |
| 前端静态资源 | ~5-15 MB |
| Node.js Runtime | ~40-84 MB |
| Next.js Standalone | ~50-70 MB |
| Worker 代码 | ~5 MB |
| **总计（压缩前）** | **~100-180 MB** |
| **总计（压缩后）** | **~60-100 MB** |

对比: Electron 空应用 ~85MB，含 Node.js 的 Electron 应用 ~200MB+。

---

## 七、风险评估

| 风险 | 级别 | 影响 | 缓解措施 |
|------|------|------|---------|
| Prisma SQLite 不支持 JSON path 查询 | 高 | 需检查并重写相关查询 | 审计所有 Json 字段查询 |
| Sidecar 冷启动慢 (Next.js + Prisma) | 中 | 用户等待 3-5s | Splash screen + 预热 |
| 端口冲突 (localhost:3000 被占) | 中 | 应用无法启动 | Rust 端动态分配端口 |
| Decimal 精度降级 | 低 | 计费精度 | BILLING_MODE=OFF 下无影响 |
| macOS Sidecar 签名问题 | 中 | 已知 Tauri issue | 测试验证，关注上游修复 |
| 僵尸进程 (force-quit 场景) | 中 | Node 进程残留 | killpg (Unix) / Job Objects (Win) |
| WebView 文件下载不一致 | 中 | 用户无法下载 | Tauri dialog.save() 适配 |

---

## 八、关键决策参考

### 为什么选 Tauri 而非 Electron？
- 安装包小 10x (60MB vs 200MB+)
- 内存占用小 5x (40MB vs 200MB+)
- 安全模型更强（细粒度权限 vs 全暴露）
- Rust 生态更现代

### 为什么选 Sidecar 而非静态导出？
- 项目有 142 个 API Routes，静态导出完全不可行
- SSR/RSC/Middleware/SSE 都需要服务端运行
- Sidecar 模式对现有代码改动最小

### 为什么选 Node.js Runtime 而非 Bun？
- Next.js 在 Bun 上的兼容性尚不成熟
- Prisma 原生二进制需要 Node.js 环境验证
- 体积差异（~160MB vs ~60MB）在桌面端可接受
- 未来可平滑切换到 Bun
