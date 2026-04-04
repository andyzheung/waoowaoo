# waoowaoo Tauri 桌面化实施方案

> 版本: v1.0 | 日期: 2026-04-04 | 分支: dev
> 基于 ref-doc/tauri-migration-plan.md 的细化方案

## 核心目标

1. **UI 高保真**: 按照 `.superdesign/design_iterations/prototype` 实现
2. **兼容运行**: `npm run dev` / `npm run build` / `npm run start` 保持不变

---

## 一、UI 实现方案 (代价最小)

### 1.1 策略：直接复用 Prototype CSS

Prototype 目录已有完整的 HTML + CSS 实现，我们直接复用其 CSS 变量和样式：

```
.superdesign/design_iterations/prototype/
├── shared-styles.css          # 全局设计系统 (Dark OLED Theme)
├── 01-home.html               # 首页
├── 02-workspace.html          # 工作台 (核心)
├── 03-asset-hub.html          # 素材库
├── 04-settings.html           # 设置
└── workspace-parts/
    ├── variables.css          # 组件变量
    ├── layout.css             # 布局
    ├── timeline.css           # 时间轴
    ├── stages.css             # 舞台面板
    └── compose-panel.css      # 合成面板
```

### 1.2 实施步骤

**步骤 1: 复制设计系统到 src**

```bash
mkdir -p src/styles/desktop
cp .superdesign/design_iterations/prototype/shared-styles.css src/styles/desktop/
cp .superdesign/design_iterations/prototype/workspace-parts/*.css src/styles/desktop/
```

**步骤 2: 在 Next.js 中引入**

```typescript
// src/app/layout.tsx
import '@/styles/desktop/shared-styles.css'
import '@/styles/desktop/variables.css'
import '@/styles/desktop/layout.css'
// ... 其他样式
```

**步骤 3: 创建页面组件 (复用 HTML 结构)**

由于 Prototype 是纯 HTML，我们需要将其转换为 React 组件。核心页面：

| 页面 | 复用方式 |
|------|---------|
| 首页 | 参考 01-home.html 的结构和 CSS 类 |
| 工作台 | 参考 02-workspace.html 的 stage-tabs, timeline, props-panel |
| 素材库 | 参考 03-asset-hub.html 的网格布局 |
| 设置 | 参考 04-settings.html 的表单样式 |

### 1.3 最小改动点

- **颜色变量**: 直接使用 CSS Variables (`var(--accent-primary)` 等)
- **布局**: 使用现有 CSS 类 (`.app-shell`, `.sidebar`, `.main-area`)
- **组件**: 可以渐进式迁移，先保留现有 UI，逐步替换

---

## 二、兼容性保证

### 2.1 双模式架构

```
                    ┌─────────────────┐
                    │   环境变量      │
                    │  APP_MODE=web  │
                    └────────┬────────┘
                             │
         ┌───────────────────┼───────────────────┐
         ▼                   ▼                   ▼
   ┌───────────┐       ┌───────────┐       ┌───────────┐
   │  Web 模式  │       │ 桌面模式   │       │  (未来)   │
   │ (默认)     │       │ (Tauri)   │       │           │
   ├───────────┤       ├───────────┤       ├───────────┤
   │ MySQL     │       │ SQLite    │       │           │
   │ Redis     │       │ p-queue   │       │           │
   │ MinIO     │       │ 本地FS    │       │           │
   └───────────┘       └───────────┘       └───────────┘
```

### 2.2 兼容性实现

**现有命令保持不变:**

```bash
# 开发模式 (Web)
npm run dev                    # 正常运行 MySQL+Redis+MinIO 依赖

# 生产构建 (Web)  
npm run build                  # 正常运行
npm run start                  # 正常运行

# 桌面模式 (新增)
npm run dev:desktop            # Tauri 开发
npm run build:desktop          # Tauri 构建
```

**代码改动最小化:**

通过环境变量 `APP_MODE` 切换，数据层自动适配：

```typescript
// src/lib/database/client.ts
export function createPrismaClient() {
  if (process.env.APP_MODE === 'desktop') {
    // 桌面模式: SQLite
    return new PrismaClient({
      datasourceUrl: 'file:./data/waoowaoo.db'
    })
  }
  // Web 模式: MySQL (默认)
  return new PrismaClient()
}
```

### 2.3 文件修改清单

| 类型 | 文件 | 改动 |
|------|------|------|
| 新增 | `src-tauri/` | Tauri 项目 |
| 新增 | `src/styles/desktop/` | 复用的设计系统 |
| 修改 | `package.json` | 添加 `dev:desktop`, `build:desktop` |
| 修改 | `src/lib/database/client.ts` | 支持 SQLite |
| 修改 | `src/lib/storage/factory.ts` | 支持本地存储 |
| 修改 | `src/lib/queue/factory.ts` | 支持 p-queue |

---

## 三、实施阶段

### 阶段一: 基础设施 (1-2天)

1. 初始化 Tauri 项目 (`npm create tauri-app`)
2. 配置 Cargo.toml 依赖
3. 配置 tauri.conf.json (窗口、权限)

### 阶段二: Sidecar 准备 (2天)

1. 配置 Next.js standalone 输出
2. 编写 Sidecar 启动脚本
3. 测试 Sidecar 独立运行

### 阶段三: 数据层本地化 (2-3天)

1. 创建 SQLite schema (基于现有 schema 移除 MySQL 注解)
2. 适配存储工厂 (本地文件系统)
3. 适配队列工厂 (p-queue)

### 阶段四: UI 迁移 (3-4天)

1. 复制设计系统 CSS
2. 创建桌面端页面组件
3. 复用 Prototype 的交互逻辑

### 阶段五: 桌面特性 (1-2天)

1. 系统托盘
2. 文件对话框
3. 自动更新

---

## 四、运行验证

| 模式 | 命令 | 依赖 |
|------|------|------|
| Web 开发 | `npm run dev` | Docker (MySQL/Redis/MinIO) |
| Web 生产 | `npm run build && npm run start` | Docker |
| 桌面开发 | `npm run dev:desktop` | 无 (SQLite/本地FS) |
| 桌面生产 | `npm run build:desktop` | 无 |

---

## 五、相关文档

详细技术细节见:
- [tauri-migration-plan.md](../tauri-migration-plan.md) - 完整技术方案
- [architecture-design.md](../architecture-design.md) - 架构设计
- [implementation-phases.md](../implementation-phases.md) - 分阶段计划