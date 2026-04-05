import fs from 'node:fs/promises'
import path from 'node:path'
import type { DeleteObjectsResult, SignedUrlParams, StorageProvider, UploadObjectParams, UploadObjectResult } from '@/lib/storage/types'
import { normalizeKey, toFetchableUrl } from '@/lib/storage/utils'

const UPLOAD_DIR = process.env.UPLOAD_DIR || './data/uploads'

/**
 * Check if a path is absolute (cross-platform)
 */
function isAbsolutePath(p: string): boolean {
  // Unix absolute path starts with /
  // Windows absolute path starts with drive letter (e.g., C:\)
  return path.isAbsolute(p)
}

/**
 * Resolve upload path - supports both relative and absolute paths
 * - Relative paths: resolved relative to process.cwd()
 * - Absolute paths: used directly (e.g., Tauri appDataDir)
 */
function resolveUploadPath(key: string): string {
  const normalizedKey = normalizeKey(key)
  if (isAbsolutePath(UPLOAD_DIR)) {
    return path.join(UPLOAD_DIR, normalizedKey)
  }
  return path.join(process.cwd(), UPLOAD_DIR, normalizedKey)
}

export class LocalStorageProvider implements StorageProvider {
  readonly kind = 'local' as const

  async uploadObject(params: UploadObjectParams): Promise<UploadObjectResult> {
    const normalizedKey = normalizeKey(params.key)
    const filePath = resolveUploadPath(normalizedKey)
    await fs.mkdir(path.dirname(filePath), { recursive: true })
    await fs.writeFile(filePath, params.body)
    return { key: normalizedKey }
  }

  /**
   * Get the base upload directory path
   * Useful for Tauri/desktop mode to know where files are stored
   */
  static getUploadDir(): string {
    if (isAbsolutePath(UPLOAD_DIR)) {
      return UPLOAD_DIR
    }
    return path.join(process.cwd(), UPLOAD_DIR)
  }

  async deleteObject(key: string): Promise<void> {
    try {
      await fs.unlink(resolveUploadPath(key))
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code
      if (code !== 'ENOENT') {
        throw error
      }
    }
  }

  async deleteObjects(keys: string[]): Promise<DeleteObjectsResult> {
    const validKeys = keys.filter((key) => typeof key === 'string' && key.trim().length > 0)
    let success = 0
    let failed = 0

    for (const key of validKeys) {
      try {
        await this.deleteObject(key)
        success += 1
      } catch {
        failed += 1
      }
    }

    return { success, failed }
  }

  async getSignedObjectUrl(params: SignedUrlParams): Promise<string> {
    void params.expiresInSeconds
    return `/api/files/${encodeURIComponent(normalizeKey(params.key))}`
  }

  async getObjectBuffer(key: string): Promise<Buffer> {
    return await fs.readFile(resolveUploadPath(key))
  }

  extractStorageKey(input: string | null | undefined): string | null {
    if (!input) return null
    if (input.startsWith('/api/files/')) {
      return normalizeKey(decodeURIComponent(input.replace('/api/files/', '')))
    }
    if (!input.startsWith('http') && !input.startsWith('/')) {
      return normalizeKey(input)
    }

    try {
      const parsed = new URL(input)
      return normalizeKey(parsed.pathname)
    } catch {
      return null
    }
  }

  toFetchableUrl(inputUrl: string): string {
    return toFetchableUrl(inputUrl)
  }

  generateUniqueKey(params: { prefix: string; ext: string }): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).slice(2, 8)
    return `images/${params.prefix}-${timestamp}-${random}.${params.ext}`
  }
}
