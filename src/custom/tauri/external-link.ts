/**
 * External Link Bridge
 * 在 Tauri 环境中使用系统浏览器打开链接，Web 模式下使用 window.open
 */

import { isTauriEnvironment } from './platform'

export async function openExternal(url: string): Promise<void> {
  if (!isTauriEnvironment()) {
    window.open(url, '_blank', 'noopener,noreferrer')
    return
  }

  const { open } = await import('@tauri-apps/plugin-shell')
  await open(url)
}
