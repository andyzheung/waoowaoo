# waoowaoo Tauri Desktop Migration - Reference Documents

> Generated: 2026-04-04 | Branch: dev

## Document Index

| File | Description |
|------|-------------|
| [tauri-migration-plan.md](tauri-migration-plan.md) | Complete migration plan (architecture, tech decisions, estimates) |
| [architecture-design.md](architecture-design.md) | Code isolation architecture + upstream sync workflow |
| [implementation-phases.md](implementation-phases.md) | 6-phase implementation roadmap with AI Coding estimates |
| [risk-assessment.md](risk-assessment.md) | 10 identified risks with mitigation strategies |
| [module-change-matrix.md](module-change-matrix.md) | All 48 modules that need changes (prioritized) |
| [ui-redesign-brief.md](ui-redesign-brief.md) | UI redesign direction and design system brief |

### UI High-Fidelity Prototypes (.superdesign/design_iterations/)

| File | Description |
|------|-------------|
| design-system.md | Color, typography, spacing, shadow, icon, animation specs |
| page-layouts.md | Detailed ASCII layouts for all pages |
| component-specs.md | Titlebar, sidebar, panels, buttons, cards specs |
| interaction-flows.md | User journeys, animations, state transitions |
| desktop-specific.md | Tray, shortcuts, window management, deep linking, auto-update |

## Key Numbers

- **Total AI Coding estimate**: 12-19 days (vs 36-95 days manual)
- **Modules to change**: 48 (5 replace + 15 adapt + 10 tweak + 2 delete + 16 new)
- **Upstream touch points**: 6 files, <5 lines each
- **Expected package size**: 60-100 MB (compressed)
- **Annual signing cost**: ~$350
