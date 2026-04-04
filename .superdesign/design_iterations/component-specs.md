# waoowaoo Desktop - Component Specifications

## 1. App Shell

### 1.1 Custom Titlebar

```
+---------------------------------------------------------------+
| [Logo 20px]  waoowaoo   |  [drag region]  | [_] [口] [X]     |
+---------------------------------------------------------------+
```

- Height: 40px
- Background: `--w-bg-titlebar`
- macOS: 红黄绿交通灯在左侧，标题居中
- Windows: 标题左侧，窗口按钮右侧
- 拖拽区域：`-webkit-app-region: drag`
- 按钮区域：`-webkit-app-region: no-drag`

#### Window Controls (Windows)

| Button | Icon | Hover BG | Active |
|--------|------|----------|--------|
| Minimize | `minus` | `--w-bg-hover` | `--w-bg-active` |
| Maximize | `square` | `--w-bg-hover` | `--w-bg-active` |
| Close | `x` | `#E81123` | `#F1707A` |

Size: 46x40px each, icon 16px

#### Window Controls (macOS)

- 使用系统原生交通灯
- 位置：top 12px, left 12px
- Titlebar 内容需要左偏移 78px 避让

### 1.2 Sidebar Navigation

#### Collapsed State (56px width)

```
+------+
| [  ] |  <- Logo 24x24
|      |
| [H]  |  <- Home
| [W]  |  <- Workspace
| [A]  |  <- Asset Hub
|      |
|      |
| [S]  |  <- Settings
| [T]  |  <- Theme toggle
+------+
```

- 图标：24px, color `--w-text-secondary`
- Active: 背景 `--w-accent-primary-muted`, 图标 `--w-accent-primary`
- Hover: 背景 `--w-bg-hover`
- Tooltip: 悬停 300ms 后显示在右侧
- 展开触发：底部切换按钮或 hover 边缘

#### Expanded State (240px width)

```
+------------------------+
| [Logo] waoowaoo        |
|                        |
| [H]  Home              |
| [W]  Workspace         |
| [A]  Asset Hub         |
|                        |
| -- RECENT --           |
| [>]  Project Name 1    |
| [>]  Project Name 2    |
| [>]  Project Name 3    |
|                        |
| [S]  Settings          |
| [T]  Dark/Light        |
+------------------------+
```

- 展开动画：width transition 200ms ease-out
- 背景：`--w-bg-sidebar`
- 分割线：1px `--w-border-subtle`
- Active item: 左侧 3px accent border + `--w-accent-primary-muted` bg

### 1.3 Status Bar

```
+---------------------------------------------------------------+
| [AI] 3 tasks  |  [GPU] Idle  |  [Mem] 2.3GB  |  v0.5.0  [?] |
+---------------------------------------------------------------+
```

- Height: 28px
- Background: `--w-bg-titlebar`
- Font: 11px mono
- 左侧：运行状态指示
- 右侧：版本号、帮助快捷键

---

## 2. Buttons

### 2.1 Primary Button

```css
.w-btn-primary {
  background: var(--w-accent-primary);
  color: #FFFFFF;
  padding: 8px 16px;
  border-radius: var(--w-radius-sm);
  font-size: 13px;
  font-weight: 600;
  transition: all 150ms ease-out;
}
.w-btn-primary:hover {
  background: var(--w-accent-primary-hover);
}
.w-btn-primary:active {
  transform: scale(0.98);
}
.w-btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

### 2.2 Button Variants

| Variant | Background | Text | Border |
|---------|-----------|------|--------|
| Primary | `--w-accent-primary` | white | none |
| Secondary | transparent | `--w-text-secondary` | `--w-border-default` |
| Ghost | transparent | `--w-text-secondary` | none |
| Danger | `--w-accent-danger` | white | none |
| AI | gradient indigo-purple | white | none |

### 2.3 Button Sizes

| Size | Height | Padding H | Font | Icon |
|------|--------|-----------|------|------|
| sm | 28px | 10px | 12px | 14px |
| md | 36px | 16px | 13px | 16px |
| lg | 44px | 24px | 14px | 20px |

### 2.4 Icon Button

- 正方形：sm 28x28, md 36x36, lg 44x44
- 仅图标，无文字
- Hover: `--w-bg-hover` 圆角背景

---

## 3. Input Components

### 3.1 Text Input

```
+----------------------------------+
| [placeholder text]               |
+----------------------------------+
  Default state

+----------------------------------+   ring: 2px --w-accent-primary
| [user input text |]              |
+----------------------------------+
  Focus state
```

- Height: 36px (md)
- Background: `--w-bg-input`
- Border: 1px `--w-border-default`
- Focus: border `--w-accent-primary`, ring 2px glow
- Error: border `--w-accent-danger`
- Border-radius: `--w-radius-sm`

### 3.2 Textarea

- 同 Input 样式，但多行
- Min-height: 80px
- Resize: vertical
- 支持自动增高

### 3.3 Select / Dropdown

```
+----------------------------+
| Selected Value          [v] |
+----------------------------+
| Option 1                    |   <- hover: --w-bg-hover
| Option 2  [check]          |   <- selected: check icon
| Option 3                    |
+----------------------------+
```

- Trigger: 同 Input 样式，右侧 chevron-down
- Dropdown: `--w-bg-surface-overlay`, shadow-lg
- Option height: 36px
- Selected: `--w-accent-primary` check icon

---

## 4. Cards

### 4.1 Project Card

```
+-----------------------------------+
| [Thumbnail / Gradient BG]  180px  |
|                                   |
+-----------------------------------+
| Project Title                     |   14px semibold
| Description preview text...       |   12px secondary
+-----------------------------------+
| [Ep:3] [Img:12] [Vid:5]  3d ago |   11px tertiary
+-----------------------------------+
```

- Width: 自适应 grid (min 220px)
- Background: `--w-bg-surface`
- Border: 1px `--w-border-subtle`
- Border-radius: `--w-radius-lg`
- Hover: border-color transition, 轻微 shadow 提升
- Hover 显示操作按钮（编辑/删除）

### 4.2 Storyboard Panel Card

```
+-----------------------------------+
| [Image]                    [...]  |
| 100% width, aspect 16:9          |
| hover overlay: [Edit][Gen][Del]  |
+-----------------------------------+
| P.03  "Girl walks in forest..."  |
| [Luna] [Forest] [Sunset]         |
|                            [AI]  |
+-----------------------------------+
```

- Compact 布局，最大化图片展示
- 序号：monospace, `--w-text-tertiary`
- 标签：pill 形状，12px
- AI 图标：紫色渐变 sparkle

### 4.3 Asset Card

```
+-----------------------------------+
| [Character Image]                 |
| Aspect: 1:1 (character)          |
|         4:3 (location)           |
+-----------------------------------+
| Character Name            [menu] |
| Appearance 1 of 2               |
| [Voice] [3 renders]             |
+-----------------------------------+
```

---

## 5. Navigation Components

### 5.1 Stage Segmented Control

```
+------+--------+--------+------------+--------+--------+
| [v]  |        |        |            |        |        |
|Config| Script | Assets | Storyboard | Videos | Voice  |
| done |        | active |            |        |        |
+------+--------+--------+------------+--------+--------+
```

- Height: 40px
- Background: `--w-bg-surface`
- Active: `--w-accent-primary-muted` bg + `--w-accent-primary` text
- Completed: green checkmark icon
- Disabled: `--w-text-disabled`
- Separator: 1px `--w-border-subtle` vertical

### 5.2 Tabs

```
[Tab Active]  [Tab]  [Tab]
 ___________
```

- Active: `--w-text-primary`, 下方 2px `--w-accent-primary` 线
- Inactive: `--w-text-secondary`
- Hover: `--w-text-primary`

### 5.3 Episode List Item

```
+-------------------------------------+
| [|]  Episode 1               [...]  |
|      12 panels | 3 videos           |
|      [====------] 40%               |
+-------------------------------------+
```

- Left indicator: 3px, active: `--w-accent-primary`
- Active bg: `--w-accent-primary-muted`
- Progress bar: 2px height, inline

---

## 6. Modals & Dialogs

### 6.1 Standard Modal

```
+-----------------------------------------------+
| Modal Title                             [X]   |
+-----------------------------------------------+
|                                               |
|  [Content Area]                               |
|                                               |
+-----------------------------------------------+
| [Cancel]                        [Confirm]     |
+-----------------------------------------------+
```

- Overlay: `rgba(0,0,0,0.6)`, backdrop-blur 4px
- Card: `--w-bg-surface-raised`, shadow-xl
- Width: sm 400px, md 520px, lg 680px
- Border-radius: `--w-radius-lg`
- Enter: fade-in + scale(0.95 -> 1), 200ms
- Exit: fade-out, 150ms

### 6.2 Confirm Dialog

- 紧凑版 Modal，max-width 400px
- Icon 在标题左侧：warning/danger/info
- 双按钮：Cancel (secondary) + Action (primary/danger)

### 6.3 Command Palette

```
+-----------------------------------------------+
| > [Search commands...]                        |
+-----------------------------------------------+
| Recent                                        |
|   [icon] Create new project          Cmd+N    |
|   [icon] Open asset hub              Cmd+A    |
+-----------------------------------------------+
| Navigation                                    |
|   [icon] Go to Home                  Cmd+H    |
|   [icon] Go to Settings              Cmd+,    |
+-----------------------------------------------+
```

- 触发：Cmd+K / Ctrl+K
- Width: 520px, 居中偏上
- 模糊搜索，实时过滤
- Keyboard nav: up/down arrow, Enter

---

## 7. Feedback Components

### 7.1 Toast Notification

```
+-----------------------------------------------+
| [icon] Message text here          [X] [Undo]  |
+-----------------------------------------------+
```

- Position: 右下角，距底 60px（避开 status bar）
- 堆叠：最多 3 个，从下往上
- Auto-dismiss: 5s
- Variants: success(green), error(red), info(blue), warning(amber)

### 7.2 Progress Indicator

#### Inline Progress
```
[=====-----------] 35% Generating images...
```

#### Task Badge
```
+----------------------------+
| [spinner] Generating  3/12 |
+----------------------------+
```

- Spinner: 16px, `--w-accent-primary`
- 在 status bar 和 sidebar 中使用

### 7.3 Skeleton Loader

```
+-----------------------------------+
| [##########################]      |  <- animated pulse
| [################]                |
| [########]                        |
+-----------------------------------+
```

- Background: `--w-bg-muted`
- Animation: pulse (opacity 0.5 -> 1 -> 0.5), 1.5s
- 匹配实际内容布局形状

---

## 8. AI-Specific Components

### 8.1 AI Generation Button

```
+----------------------------+
| [sparkle] Generate with AI |
+----------------------------+
```

- Background: `--w-accent-ai-gradient`
- Icon: animated sparkle on hover
- Loading: 替换为 spinner + "Generating..."
- Disabled: gradient 变灰

### 8.2 AI Status Badge

```
[Generating...]    <- indigo, animated pulse border
[Processing]       <- amber, static
[Complete]         <- green, static
[Failed]           <- red, static
```

- Pill shape, 24px height
- 小圆点指示器 6px 在左侧

### 8.3 Model Selector

```
+-------------------------------------+
| [Provider Logo] Model Name       [v] |
| Capability: image | video | llm     |
+-------------------------------------+
```

- Dropdown 展示所有可用模型
- 按 capability 分组
- 显示模型图标/logo
