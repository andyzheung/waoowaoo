# 风险评估与应对方案

> 版本: v1.0 | 日期: 2026-04-04

## 一、技术风险矩阵

| # | 风险 | 概率 | 影响 | 等级 | 所属阶段 |
|---|------|------|------|------|---------|
| R1 | Prisma SQLite JSON path 查询不兼容 | 高 | 高 | 🔴 严重 | Phase 1 |
| R2 | Sidecar 冷启动慢 (3-5s) | 高 | 中 | 🟡 中等 | Phase 2 |
| R3 | WebView 文件下载行为不一致 | 高 | 中 | 🟡 中等 | Phase 3 |
| R4 | macOS Sidecar 签名问题 (Tauri #11992) | 中 | 高 | 🟡 中等 | Phase 5 |
| R5 | 端口冲突 (localhost:3000) | 中 | 高 | 🟡 中等 | Phase 2 |
| R6 | Worker 进程模型变化导致内存问题 | 中 | 中 | 🟡 中等 | Phase 1 |
| R7 | Decimal 精度从定点降为浮点 | 低 | 中 | 🟢 低 | Phase 1 |
| R8 | 上游大规模重构导致 Adapter 失效 | 低 | 高 | 🟡 中等 | 持续 |
| R9 | 僵尸进程 (force-quit 场景) | 中 | 中 | 🟡 中等 | Phase 2 |
| R10 | 全量更新包过大 (~100MB) | 中 | 低 | 🟢 低 | Phase 5 |

---

## 二、详细风险分析与应对

### R1: Prisma SQLite JSON Path 查询不兼容 🔴

**描述**: 项目有 12 处 `Json` 字段 (Task.payload/result/billingInfo, GraphRun.input/output 等)，SQLite 不支持 Prisma 的 JSON path 过滤查询。

**影响**: 如果代码中存在 `where: { payload: { path: ['key'], equals: 'value' } }` 类型查询，迁移后会运行时报错。

**应对方案**:
1. **Phase 1.3**: 用 AI 搜索审计所有 Json 字段的查询用法
2. 如发现 path 查询，重写为应用层过滤:
   ```typescript
   // 重写前 (不兼容 SQLite)
   const tasks = await prisma.task.findMany({
     where: { payload: { path: ['type'], equals: 'image' } }
   });
   // 重写后
   const tasks = await prisma.task.findMany();
   const filtered = tasks.filter(t => JSON.parse(t.payload)?.type === 'image');
   ```
3. 或添加索引字段做查询 (schema 新增 `taskType` 字段)

**预估额外工时**: 0.5-2h (取决于 path 查询数量)

---

### R2: Sidecar 冷启动慢 🟡

**描述**: Next.js standalone + Prisma 初始化需要 3-5 秒，用户打开应用后需要等待。

**应对方案**:
1. **Splash Screen**: Tauri 启动时显示品牌 Logo + Loading 动画
2. **Rust 端轮询**: 每 200ms 检查 Sidecar HTTP 端口是否就绪
3. **就绪后切换**: 端口响应后才加载 WebView URL
4. **后续优化**: 考虑 Prisma 懒加载、Next.js 增量预热

**实现位置**: `src-tauri/src/sidecar.rs`

---

### R3: WebView 文件下载不一致 🟡

**描述**: `URL.createObjectURL` + `<a>` 点击下载在 WKWebView (macOS) 中不支持自动触发文件保存。

**应对方案**:
1. 创建 `src/custom/tauri/file-save.ts` 统一桥接层
2. 检测 Tauri 环境时，将 Blob 通过 IPC 传给 Rust 侧
3. 使用 `dialog.save()` 选择保存路径，Rust 写入文件
4. Web 端保持原有 `<a>` 下载逻辑 (fallback)

**涉及组件**:
- `useVideoDownloadAll.ts`
- `usePanelImageDownload.ts`
- 其他下载相关 hooks (~5 个文件)

---

### R4: macOS Sidecar 签名问题 🟡

**描述**: Tauri 已知 issue #11992 报告 externalBin 签名可能出现问题。

**应对方案**:
1. 早期在 Phase 2 就进行 macOS 签名测试
2. 如 Tauri 自动签名不工作，手动用 `codesign` 签名 Sidecar 二进制
3. 关注 Tauri 上游修复进度
4. 备选: 使用 `resources` 而非 `externalBin` 打包，运行时解压

---

### R5: 端口冲突 🟡

**描述**: 用户机器上 localhost:3000 可能被其他应用占用。

**应对方案**:
1. Rust 侧使用 `portpicker` crate 动态分配可用端口
2. 将端口通过环境变量传给 Sidecar (`PORT=XXXX`)
3. WebView 加载动态端口 URL
4. 前端通过 `window.__TAURI_PORT__` 获取实际端口

---

### R6: Worker 进程模型变化 🟡

**描述**: 当前 4 个 Worker 是独立进程，迁移后变为 Next.js 进程内运行，可能导致内存占用增大或异常不隔离。

**应对方案**:
1. 降低并发数 (总计约 10 个并发，vs 当前 170)
2. 监控内存使用，设置上限告警
3. 任务处理函数添加 try-catch 保护，避免一个任务崩溃影响整体
4. 如内存问题严重，考虑 Worker 作为独立 Sidecar 进程

---

### R7: Decimal 精度降级 🟢

**描述**: MySQL DECIMAL(18,6) → SQLite REAL (浮点数)，计费精度可能受影响。

**应对方案**:
- 桌面端 `BILLING_MODE=OFF`，计费模块不生效
- 如未来启用计费，改用整数存储（单位为"分"或"微元"）
- 风险等级: 低

---

### R8: 上游大规模重构 🟡

**描述**: 上游项目可能进行目录重组、大版本升级 (如 Next.js 16)，导致 Adapter 层 import 路径失效。

**应对方案**:
1. 每次上游同步前先在 upstream-sync 分支查看 `--stat` 变更
2. CI 中添加 TypeScript 严格检查，自动发现 import 断裂
3. 使用 AI Coding 批量修复 import 路径
4. 定期将稳定的 adapter 逻辑贡献回上游 (减少自定义层)

---

### R9: 僵尸进程 🟡

**描述**: 用户 force-quit 应用时，Node.js Sidecar 可能变为僵尸进程。

**应对方案**:
1. Unix: 使用 `killpg` 杀死进程组
2. Windows: 使用 Job Objects 绑定子进程生命周期
3. 应用启动时检测并清理残留进程
4. 定期健康检查 (Sidecar 心跳)

---

### R10: 全量更新包过大 🟢

**描述**: Tauri Updater 不支持增量更新，每次更新需下载 ~100MB。

**应对方案**:
1. 短期: 接受全量更新，提供下载进度条
2. 中期: 将 Tauri 壳和 Node sidecar 更新分离
3. 长期: 考虑 bsdiff 二进制差异补丁

---

## 三、技术验证优先级

在正式开发前，建议先做以下 POC 验证：

| 优先级 | 验证项 | 方法 | 预计时间 |
|--------|--------|------|---------|
| P0 | Prisma SQLite 基本 CRUD | 创建测试 schema，验证 SQLite | 1h |
| P0 | Tauri + Next.js dev 联调 | `tauri dev` 加载 localhost:3000 | 1h |
| P0 | Sidecar 启动和通信 | 简单 Node HTTP server 作为 sidecar | 1h |
| P1 | Next.js standalone + Sidecar | standalone 产物通过 sidecar 运行 | 2h |
| P1 | macOS 代码签名 | 签名 + 公证一个最小 Tauri app | 2h |
| P2 | p-queue 替代 BullMQ | 单个 worker 的 POC | 1h |

**建议**: 在 Phase 0 结束后花 1 天做 P0 级别的 POC 验证，确认关键技术路径可行。

---

## 四、回滚策略

| 阶段 | 回滚方式 | 数据影响 |
|------|---------|---------|
| Phase 1 | 切回 MySQL 分支 | 无（桌面端无历史数据） |
| Phase 2 | 删除 src-tauri/ | 无 |
| Phase 3 | 移除前端适配代码 | 无 |
| Phase 4 | 撤销 Adapter 注入 | 无 |
| Phase 5 | 停止发布桌面版 | 无 |
| Phase 6 | 切回原 UI | 无（Adapter 层切换） |

**关键保障**: 每个 Phase 完成后打一个 git tag，确保可以随时回退。
