# waoowaoo Desktop - Interaction Flows

## 1. Core User Journeys

### 1.1 New User First Run

```
App Launch
  |
  v
[Custom Titlebar + Loading Screen]
  |-> Logo animation (scale in, 400ms)
  |
  v
[Auth: Sign In / Sign Up]
  |-> Tab switch between sign in and sign up
  |-> Form validation inline
  |-> Submit: button loading state
  |
  v (authenticated)
[Home Page]
  |-> Quick start input focused
  |-> Tooltip: "Try typing a story idea"
  |
  v (first project)
[Workspace - Config Stage]
  |-> Model setup prompt if not configured
  |-> Guide: "Configure your AI models first"
```

### 1.2 Quick Create Flow (Home)

```
[Home Page]
  |
  |-> User types story in input area
  |   (breathing glow intensifies as user types)
  |
  |-> Select ratio: 9:16 / 16:9 / 1:1
  |-> Select art style: Realistic / Comic / Anime
  |
  |-> Click "Create" or Cmd+Enter
  |   |-> Button: "Create" -> [spinner] "Creating..."
  |   |-> API: create project + first episode
  |
  v
[Workspace - Script Stage]
  |-> Auto-populated with user's story
  |-> Episode 1 selected
```

### 1.3 AI Write Assist Flow

```
[Home Page]
  |
  |-> Click "AI Write" button
  |
  v
[AI Write Modal]
  |-> Overlay with backdrop blur
  |-> Animation: slide up + fade in, 200ms
  |
  |-> User types prompt/keywords
  |-> Click "Generate"
  |   |-> Streaming text animation
  |   |-> Generated text appears line by line
  |
  |-> Click "Use This"
  |   |-> Modal closes (fade out, 150ms)
  |   |-> Text flows into home input (typewriter effect)
  |
  v
[Home Page - input populated]
```

### 1.4 Workspace Stage Navigation

```
[Workspace: Config]
  |-> Fill project settings
  |-> Click "Next" or click "Script" tab
  |
  v (animated slide left)
[Workspace: Script]
  |-> Edit story text
  |-> Click "Next" or "Assets" tab
  |
  v (animated slide left)
[Workspace: Assets]
  |-> AI analyzes script -> extracts characters/scenes
  |-> User reviews and edits extracted assets
  |-> Generate character/scene images
  |   |-> Card shows loading skeleton
  |   |-> Image fades in when ready
  |-> Click "Next" or "Storyboard" tab
  |
  v (animated slide left)
[Workspace: Storyboard]
  |-> AI generates panel breakdown
  |-> Grid of storyboard panels
  |-> Each panel: generate image
  |   |-> Panel card: image area shows shimmer loader
  |   |-> Generated image slides in from bottom
  |-> Click "Next" or "Videos" tab
  |
  v (animated slide left)
[Workspace: Videos]
  |-> Select panels to convert to video
  |-> Batch generate or individual
  |-> Video preview with playback controls
  |
  v (animated slide left)
[Workspace: Voice]
  |-> Configure voice for each character
  |-> Preview and generate audio
```

### 1.5 Asset Management Flow

```
[Sidebar: Asset Hub]
  |
  v
[Asset Hub Page]
  |
  |-> Select folder (left panel)
  |   |-> Folder highlights, assets filter
  |
  |-> Tab: Characters / Scenes / Props / Voice
  |   |-> Tab switch: content crossfade, 200ms
  |
  |-> Click "+ New Character"
  |
  v
[Character Creation Modal]
  |-> Enter name, description
  |-> Select art style
  |-> Click "Create & Generate"
  |   |-> Modal closes
  |   |-> New card appears (fade in)
  |   |-> Card shows generation loading
  |   |-> Image appears when ready
  |
  v
[Asset Hub - character created]
  |
  |-> Click character card
  |   |-> Image preview expands (scale transition)
  |
  |-> Click [Edit] on character
  |   |-> Edit modal opens
  |   |-> Modify description
  |   |-> Regenerate image
  |
  |-> Drag character to folder
  |   |-> Drop zone highlight animation
```

---

## 2. Micro-Interactions

### 2.1 Button Press

```
Rest     -> Hover      -> Press       -> Release
(idle)      (brighten)    (scale 0.98)   (bounce back)
            150ms         50ms            100ms ease-out
```

### 2.2 Card Hover

```
Rest           -> Hover (200ms)
border: subtle    border: accent/40
shadow: none      shadow: sm
                  overlay controls fade in
                  title: color -> accent
```

### 2.3 Sidebar Toggle

```
Collapsed (56px) -> Expanded (240px)
  width:  200ms ease-out
  icons:  remain in place
  labels: fade in at 160ms (stagger 30ms each)
  recent: slide in from left at 200ms
```

### 2.4 Panel Resize (Draggable)

```
User grabs resize handle
  |-> Handle highlights (accent color)
  |-> Cursor: col-resize
  |-> Panel width follows mouse
  |-> Content reflows in real-time
  |-> Release: snap to nearest 10px
  |-> Min/max constraints: 180-400px
```

### 2.5 Storyboard Card Generation

```
[Empty Card]
  |-> Click "Generate"
  |-> Image area: shimmer gradient animation
  |   (linear-gradient sweeping left to right, 1.5s loop)
  |-> AI status badge: [Generating...] pulse
  |
  v (generation complete)
  |-> Shimmer stops
  |-> Image: opacity 0 -> 1, scale 1.02 -> 1, 300ms
  |-> Badge: [Complete] green, then fade out 2s
```

### 2.6 Theme Switch

```
Click theme toggle
  |-> All CSS variables transition simultaneously
  |-> Duration: 300ms
  |-> Background colors cross-fade
  |-> No page reload
  |-> Sidebar icon toggles: moon <-> sun
```

---

## 3. Page Transitions

### 3.1 Route Navigation

```
[Current Page]
  |-> Content area: opacity 1 -> 0, 100ms
  |-> New page content loads
  |-> Content area: opacity 0 -> 1, 200ms
  |-> Sidebar active item transitions
```

- 侧边栏和标题栏保持不变
- 仅 content area 过渡

### 3.2 Stage Switch (Within Workspace)

```
[Stage A]                    [Stage B]
  content slides left  <--  content slides in from right
  duration: 250ms
  easing: cubic-bezier(0.4, 0, 0.2, 1)
```

- 方向感知：向后切换时从左滑入
- Properties panel 内容 crossfade

### 3.3 Modal Enter/Exit

```
Enter:
  Overlay: opacity 0 -> 0.6, 200ms
  Card: scale(0.95) opacity(0) -> scale(1) opacity(1), 200ms
  Backdrop-blur: 0 -> 4px, 200ms

Exit:
  Card: opacity 1 -> 0, 150ms
  Overlay: opacity 0.6 -> 0, 200ms (delay 50ms)
```

---

## 4. Error & Edge Case Handling

### 4.1 Network Error

```
API call fails
  |-> Toast: "Connection lost. Retrying..." (amber)
  |-> Auto-retry 3 times with exponential backoff
  |-> If still failed: Toast: "Please check connection" (red)
  |-> Affected UI element shows error state
  |   (red border, retry button)
```

### 4.2 AI Generation Failure

```
Task fails
  |-> Card: loading state -> error state
  |-> Red border on card
  |-> [Retry] button appears
  |-> Toast: "Generation failed: {reason}"
  |-> Status bar: error count increments
```

### 4.3 Unsaved Changes

```
User navigates away from edited content
  |-> Confirm dialog: "Unsaved changes"
  |-> [Discard] [Save & Leave]
  |-> Cmd+S available at all times
```

### 4.4 Empty States

每个列表/网格区域都有专属空状态：

```
+-------------------------------+
|                               |
|    [Illustration SVG]         |
|                               |
|    No projects yet            |
|    Create your first story    |
|                               |
|    [+ Create Project]         |
|                               |
+-------------------------------+
```

- 插图：线条风格 SVG，使用 `--w-text-tertiary`
- 标题：16px semibold
- 描述：14px secondary
- CTA 按钮：primary

---

## 5. Keyboard & Accessibility

### 5.1 Focus Management

```
Tab order within page:
  Sidebar nav items
    -> Content area (top to bottom, left to right)
      -> Action buttons
        -> Modals (trap focus within)

Focus ring: 2px offset, --w-accent-primary, border-radius inherit
```

### 5.2 Keyboard Shortcuts (Common Actions)

| Action | Windows | macOS |
|--------|---------|-------|
| Quick Create | Ctrl+N | Cmd+N |
| Command Palette | Ctrl+K | Cmd+K |
| Save | Ctrl+S | Cmd+S |
| Search | Ctrl+F | Cmd+F |
| Settings | Ctrl+, | Cmd+, |
| Toggle Sidebar | Ctrl+B | Cmd+B |
| Close Modal | Esc | Esc |
| Next Stage | Ctrl+] | Cmd+] |
| Previous Stage | Ctrl+[ | Cmd+[ |

### 5.3 Screen Reader Considerations

- 所有图标有 `aria-label`
- 动态状态变化使用 `aria-live="polite"`
- 模态框使用 `role="dialog"` + `aria-modal="true"`
- 进度条使用 `role="progressbar"` + `aria-valuenow`
