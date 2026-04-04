# 架构设计文档

> 版本: v1.0 | 日期: 2026-04-04

## 一、代码隔离架构

### 1.1 三层分离模型

```
┌─────────────────────────────────────────┐
│        自定义表现层 (Custom UI)           │  ← src/custom/ 完全自主
├─────────────────────────────────────────┤
│        适配器/桥接层 (Adapter)            │  ← src/custom/adapters/
├─────────────────────────────────────────┤
│        上游核心层 (Upstream)              │  ← src/app/ src/lib/ 尽量不动
└─────────────────────────────────────────┘
```

### 1.2 Git 分支策略

```
upstream/main (上游仓库)
       │
       ▼  git fetch upstream
  upstream-sync ← 纯净镜像，绝不手动修改
       │
       ▼  merge --no-ff
      dev ← 开发集成分支
       │
       ▼  Release PR
      main ← 生产发布
       ▲
       │
  feature/* ← 从 dev 创建
  feature/tauri-desktop (长期)
  feature/ui-overhaul (长期)
```

### 1.3 自定义目录结构

```
src/
  app/                            ← 上游（最小化修改，仅添加 adapter 注入）
  components/                     ← 上游（不修改）
  lib/                            ← 上游（不修改）
  
  custom/                         ← ★ 自定义层根目录 ★
    adapters/                     ← 隔离缓冲带
      components/                 ← 组件 Wrapper (LayoutAdapter, NavbarAdapter)
      api/                        ← API 桥接逻辑
      lib/                        ← 上游 lib 函数适配
    components/                   ← 自定义 UI 组件
      layout/                     ← 布局组件
      navigation/                 ← 导航组件
      workspace/                  ← 工作区 UI
      ui/                         ← 基础 UI 组件
    hooks/                        ← 自定义 React hooks
    lib/                          ← 自定义业务逻辑
    theme/                        ← 主题系统
      tokens/                     ← 设计 Token 覆盖
      overrides/                  ← 组件样式覆盖
      custom-theme-layer.css      ← CSS 覆盖层入口
    tauri/                        ← Tauri 集成层
      commands/                   ← Tauri Command 调用
      bridge/                     ← Web <-> Native 桥接
      hooks/                      ← useTauriWindow, useTauriFs 等
      platform.ts                 ← 平台检测工具
    i18n/                         ← 自定义翻译扩展
    config/                       ← 自定义配置
      constants.ts
      next-config-custom.ts

src-tauri/                        ← Tauri Rust 代码（纯新增，零冲突）
  src/
    lib.rs                        ← 主入口
    sidecar.rs                    ← Sidecar 生命周期管理
    commands.rs                   ← 自定义 IPC 命令
  binaries/                       ← Sidecar 二进制
  capabilities/                   ← 权限配置
  icons/                          ← 应用图标
  Cargo.toml
  tauri.conf.json
```

### 1.4 上游接触点清单 (UPSTREAM_TOUCHPOINTS.md)

**对上游文件的修改严格控制在 6 个文件、每个不超过 5 行**：

| 文件 | 修改内容 | 改动行数 |
|------|---------|---------|
| `src/app/[locale]/layout.tsx` | 添加 `<CustomLayoutAdapter>` 包裹 children | 2 行 |
| `src/app/globals.css` | 添加 `@import 'custom-theme-layer.css'` | 1 行 |
| `next.config.ts` | 添加 `applyCustomConfig()` 调用 | 2 行 |
| `tsconfig.json` | 添加 `@custom/*` 路径别名 | 1 行 |
| `prisma/schema.prisma` | 自定义模型追加在 `=== CUSTOM ===` 后 | 追加 |
| `src/middleware.ts` | 导入自定义中间件逻辑 | 2 行 |

### 1.5 Adapter 模式示例

**组件 Wrapper**:
```typescript
// src/custom/adapters/components/LayoutAdapter.tsx
import { useTauriDetect } from '@custom/tauri/platform';

export function CustomLayoutAdapter({ children }) {
  const isTauri = useTauriDetect();
  return (
    <>
      {isTauri && <TauriWindowControls />}
      <CustomNavbar />
      <main className="custom-main-layout">{children}</main>
    </>
  );
}
```

**配置扩展**:
```typescript
// src/custom/config/next-config-custom.ts
export function applyCustomConfig(base: NextConfig): NextConfig {
  return {
    ...base,
    ...(process.env.TAURI_ENABLED === 'true' && { output: 'standalone' }),
  };
}
```

### 1.6 样式隔离

| 场景 | 方案 |
|------|------|
| 全局设计 Token 覆盖 | CSS 变量 + `@layer custom` |
| 自定义组件样式 | CSS Modules（零泄漏） |
| 上游组件微调 | `@layer custom` 中写覆盖选择器 |
| Tailwind 工具类扩展 | `@theme` 自定义变量 |
| Tauri 平台差异 | `[data-platform="tauri"]` 属性选择器 |

---

## 二、上游同步工作流

### 2.1 初始化

```bash
# 添加上游 remote
git remote add upstream https://github.com/UPSTREAM_ORG/UPSTREAM_REPO.git
git remote set-url --push upstream DISABLE  # 防止误 push

# 创建纯净镜像分支
git fetch upstream
git checkout -b upstream-sync upstream/main
git push origin upstream-sync
```

### 2.2 同步频率

| 场景 | 频率 |
|------|------|
| 常规同步 | 每周一次 |
| 上游重大版本 | 立即同步 |
| 自定义大改造前 | 先同步 |
| 自定义大改造中 | 暂停同步 |

### 2.3 同步操作 Checklist

```
□ 1. 确保 dev 分支无未提交变更
□ 2. git fetch upstream
□ 3. git log upstream/main --oneline -20  # 查看新 commits
□ 4. 更新镜像: git checkout upstream-sync && git reset --hard upstream/main
□ 5. git push origin upstream-sync --force-with-lease
□ 6. 合并: git checkout dev && git merge upstream-sync --no-ff
□ 7. 解决冲突（按 UPSTREAM_TOUCHPOINTS.md）
□ 8. npm install && npx prisma generate
□ 9. npm run typecheck && npm run build
□ 10. npm run test:guards
□ 11. git push origin dev
```

### 2.4 冲突解决规则

| 文件 | 规则 |
|------|------|
| package.json | 保留双方依赖，删 lock 重装 |
| package-lock.json | 删除后重新 npm install |
| prisma/schema.prisma | 保留上游 + 自定义追加在分隔线后 |
| layout.tsx | 保留上游结构，恢复 Adapter 包裹行 |
| globals.css | 保留上游，恢复末尾 @import 行 |
| next.config.ts | 保留上游，恢复 applyCustomConfig() |

### 2.5 GitHub Actions 自动同步

每周一凌晨自动执行:
1. Fetch upstream → 更新 upstream-sync 分支
2. 尝试自动合并到 dev
3. 无冲突 → 直接 push
4. 有冲突 → 创建 PR 提醒手动解决

### 2.6 AI Coding 辅助同步

Claude Code 在同步流程中可辅助:
- 自动解决简单合并冲突（按规则）
- 检测上游 breaking changes（导出变更、签名变更）
- 自动生成 Adapter/Wrapper 代码

---

## 三、环境变量分层

```
.env.example          ← 上游模板（不修改）
.env                  ← 运行时配置（gitignore）
.env.custom           ← 自定义扩展变量
.env.tauri            ← Tauri 专用变量
```

加载优先级: `.env.tauri` > `.env.custom` > `.env` > `.env.example`

---

## 四、Tauri 权限配置

```json
// src-tauri/capabilities/default.json
{
  "identifier": "main-capability",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "shell:allow-spawn",
    "fs:allow-read",
    "fs:allow-write",
    "dialog:allow-save",
    "dialog:allow-open",
    "updater:default"
  ]
}
```

CSP 配置需允许:
- `connect-src`: `http://localhost:*` + `ws://localhost:*`
- `img-src`: `blob:` + `data:` + `https:`
