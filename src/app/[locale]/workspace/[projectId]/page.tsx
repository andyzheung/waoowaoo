'use client'
import { useParams, useSearchParams } from 'next/navigation'
import { isTauriEnvironment } from '@/custom/tauri/platform'
import WebWorkspacePage from './WebWorkspacePage'
import DesktopWorkspacePage from './DesktopWorkspacePage'

/**
 * Project workspace entry point.
 * Delegates rendering to WebWorkspacePage (Docker/Web) or
 * DesktopWorkspacePage (Tauri) based on the detected runtime.
 */
export default function ProjectDetailPage() {
  const params = useParams<{ projectId?: string }>()
  const searchParams = useSearchParams()

  if (!params?.projectId) {
    throw new Error('ProjectDetailPage requires projectId route param')
  }
  if (!searchParams) {
    throw new Error('ProjectDetailPage requires searchParams')
  }

  const { projectId } = params
  const isTauri = isTauriEnvironment()

  if (isTauri) {
    return <DesktopWorkspacePage projectId={projectId} searchParams={searchParams} />
  }
  return <WebWorkspacePage projectId={projectId} searchParams={searchParams} />
}
