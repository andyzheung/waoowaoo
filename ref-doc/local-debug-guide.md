# 本地调试指南

本文档涵盖两种运行模式的完整调试流程：Docker Web 版和 Tauri 桌面版。

---

## 一、Docker Web 版调试

### 1.1 前置依赖

| 工具 | 版本要求 | 用途 |
|------|----------|------|
| Node.js | >= 18.18.0 | 前端 + Worker 运行时 |
| npm | >= 9.0.0 | 包管理 |
| Docker & Docker Compose | 最新稳定版 | 运行 MySQL / Redis / MinIO |

### 1.2 启动基础设施

```bash
# 启动 MySQL + Redis + MinIO 三个容器（不启动 app 容器）
docker compose up -d mysql redis minio
```

各服务端口映射：

| 服务 | 容器端口 | 宿主机端口 | 管理界面 |
|------|----------|-----------|----------|
| MySQL 8.0 | 3306 | **13306** | - |
| Redis 7 | 6379 | **16379** | - |
| MinIO API | 9000 | **19000** | - |
| MinIO Console | 9001 | **19001** | http://localhost:19001 |

MinIO 默认账号：`minioadmin` / `minioadmin`，Bucket：`waoowaoo`

### 1.3 配置环境变量

```bash
cp .env.example .env
```

`.env` 关键配置项：

```env
# 数据库
DATABASE_URL=mysql://root:waoowaoo123@localhost:13306/waoowaoo

# 存储
STORAGE_TYPE=minio
MINIO_ENDPOINT=http://localhost:19000
MINIO_ACCESS_KEY=minioadmin
MINIO_SECRET_KEY=minioadmin
MINIO_BUCKET=waoowaoo

# Redis
REDIS_HOST=127.0.0.1
REDIS_PORT=16379

# Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<任意随机字符串>

# 内部通信
INTERNAL_APP_URL=http://127.0.0.1:3000

# Worker 并发
QUEUE_CONCURRENCY_IMAGE=50
QUEUE_CONCURRENCY_VIDEO=50
QUEUE_CONCURRENCY_VOICE=20
QUEUE_CONCURRENCY_TEXT=50

# Bull Board 管理面板
BULL_BOARD_PORT=3010

# 日志
LOG_LEVEL=ERROR
```

### 1.4 初始化数据库

```bash
# 安装依赖（同时触发 prisma generate）
npm install

# 执行数据库迁移
npx prisma migrate dev
```

### 1.5 启动开发服务器

```bash
npm run dev
```

此命令通过 `concurrently` 同时启动 4 个进程：

| 进程 | 命令 | 端口 | 说明 |
|------|------|------|------|
| Next.js | `dev:next` | **3000** | 前端 + API（Turbopack 热重载） |
| Workers | `dev:worker` | - | BullMQ Worker（text/image/video/voice） |
| Watchdog | `dev:watchdog` | - | 任务超时监控与回收 |
| Bull Board | `dev:board` | **3010** | 队列管理面板 |

也可以单独启动各进程：

```bash
npm run dev:next       # 只启动 Next.js
npm run dev:worker     # 只启动 Worker
npm run dev:board      # 只启动 Bull Board
```

### 1.6 访问地址

| 服务 | 地址 |
|------|------|
| 应用主界面 | http://localhost:3000 |
| Bull Board 队列管理 | http://localhost:3010 |
| MinIO Console | http://localhost:19001 |

### 1.7 常用调试命令

```bash
# 查看任务错误统计
npm run stats:errors

# 检查 API 合约
npm run check:api-handler

# 运行全量测试
npm run test:all

# 类型检查
npm run typecheck

# 完整预提交验证
npm run verify:commit
```

### 1.8 Docker 全容器模式（可选）

如果不想本地安装 Node.js，也可以用 Docker 全部运行：

```bash
docker compose up -d
```

这会额外启动 app 容器，端口映射：

| 服务 | 宿主机端口 |
|------|-----------|
| 应用 | **13000** |
| Bull Board | **13010** |

---

## 二、Tauri 桌面版调试

### 2.1 前置依赖

| 工具 | 版本要求 | 用途 |
|------|----------|------|
| Node.js | >= 18.18.0 | 前端运行时 |
| Rust | >= 1.77.2 | Tauri 编译 |
| Cargo | 随 Rust 安装 | Rust 包管理 |

macOS 额外依赖：

```bash
# Xcode Command Line Tools
xcode-select --install
```

### 2.2 配置环境变量

```bash
cp .env.tauri.example .env
```

`.env` 关键配置项：

```env
# 模式标识
APP_MODE=desktop
TAURI_ENABLED=true

# 存储（本地文件系统）
STORAGE_TYPE=local

# Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<任意随机字符串>

# Worker 并发（桌面模式低并发）
QUEUE_CONCURRENCY_IMAGE=3
QUEUE_CONCURRENCY_VIDEO=2
QUEUE_CONCURRENCY_VOICE=2
QUEUE_CONCURRENCY_TEXT=3

# 数据库（SQLite）
DATABASE_URL=file:${APP_DATA_DIR}/data/waoowaoo.db

# 上传目录
UPLOAD_DIR=${APP_DATA_DIR}/uploads

# 日志
LOG_LEVEL=info

# 计费（桌面版关闭）
BILLING_MODE=OFF
```

> **注意**：桌面模式不需要 MySQL、Redis、MinIO。所有数据存储在本地。

### 2.3 桌面版与 Web 版架构差异

| 特性 | Web 版 | 桌面版 |
|------|--------|--------|
| 数据库 | MySQL | SQLite |
| 任务队列 | BullMQ + Redis | p-queue（内存队列） |
| 事件总线 | Redis Pub/Sub | EventEmitter（内存） |
| 文件存储 | MinIO / S3 | 本地文件系统 |
| 并发度 | 高（50+） | 低（2-3） |
| Auth Secret | 手动配置 | 生产包自动生成 |
| 计费 | 可开启 | 始终关闭 |

### 2.4 开发模式启动

Tauri 开发模式分两步运行：

**步骤 1**：启动 Next.js Desktop 开发服务器

```bash
npm run dev:desktop
```

这相当于 `APP_MODE=desktop next dev --turbopack`。等待 Next.js 就绪后（http://localhost:3000），进入步骤 2。

**步骤 2**：启动 Tauri 开发窗口

```bash
# 新终端窗口
npm run tauri:dev
```

此命令会：
1. 编译 Rust 代码（首次较慢，约 2-5 分钟）
2. 打开 Tauri 窗口，WebView 指向 `http://localhost:3000`
3. Rust 侧代码修改后自动重编译
4. **开发模式下不启动 Sidecar**，直接使用 dev:desktop 的 Next.js

> **提示**：`tauri.conf.json` 中 `devUrl` 为 `http://localhost:3000`，`beforeDevCommand` 为 `npm run dev:desktop`。若手动分步启动，可注释掉 `beforeDevCommand` 避免重复启动。

### 2.5 调试 Tauri WebView

在 Tauri 窗口中右键可打开 DevTools（开发者工具），与 Chrome DevTools 体验一致：

- **Console**：查看前端日志
- **Network**：检查 API 请求
- **Elements**：审查 DOM
- **Application**：查看 SQLite 数据（通过 API）

### 2.6 调试 Rust 侧代码

Tauri Rust 代码位于 `src-tauri/src/`：

| 文件 | 职责 |
|------|------|
| `main.rs` | 应用入口，窗口创建 |
| `sidecar.rs` | Node Sidecar 生命周期管理 |
| `lib.rs` | Tauri 插件注册 |

Rust 日志通过 `tauri-plugin-log` 输出到终端。

### 2.7 生产构建

```bash
# 1. 构建 Next.js standalone
npm run build:desktop

# 2. 构建 Tauri（含 Sidecar 打包）
npm run tauri:build
```

`tauri:build` 会触发 `scripts/build-sidecar.js`：
1. 下载 Node.js v22.12.0（对应当前平台）
2. 将 `.next/standalone` + Node 运行时打包为 Sidecar 二进制
3. 输出到 `src-tauri/binaries/node-server-{target-triple}`
4. Cargo 编译并打包为 `.app`（macOS）/ `.exe`（Windows）/ `.AppImage`（Linux）

### 2.8 Sidecar 生产模式运行流程

生产环境下 Tauri 启动时：
1. `portpicker` 自动选择可用端口
2. 创建应用数据目录（`~/Library/Application Support/com.waoowaoo.desktop/`）
3. 若无 `NEXTAUTH_SECRET`，自动生成
4. 启动 `node-server` Sidecar
5. 轮询 `/api/health`（30 秒超时）
6. 健康检查通过后将 WebView URL 切换到 `http://localhost:{port}`

---

## 三、常见问题排查

### 3.1 Docker 版

| 问题 | 排查方向 |
|------|----------|
| 数据库连接失败 | 确认 `docker compose up -d mysql` 已运行，端口 13306 可达 |
| Redis 连接失败 | 确认 Redis 容器运行中，端口 16379 可达 |
| MinIO 上传失败 | 检查 MinIO Console (19001)，确认 Bucket 存在 |
| Worker 不处理任务 | 检查 Bull Board (3010)，确认 Worker 已连接 |
| 端口冲突 | 修改 docker-compose.yml 中的端口映射 |

```bash
# 查看容器状态
docker compose ps

# 查看容器日志
docker compose logs -f mysql
docker compose logs -f redis
docker compose logs -f minio
```

### 3.2 Tauri 版

| 问题 | 排查方向 |
|------|----------|
| Rust 编译失败 | 确认 Rust >= 1.77.2，运行 `rustup update` |
| Tauri 窗口空白 | 确认 `npm run dev:desktop` 正常运行在 3000 端口 |
| SQLite 错误 | 运行 `npx prisma db push` 重建数据库 |
| Sidecar 启动超时 | 检查 `build:desktop` 产物是否完整 |
| 文件存储失败 | 确认 `UPLOAD_DIR` 指定的目录有写入权限 |

```bash
# 检查 Rust 工具链
rustc --version
cargo --version

# 重新生成 Prisma Client
npx prisma generate

# 清理 Tauri 构建缓存
cd src-tauri && cargo clean
```

---

## 四、测试环境

### 4.1 测试用 Docker 服务

```bash
# 启动测试专用容器（MySQL 3307, Redis 6380）
docker compose -f docker-compose.test.yml up -d
```

### 4.2 运行测试

```bash
npm run test:all              # 全量测试
npx vitest run                # 单次运行
npx vitest run <path>         # 指定文件
npx vitest --watch            # 监听模式
```
