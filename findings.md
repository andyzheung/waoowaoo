# Findings: Desktop UI 原型对齐

## 架构发现

### AppShell 架构
- `src/components/workspace/AppShell.tsx` - 主布局容器
- 包含: TitleBar + Sidebar + main content + PropsPanel + StatusBar
- activeStage 状态控制当前视图（settings 在 AppShell 内渲染）
- 深色主题 data-theme="dark"

### 页面路由模式
- Tauri 模式: 页面在 AppShell 内渲染
- Web 模式: 使用 Navbar + glass-page 独立布局
- 切换通过 `useTauriDetect()` hook

### CSS 架构
- 原型使用 `shared-styles.css` + `workspace-parts/variables.css` + `workspace-parts/layout.css`
- 实际项目使用 CSS Modules + Tailwind CSS v4
- 深色主题变量: `--bg-base`, `--text-primary`, `--accent-primary` 等

## 原型分析

### 00-landing (欢迎页)
- hero 区域: badge + 标题 + 描述 + 输入框(故事描述)
- 最近项目: 3个项目卡片 + 新建按钮
- 工作台概览: 4个统计卡片(项目数、图片、视频、存储)
- 已有 DesktopLanding.tsx 基本实现

### 01-home (工作台/项目列表)
- 顶部搜索栏 + 创建按钮
- 4个统计卡片(总项目数、已生成图片、已生成视频、总费用)
- 项目卡片网格: 渐变缩略图 + 标题 + 元信息 + 进度标签
- 分类筛选: 全部/AI短剧/漫画/广告/MV

### 03-asset-hub (素材库)
- **关键差异**: 原型是全屏网格卡片布局，不是列表
- 顶部: 分类 tabs
- 右上角: 新建资产按钮
- 主区域: 大缩略图网格卡片(4列)
- 右侧: 详情面板(选中资产后显示属性)

### 04-settings (设置页)
- 左侧导航: 设置标题 + 分组导航(API配置等)
- 右侧: API 配置表格布局(分左右两列展示不同供应商)
