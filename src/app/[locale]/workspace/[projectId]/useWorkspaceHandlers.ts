'use client'
/**
 * Episode and model-setup action handlers extracted from useWorkspaceData
 * to keep each file under the 200-line limit.
 */
import { logInfo as _ulogInfo, logError as _ulogError } from '@/lib/logging/core'
import { apiFetch } from '@/lib/api-fetch'
import { useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query/keys'
import { useRouter } from '@/i18n/navigation'
import { readApiErrorMessage } from '@/lib/api/read-error-message'
import type { SplitEpisode } from './modes/novel-promotion/components/SmartImportWizard'
import type { Episode } from './useWorkspaceData'

interface HandlersInput {
  projectId: string
  selectedEpisodeId: string | null
  episodes: Episode[]
  updateUrlParams: (updates: { stage?: string; episode?: string | null }) => void
  setIsGlobalAssetsView: (v: boolean) => void
  setNeedsModelSetup: (v: boolean) => void
  setIsModelSetupModalOpen: (v: boolean) => void
  setModelSetupSaving: (v: boolean) => void
  analysisModelDraft: string
}

export function useWorkspaceHandlers({
  projectId,
  selectedEpisodeId,
  episodes,
  updateUrlParams,
  setIsGlobalAssetsView,
  setNeedsModelSetup,
  setIsModelSetupModalOpen,
  setModelSetupSaving,
  analysisModelDraft,
}: HandlersInput) {
  const router = useRouter()
  const t = useTranslations('workspaceDetail')
  const queryClient = useQueryClient()

  const handleCreateEpisode = useCallback(async (name: string, description?: string) => {
    const res = await apiFetch(`/api/novel-promotion/${projectId}/episodes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description })
    })
    if (!res.ok) throw new Error(await readApiErrorMessage(res, t('createFailed')))
    const data = await res.json()
    queryClient.invalidateQueries({ queryKey: queryKeys.projectData(projectId) })
    setIsGlobalAssetsView(false)
    updateUrlParams({ episode: data.episode.id })
  }, [projectId, queryClient, t, setIsGlobalAssetsView, updateUrlParams])

  const handleSmartImportComplete = useCallback(async (
    _splitEpisodes: SplitEpisode[],
    triggerGlobalAnalysis?: boolean
  ) => {
    _ulogInfo('[Page] handleSmartImportComplete, triggerGlobalAnalysis:', triggerGlobalAnalysis)
    try {
      queryClient.invalidateQueries({ queryKey: queryKeys.projectData(projectId) })
      const res = await apiFetch(`/api/projects/${projectId}/data`)
      const data = await res.json()
      const newEpisodes = data?.project?.novelPromotionData?.episodes || []
      _ulogInfo('[Page] 获取到新剧集:', newEpisodes.length, '个')
      if (newEpisodes.length > 0) {
        if (triggerGlobalAnalysis) {
          const p = new URLSearchParams()
          p.set('stage', 'assets')
          p.set('episode', newEpisodes[0].id)
          p.set('globalAnalyze', '1')
          router.replace(`?${p.toString()}`, { scroll: false })
        } else {
          updateUrlParams({ episode: newEpisodes[0].id })
        }
      }
    } catch (err: unknown) {
      _ulogError('刷新失败:', err)
    }
  }, [projectId, queryClient, router, updateUrlParams])

  const handleRenameEpisode = useCallback(async (episodeId: string, newName: string) => {
    const res = await apiFetch(`/api/novel-promotion/${projectId}/episodes/${episodeId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName })
    })
    if (!res.ok) throw new Error(t('renameFailed'))
    queryClient.invalidateQueries({ queryKey: queryKeys.projectData(projectId) })
    if (selectedEpisodeId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.episodeData(projectId, selectedEpisodeId) })
    }
  }, [projectId, queryClient, selectedEpisodeId, t])

  const handleDeleteEpisode = useCallback(async (episodeId: string) => {
    const res = await apiFetch(`/api/novel-promotion/${projectId}/episodes/${episodeId}`, { method: 'DELETE' })
    if (!res.ok) throw new Error(t('deleteFailed'))
    queryClient.invalidateQueries({ queryKey: queryKeys.projectData(projectId) })
    if (episodeId === selectedEpisodeId) {
      const remaining = episodes.filter(ep => ep.id !== episodeId)
      updateUrlParams({ episode: remaining.length > 0 ? remaining[0].id : null })
    }
  }, [episodes, projectId, queryClient, selectedEpisodeId, t, updateUrlParams])

  const handleEpisodeSelect = useCallback((episodeId: string) => {
    setIsGlobalAssetsView(false)
    updateUrlParams({ episode: episodeId })
  }, [setIsGlobalAssetsView, updateUrlParams])

  const handleSaveDefaultAnalysisModel = useCallback(async () => {
    const modelKey = analysisModelDraft.trim()
    if (!modelKey) { alert(t('modelSetup.selectModelFirst')); return }
    setModelSetupSaving(true)
    try {
      const response = await apiFetch('/api/user-preference', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisModel: modelKey }),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setNeedsModelSetup(false)
      setIsModelSetupModalOpen(false)
    } catch (err) {
      _ulogError('[ProjectDetail] 保存默认分析模型失败:', err)
      alert(t('modelSetup.saveFailed'))
    } finally {
      setModelSetupSaving(false)
    }
  }, [analysisModelDraft, t, setModelSetupSaving, setNeedsModelSetup, setIsModelSetupModalOpen])

  return {
    handleCreateEpisode,
    handleSmartImportComplete,
    handleRenameEpisode,
    handleDeleteEpisode,
    handleEpisodeSelect,
    handleSaveDefaultAnalysisModel,
  }
}
