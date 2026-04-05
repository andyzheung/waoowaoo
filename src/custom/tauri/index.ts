/**
 * Tauri Integration Module
 * 统一导出所有 Tauri 相关功能
 */

// Platform detection
export { isTauriEnvironment, useTauriDetect, getPlatformConfig } from './platform'

// File operations
export { saveFile } from './file-save'
export type { SaveFileOptions, SaveFileResult } from './file-save'

// External links
export { openExternal } from './external-link'

// Auto updater
export { checkForUpdates, installUpdate } from './updater'
export type { UpdateInfo } from './updater'

// React Hooks
export { useTauriEnvironment, useAppVersion } from './hooks'
