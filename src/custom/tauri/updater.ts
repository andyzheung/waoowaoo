/**
 * Auto Updater Integration
 * 在 Tauri 环境中提供自动更新功能
 */

import { isTauriEnvironment } from './platform'

export interface UpdateInfo {
  available: boolean
  version?: string
  notes?: string
}

export async function checkForUpdates(): Promise<UpdateInfo> {
  if (!isTauriEnvironment()) {
    return { available: false }
  }

  const { check } = await import('@tauri-apps/plugin-updater')
  const update = await check()

  if (!update) {
    return { available: false }
  }

  return {
    available: true,
    version: update.version,
    notes: update.body || undefined,
  }
}

export async function installUpdate(
  onProgress?: (progress: number) => void
): Promise<void> {
  if (!isTauriEnvironment()) return

  const { check } = await import('@tauri-apps/plugin-updater')
  const update = await check()

  if (!update) return

  let downloaded = 0
  let contentLength = 0

  await update.downloadAndInstall((event) => {
    // Tauri 2.0 event types
    if (event.event === 'Started') {
      const data = event.data as { contentLength?: number }
      contentLength = data.contentLength || 0
    } else if (event.event === 'Progress') {
      const data = event.data as { chunkLength: number }
      downloaded += data.chunkLength
      if (contentLength > 0 && onProgress) {
        onProgress((downloaded / contentLength) * 100)
      }
    }
  })
}
