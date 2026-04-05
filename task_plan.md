# Task Plan: Desktop UI 全页面原型对齐

## Goal
将所有页面的桌面端 UI 与原型 `.superdesign/design_iterations/prototype/screenshots/` 完全对齐。
每个页面在 Tauri 桌面模式下必须使用 AppShell（深色侧边栏 + TitleBar + StatusBar），且实现响应式设计。

## Prototype Pages
| # | 原型文件 | HTML 参考 | 当前实现 | 差距 |
|---|---------|----------|---------|------|
| 00 | 00-landing.png | 00-landing.html | DesktopLanding.tsx | 中等 - 布局基本对，细节待调 |
| 01 | 01-home.png | 01-home.html | DesktopWorkspace.tsx | 大 - 缺搜索栏、统计卡片样式、项目卡片样式 |
| 02 | 02-workspace.png | 02-workspace.html | 已完成(上轮) | 小 - 基本对齐 |
| 03 | 03-asset-hub.png | 03-asset-hub.html | asset-hub/page.tsx | 很大 - 完全不同的布局，需要桌面版网格卡片 + 右侧详情面板 |
| 04 | 04-settings.png | 04-settings.html | DesktopSettingsView.tsx | 大 - 左侧导航不够丰富，右侧内容布局不匹配 |

## Acceptance Criteria
- [ ] 每个页面视觉与原型截图一致
- [ ] 所有页面在 AppShell 内渲染（深色侧边栏 + TitleBar + StatusBar）
- [ ] 响应式设计：窗口缩小时布局合理适配
- [ ] 无 TypeScript 编译错误
- [ ] 无 Console Error（401 等）
- [ ] 侧边栏导航正确切换页面/视图

## Phases

| # | Phase | Status | Notes |
|---|-------|--------|-------|
| 1 | 任务分析 + 原型详细对比 | in_progress | 分析每个原型的 HTML 源码 |
| 2 | 团队组建 | pending | 按页面分配 agent |
| 3 | 并行执行 | pending | 4 个 agent 并行实现 |
| 4 | 质量验收 | pending | 截图对比 + TypeScript 检查 |
| 5 | 结果交付 | pending | 汇总报告 |

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
| 401 api-config load | 1 | 已修复 - getDesktopSession() 桌面模式绕过认证 |
| 设置页跳出 AppShell | 1 | 已修复 - Sidebar 不导航，AppShell 内渲染 |
| 素材库跳出 AppShell | 1 | 已修复 - asset-hub Tauri 模式用 AppShell 包裹 |
