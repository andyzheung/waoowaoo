# waoowaoo Desktop Design System

## Overview

waoowaoo 桌面端设计系统，定位为专业级 AI 创作工具。
设计语言：现代、克制、专业，深色主题优先，减少视觉噪音。

---

## 1. Color System

### 1.1 Dark Theme (Primary)

| Token | Hex | Usage |
|-------|-----|-------|
| `--w-bg-base` | `#0A0A0F` | 应用最底层背景 |
| `--w-bg-surface` | `#12121A` | 卡片、面板背景 |
| `--w-bg-surface-raised` | `#1A1A25` | 浮层、弹窗背景 |
| `--w-bg-surface-overlay` | `#22222E` | 下拉菜单、tooltip |
| `--w-bg-sidebar` | `#0E0E16` | 侧边栏背景 |
| `--w-bg-titlebar` | `#08080D` | 标题栏背景 |
| `--w-bg-input` | `#16161F` | 输入框背景 |
| `--w-bg-hover` | `#1E1E2A` | 悬停高亮 |
| `--w-bg-active` | `#252533` | 选中/激活态 |
| `--w-bg-muted` | `#1A1A24` | 弱化背景 |

| Token | Hex | Usage |
|-------|-----|-------|
| `--w-text-primary` | `#F0F0F5` | 主文字 |
| `--w-text-secondary` | `#9494A8` | 次要文字 |
| `--w-text-tertiary` | `#5C5C72` | 辅助文字 |
| `--w-text-disabled` | `#3C3C4E` | 禁用文字 |

| Token | Hex | Usage |
|-------|-----|-------|
| `--w-border-subtle` | `#1E1E2A` | 细微分割线 |
| `--w-border-default` | `#2A2A38` | 默认边框 |
| `--w-border-strong` | `#3A3A4C` | 强调边框 |

### 1.2 Accent Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--w-accent-primary` | `#6366F1` | 主品牌色（Indigo） |
| `--w-accent-primary-hover` | `#818CF8` | 品牌色悬停 |
| `--w-accent-primary-muted` | `rgba(99,102,241,0.15)` | 品牌色弱化背景 |
| `--w-accent-success` | `#22C55E` | 成功/完成 |
| `--w-accent-warning` | `#F59E0B` | 警告 |
| `--w-accent-danger` | `#EF4444` | 错误/危险 |
| `--w-accent-info` | `#3B82F6` | 信息提示 |
| `--w-accent-ai` | `#A855F7` | AI 功能标识 |
| `--w-accent-ai-gradient` | `linear-gradient(135deg, #6366F1, #A855F7)` | AI 渐变 |

### 1.3 Light Theme

| Token | Light Hex | Usage |
|-------|-----------|-------|
| `--w-bg-base` | `#FAFAFA` | 底层背景 |
| `--w-bg-surface` | `#FFFFFF` | 卡片面板 |
| `--w-bg-surface-raised` | `#FFFFFF` | 浮层 |
| `--w-bg-sidebar` | `#F5F5F7` | 侧边栏 |
| `--w-bg-titlebar` | `#ECECF0` | 标题栏 |
| `--w-bg-input` | `#F0F0F4` | 输入框 |
| `--w-text-primary` | `#0F172A` | 主文字（slate-900） |
| `--w-text-secondary` | `#475569` | 次要文字（slate-600） |
| `--w-text-tertiary` | `#94A3B8` | 辅助文字（slate-400） |
| `--w-border-subtle` | `#E2E8F0` | 细微边框 |
| `--w-border-default` | `#CBD5E1` | 默认边框 |

### 1.4 Semantic Status Colors

| Status | Dark BG | Dark FG | Usage |
|--------|---------|---------|-------|
| Generating | `rgba(99,102,241,0.12)` | `#818CF8` | AI 正在生成 |
| Processing | `rgba(245,158,11,0.12)` | `#FBBF24` | 队列中/处理中 |
| Complete | `rgba(34,197,94,0.12)` | `#4ADE80` | 已完成 |
| Error | `rgba(239,68,68,0.12)` | `#F87171` | 出错 |

---

## 2. Typography

### 2.1 Font Stack

```css
--w-font-sans: 'Inter', 'Geist Sans', -apple-system,
  BlinkMacSystemFont, 'Segoe UI', sans-serif;
--w-font-mono: 'Geist Mono', 'JetBrains Mono',
  'SF Mono', 'Fira Code', monospace;
--w-font-display: 'Plus Jakarta Sans', 'Inter', sans-serif;
```

选用理由：
- **Inter** 作为系统 UI 字体：卓越的可读性、多语言支持
- **Plus Jakarta Sans** 作为展示字体：更具个性的标题
- **Geist Mono** 代码/数据字体：与 Next.js 生态一致
- 中文 fallback：系统默认 PingFang SC / Microsoft YaHei

### 2.2 Type Scale

| Level | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| Display | 32px | 700 | 1.2 | 页面标题 |
| H1 | 24px | 700 | 1.3 | 区块标题 |
| H2 | 20px | 600 | 1.35 | 面板标题 |
| H3 | 16px | 600 | 1.4 | 卡片标题 |
| Body | 14px | 400 | 1.6 | 正文 |
| Body-sm | 13px | 400 | 1.5 | 次要正文 |
| Caption | 12px | 500 | 1.4 | 标签、辅助 |
| Micro | 11px | 500 | 1.3 | 状态栏、元数据 |

---

## 3. Spacing System

基于 4px 基础网格：

| Token | Value | Usage |
|-------|-------|-------|
| `--w-space-1` | 4px | 最小间距 |
| `--w-space-2` | 8px | 紧凑间距 |
| `--w-space-3` | 12px | 元素内间距 |
| `--w-space-4` | 16px | 标准间距 |
| `--w-space-5` | 20px | 区块间距 |
| `--w-space-6` | 24px | 面板内间距 |
| `--w-space-8` | 32px | 大区块间距 |
| `--w-space-10` | 40px | 页面级间距 |

### 3.1 Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--w-radius-xs` | 4px | 小按钮、标签 |
| `--w-radius-sm` | 6px | 输入框、按钮 |
| `--w-radius-md` | 8px | 卡片 |
| `--w-radius-lg` | 12px | 面板、弹窗 |
| `--w-radius-xl` | 16px | 大卡片 |

---

## 4. Shadows

```css
/* Dark theme: 极度克制的阴影 */
--w-shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
--w-shadow-md: 0 4px 12px rgba(0,0,0,0.4);
--w-shadow-lg: 0 8px 24px rgba(0,0,0,0.5);
--w-shadow-xl: 0 16px 48px rgba(0,0,0,0.6);

/* Light theme: 柔和阴影 */
--w-shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
--w-shadow-md: 0 4px 12px rgba(0,0,0,0.08);
--w-shadow-lg: 0 8px 24px rgba(0,0,0,0.12);
```

---

## 5. Icon System

- **图标库**: Lucide Icons（与现有 AppIcon 系统兼容）
- **尺寸规范**:
  - 16px: 内联文本、状态栏
  - 20px: 按钮内、列表项
  - 24px: 导航图标、面板标题
  - 32px: 空状态、大入口
- **颜色**: 使用 `currentColor`，继承文字颜色
- 禁止使用 emoji 作为 UI 图标

---

## 6. Motion & Animation

| Type | Duration | Easing | Usage |
|------|----------|--------|-------|
| Micro | 150ms | ease-out | 按钮状态、颜色变化 |
| Standard | 200ms | ease-out | 面板展开/折叠 |
| Emphasis | 300ms | cubic-bezier(0.4,0,0.2,1) | 弹窗出现、大面板 |
| Content | 400ms | cubic-bezier(0.4,0,0.2,1) | 页面过渡 |

```css
/* 必须尊重用户运动偏好 */
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

---

## 7. Z-Index Scale

| Token | Value | Usage |
|-------|-------|-------|
| `--w-z-base` | 0 | 普通内容 |
| `--w-z-dropdown` | 10 | 下拉菜单 |
| `--w-z-sticky` | 20 | 粘性面板 |
| `--w-z-overlay` | 30 | 遮罩层 |
| `--w-z-modal` | 40 | 弹窗 |
| `--w-z-toast` | 50 | 通知 |
| `--w-z-titlebar` | 60 | 标题栏（最高） |
