/**
 * Custom Layer Entry Point
 * 自定义层入口，导出所有自定义模块
 */

// Tauri Integration (re-exports from tauri/index.ts)
export {
  // Platform detection
  isTauriEnvironment,
  useTauriDetect,
  getPlatformConfig,
  // File operations
  saveFile,
  // External links
  openExternal,
  // Auto updater
  checkForUpdates,
  installUpdate,
  // React Hooks
  useTauriEnvironment,
  useAppVersion,
} from './tauri/index'

export type { SaveFileOptions, SaveFileResult, UpdateInfo } from './tauri/index'

// Event Bus (replaces Redis Pub/Sub)
export { eventBus } from './lib/event-bus'

// Local Queue (replaces BullMQ)
export { localTaskQueue } from './lib/local-queue'

// Layout Adapter
export { CustomLayoutAdapter } from './adapters/components/LayoutAdapter'

// Config utilities
export { applyCustomConfig } from './config/next-config-custom'
