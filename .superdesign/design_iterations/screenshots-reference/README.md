# Current UI Screenshots Reference

Screenshots taken from running app at `http://localhost:13000` on 2026-04-04.

## Pages Captured

| # | Page | URL | Key UI Elements |
|---|------|-----|-----------------|
| 1 | Landing Page | `/` | Logo + version badge + "立即体验" CTA, light gray bg |
| 2 | Home (Quick Start) | `/zh/home` | "快速开始" input + ratio/style selector + recent projects grid |
| 3 | Workspace List | `/zh/workspace` | "新建项目" card + project cards (stats) + search |
| 4 | Asset Center | `/zh/workspace/asset-hub` | Folder sidebar + Tabs(所有资产/角色/场景/道具/音色) + create/download |
| 5 | Settings Center | `/zh/profile` | Left nav(API配置/扣费记录) + model config(文本/视频/图像) |
| 6 | Story Stage | `?stage=config` | Tab nav(故事/剧本/分镜/成片/AI剪辑) + text editor + ratio/style |
| 7 | Script Stage | `?stage=script` | Left: script breakdown(片段+场景+台词) + Right: assets(角色图+场景图) |
| 8 | Storyboard Stage | `?stage=storyboard` | Storyboard panel + horizontal shot cards(镜头类型标签) + style/prompt |
| 9 | Video Stage | `?stage=videos` | Video card grid(play btn+lip-sync+video prompt+model select+dialogue) |
| 10 | Sign In | `/zh/auth/signin` | Centered card(用户名+密码+登录) — HIDDEN in desktop version |
| 11 | Sign Up | `/zh/auth/signup` | Centered card(用户名+密码+确认密码+注册) — HIDDEN in desktop version |

## Current Design Style
- **Theme**: Light mode (浅灰 #f3f4f6 background)
- **Primary**: Blue #1d63e8
- **Glass morphism**: Frosted glass cards with blur
- **Navigation**: Top navbar with horizontal menu
- **Font**: GeistSans / GeistMono
- **Cards**: White bg with soft shadow, rounded corners

## New Design Direction (Desktop App)
- **Theme**: Dark OLED (#0A0A0F base)
- **Primary**: Indigo #6366F1
- **AI Accent**: Purple #A855F7
- **Navigation**: Left sidebar (56px collapsed / 240px expanded)
- **Titlebar**: Custom (40px, macOS traffic lights / Windows controls)
- **Status bar**: Bottom (28px)
- **Font**: Space Grotesk (headings) + Inter (body)
- **Login**: HIDDEN (PC app, auto-login or settings-based)
