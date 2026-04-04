# Task Plan: Waoowaoo Web-to-Tauri Desktop Migration

## Goal
分析将 waoowaoo (Next.js 15 全栈 Web 应用) 迁移为 Tauri 跨平台桌面应用的最小工作量方案，输出完整技术方案到 ref-doc 目录。

## Expected Deliverables
- `ref-doc/tauri-migration-plan.md` — 完整迁移方案
- `ref-doc/architecture-design.md` — 架构设计
- `ref-doc/implementation-phases.md` — 分阶段实施计划
- `ref-doc/risk-assessment.md` — 风险评估与应对

## Acceptance Criteria
- 方案覆盖前端、后端、存储、构建、分发所有层面
- 明确标注"必须改动"vs"可复用"的模块
- 给出工作量评估和优先级排序
- 考虑 AI Coding 辅助的效率提升

## Phases

| # | Phase | Status | Notes |
|---|-------|--------|-------|
| 0 | 规划准备 | complete | 规划文件已创建 |
| 1 | 任务分析 + Skill发现 | in_progress | |
| 2 | Agent Teams 组建 | pending | |
| 3 | 并行研究执行 | pending | |
| 4 | 质量把关与汇总 | pending | |
| 5 | 结果交付 | pending | |

## Scope
- **Must-have**: Tauri 架构方案、前端适配策略、后端服务处理、构建分发方案
- **Add-later**: 具体代码实现、CI/CD pipeline、自动更新机制细节

## Errors Encountered
| Error | Attempt | Resolution |
|-------|---------|------------|
