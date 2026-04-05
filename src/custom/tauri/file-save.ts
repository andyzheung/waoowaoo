/**
 * File Save Bridge
 * 在 Tauri 环境中使用系统保存对话框，Web 模式下使用传统下载
 */

import { isTauriEnvironment } from './platform'

export interface SaveFileOptions {
  defaultName?: string
  defaultPath?: string
  filters?: Array<{ name: string; extensions: string[] }>
  content: Blob | string
}

export interface SaveFileResult {
  saved: boolean
  path?: string
}

export async function saveFile(options: SaveFileOptions): Promise<SaveFileResult> {
  if (!isTauriEnvironment()) {
    // Web 模式：使用传统下载
    const url = URL.createObjectURL(
      options.content instanceof Blob ? options.content : new Blob([options.content])
    )
    const a = document.createElement('a')
    a.href = url
    a.download = options.defaultName || 'download'
    a.click()
    URL.revokeObjectURL(url)
    return { saved: true }
  }

  // Tauri 模式：使用保存对话框
  const { save } = await import('@tauri-apps/plugin-dialog')
  const { writeFile } = await import('@tauri-apps/plugin-fs')

  const filePath = await save({
    defaultPath: options.defaultPath || options.defaultName,
    filters: options.filters,
  })

  if (!filePath) return { saved: false }

  if (options.content instanceof Blob) {
    const buffer = await options.content.arrayBuffer()
    await writeFile(filePath, new Uint8Array(buffer))
  } else {
    const encoder = new TextEncoder()
    await writeFile(filePath, encoder.encode(options.content))
  }

  return { saved: true, path: filePath }
}
