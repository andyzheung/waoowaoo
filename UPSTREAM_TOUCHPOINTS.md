# 上游接触点清单

> 本文档记录所有对上游仓库文件的修改，确保同步时能够正确处理冲突。

## 修改规则

对上游文件的修改严格控制在 **6 个文件、每个不超过 5 行**。

## 接触点列表

| 文件 | 修改内容 | 改动行数 |
|------|---------|---------|
| `src/app/[locale]/layout.tsx` | 添加 `<CustomLayoutAdapter>` 包裹 children | 2 行 |
| `src/app/globals.css` | 添加 `@import 'custom-theme-layer.css'` | 1 行 |
| `next.config.ts` | 添加 `applyCustomConfig()` 调用 | 2 行 |
| `tsconfig.json` | 添加 `@custom/*` 路径别名 | 1 行 |
| `prisma/schema.prisma` | 自定义模型追加在 `=== CUSTOM ===` 后 | 追加 |
| `src/middleware.ts` | 导入自定义中间件逻辑（可选） | 2 行 |

## 冲突解决规则

| 文件 | 规则 |
|------|------|
| package.json | 保留双方依赖，删 lock 重装 |
| package-lock.json | 删除后重新 npm install |
| prisma/schema.prisma | 保留上游 + 自定义追加在分隔线后 |
| layout.tsx | 保留上游结构，恢复 Adapter 包裹行 |
| globals.css | 保留上游，恢复末尾 @import 行 |
| next.config.ts | 保留上游，恢复 applyCustomConfig() |

## 自定义目录结构

```
src/
  custom/                         ← ★ 自定义层根目录 ★
    adapters/                     ← 隔离缓冲带
      components/                 ← 组件 Wrapper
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
      hooks/                      ← useTauriWindow 等
      platform.ts                 ← 平台检测工具
    i18n/                         ← 自定义翻译扩展
    config/                       ← 自定义配置
      constants.ts
      next-config-custom.ts

src-tauri/                        ← Tauri Rust 代码（纯新增，零冲突）
```

## 同步频率

| 场景 | 频率 |
|------|------|
| 常规同步 | 每周一次 |
| 上游重大版本 | 立即同步 |
| 自定义大改造前 | 先同步 |
| 自定义大改造中 | 暂停同步 |

## 同步操作 Checklist

```
□ 1. 确保 dev 分支无未提交变更
□ 2. git fetch upstream
□ 3. git log upstream/main --oneline -20  # 查看新 commits
□ 4. 更新镜像: git checkout upstream-sync && git reset --hard upstream/main
□ 5. git push origin upstream-sync --force-with-lease
□ 6. 合并: git checkout dev && git merge upstream-sync --no-ff
□ 7. 解决冲突（按本文档规则）
□ 8. npm install && npx prisma generate
□ 9. npm run typecheck && npm run build
□ 10. npm run test:guards
□ 11. git push origin dev
```
