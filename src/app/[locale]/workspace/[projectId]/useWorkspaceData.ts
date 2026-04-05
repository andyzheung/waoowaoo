'use client'
import { logError as _ulogError } from '@/lib/logging/core'
import { apiFetch } from '@/lib/api-fetch'
import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useProjectData, useEpisodeData, useUserModels } from '@/lib/query/hooks'
import { resolveSelectedEpisodeId } from './episode-selection'
import { readConfiguredAnalysisModel, shouldGuideToModelSetup } from '@/lib/workspace/model-setup'
import { useRouter } from '@/i18n/navigation'
import { useWorkspaceHandlers } from './useWorkspaceHandlers'
import type { ReadonlyURLSearchParams } from 'next/navigation'

export interface Episode {
  id: string
  episodeNumber: number
  name: string
  description?: string | null
  novelText?: string | null
  audioUrl?: string | null
  srtContent?: string | null
  createdAt: string
}

type NovelPromotionData = { episodes?: Episode[]; importStatus?: string }

const VALID_STAGES = [
  'config', 'script', 'assets', 'text-storyboard',
  'storyboard', 'videos', 'voice', 'editor',
] as const
type Stage = typeof VALID_STAGES[number]

export function useWorkspaceData(projectId: string, searchParams: ReadonlyURLSearchParams) {
  const router = useRouter()
  const t = useTranslations('workspaceDetail')
  const tc = useTranslations('common')

  const urlStage = searchParams.get('stage') as Stage | null
  const urlEpisodeId = searchParams.get('episode') ?? null
  const currentUrlStage = urlStage && VALID_STAGES.includes(urlStage) ? urlStage : null

  const { data: project, isLoading: loading, error: projectError } = useProjectData(projectId)
  const error = projectError?.message || null

  const [isGlobalAssetsView, setIsGlobalAssetsView] = useState(false)
  const [isCheckingModelSetup, setIsCheckingModelSetup] = useState(true)
  const [needsModelSetup, setNeedsModelSetup] = useState(false)
  const [analysisModelDraft, setAnalysisModelDraft] = useState('')
  const [isModelSetupModalOpen, setIsModelSetupModalOpen] = useState(false)
  const [modelSetupSaving, setModelSetupSaving] = useState(false)

  const userModelsQuery = useUserModels()
  const llmModelOptions = userModelsQuery.data?.llm || []

  // editor stage temporarily disabled → redirect to videos
  const effectiveStage = currentUrlStage === 'editor' ? 'videos' : (currentUrlStage || 'config')

  const novelPromotionData = project?.novelPromotionData as NovelPromotionData | undefined
  const episodes = useMemo<Episode[]>(() => {
    const getNum = (name: string) => { const m = name.match(/\d+/); return m ? parseInt(m[0], 10) : Infinity }
    return [...(novelPromotionData?.episodes ?? [])].sort((a, b) => {
      const diff = getNum(a.name) - getNum(b.name)
      return diff !== 0 ? diff : a.name.localeCompare(b.name, 'zh')
    })
  }, [novelPromotionData?.episodes])

  const selectedEpisodeId = useMemo(
    () => resolveSelectedEpisodeId(episodes, urlEpisodeId),
    [episodes, urlEpisodeId],
  )

  const { data: currentEpisode } = useEpisodeData(
    projectId,
    !isGlobalAssetsView ? selectedEpisodeId : null
  )

  const importStatus = novelPromotionData?.importStatus
  const isZeroState = episodes.length === 0
  const shouldShowImportWizard = importStatus === 'pending'
  const shouldAutoCreateEpisode = isZeroState && importStatus !== 'pending'
  const autoCreateTriggered = useRef(false)

  const updateUrlParams = useCallback((updates: { stage?: string; episode?: string | null }) => {
    const p = new URLSearchParams(searchParams.toString())
    if (updates.stage !== undefined) p.set('stage', updates.stage)
    if (updates.episode !== undefined) {
      if (updates.episode) p.set('episode', updates.episode)
      else p.delete('episode')
    }
    const query = Object.fromEntries(p.entries())
    router.replace({ pathname: `/workspace/${projectId}`, query }, { scroll: false })
  }, [router, projectId, searchParams])

  const updateUrlStage = useCallback((stage: string) => {
    updateUrlParams({ stage })
  }, [updateUrlParams])

  const handlers = useWorkspaceHandlers({
    projectId, selectedEpisodeId, episodes,
    updateUrlParams, setIsGlobalAssetsView,
    setNeedsModelSetup, setIsModelSetupModalOpen, setModelSetupSaving,
    analysisModelDraft,
  })

  useEffect(() => {
    if (!shouldAutoCreateEpisode || autoCreateTriggered.current || loading) return
    autoCreateTriggered.current = true
    void handlers.handleCreateEpisode(`${t('episode')} 1`)
  }, [shouldAutoCreateEpisode, loading]) // eslint-disable-line react-hooks/exhaustive-deps

  const shouldGateImportWizardByModel = shouldShowImportWizard && !isGlobalAssetsView

  useEffect(() => {
    if (!shouldGateImportWizardByModel) return
    let canceled = false
    const check = async () => {
      setIsCheckingModelSetup(true)
      try {
        const res = await apiFetch('/api/user-preference')
        if (!res.ok) {
          if (!canceled) { setNeedsModelSetup(true); setAnalysisModelDraft('') }
          return
        }
        const payload: unknown = await res.json()
        if (!canceled) {
          setAnalysisModelDraft(readConfiguredAnalysisModel(payload) || '')
          setNeedsModelSetup(shouldGuideToModelSetup(payload))
        }
      } catch (err) {
        _ulogError('[ProjectDetail] 检查默认模型失败:', err)
        if (!canceled) { setNeedsModelSetup(true); setAnalysisModelDraft('') }
      } finally {
        if (!canceled) setIsCheckingModelSetup(false)
      }
    }
    void check()
    return () => { canceled = true }
  }, [shouldGateImportWizardByModel])

  useEffect(() => {
    if (!project || isGlobalAssetsView || episodes.length === 0) return
    if (urlEpisodeId && episodes.some((ep) => ep.id === urlEpisodeId)) return
    if (selectedEpisodeId) updateUrlParams({ episode: selectedEpisodeId })
  }, [episodes, isGlobalAssetsView, project, selectedEpisodeId, updateUrlParams, urlEpisodeId])

  return {
    project, loading, error, episodes, selectedEpisodeId, currentEpisode,
    effectiveStage, isGlobalAssetsView, setIsGlobalAssetsView,
    shouldShowImportWizard, importStatus,
    updateUrlStage,
    isCheckingModelSetup, needsModelSetup,
    analysisModelDraft, setAnalysisModelDraft,
    isModelSetupModalOpen, setIsModelSetupModalOpen,
    modelSetupSaving, llmModelOptions, userModelsQuery,
    t, tc,
    ...handlers,
  }
}
