'use client'
import { useMemo } from 'react'
import { resolveTaskPresentationState } from '@/lib/task/presentation'
import Navbar from '@/components/Navbar'
import TaskStatusInline from '@/components/task/TaskStatusInline'
import NovelPromotionWorkspace from './modes/novel-promotion/NovelPromotionWorkspace'
import SmartImportWizard from './modes/novel-promotion/components/SmartImportWizard'
import ModelSetupPrompt from './ModelSetupPrompt'
import { useRouter } from '@/i18n/navigation'
import type { ReadonlyURLSearchParams } from 'next/navigation'
import { useWorkspaceData } from './useWorkspaceData'

interface Props {
  projectId: string
  searchParams: ReadonlyURLSearchParams
}

export default function WebWorkspacePage({ projectId, searchParams }: Props) {
  const router = useRouter()
  const ws = useWorkspaceData(projectId, searchParams)
  const {
    project, loading, error, episodes, selectedEpisodeId, currentEpisode,
    effectiveStage, isGlobalAssetsView,
    shouldShowImportWizard, importStatus,
    updateUrlStage, handleEpisodeSelect, handleCreateEpisode,
    handleRenameEpisode, handleDeleteEpisode, handleSmartImportComplete,
    isCheckingModelSetup, needsModelSetup,
    analysisModelDraft, setAnalysisModelDraft,
    isModelSetupModalOpen, setIsModelSetupModalOpen,
    modelSetupSaving, handleSaveDefaultAnalysisModel,
    llmModelOptions, userModelsQuery,
    t, tc,
  } = ws

  const initLoadingState = useMemo(() => resolveTaskPresentationState({
    phase: 'processing', intent: 'generate', resource: 'text', hasOutput: false,
  }), [])

  const isInitializing = loading ||
    (!shouldShowImportWizard && !isGlobalAssetsView && episodes.length > 0 && (!selectedEpisodeId || !currentEpisode)) ||
    (project && !project.novelPromotionData)

  if (isInitializing) {
    return (
      <div className="glass-page min-h-screen">
        <Navbar />
        <main className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-[var(--glass-text-secondary)]">{tc('loading')}</div>
        </main>
      </div>
    )
  }

  if (error || !project) {
    return (
      <div className="glass-page min-h-screen">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <div className="glass-surface p-6 text-center">
            <p className="text-[var(--glass-tone-danger-fg)] mb-4">{error || t('projectNotFound')}</p>
            <button
              onClick={() => router.push({ pathname: '/workspace' })}
              className="glass-btn-base glass-btn-primary px-6 py-2"
            >
              {t('backToWorkspace')}
            </button>
          </div>
        </main>
      </div>
    )
  }

  const renderContent = () => {
    if (isGlobalAssetsView && project.novelPromotionData) {
      return (
        <div>
          <h1 className="text-2xl font-bold text-[var(--glass-text-primary)] mb-6">{t('globalAssets')}</h1>
          <NovelPromotionWorkspace
            project={project}
            projectId={projectId}
            viewMode="global-assets"
            urlStage={effectiveStage}
            onStageChange={updateUrlStage}
          />
        </div>
      )
    }

    if (shouldShowImportWizard && !isGlobalAssetsView) {
      if (isCheckingModelSetup) {
        return (
          <div className="glass-surface p-8 text-center">
            <div className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-[var(--glass-bg-muted)] text-[var(--glass-text-tertiary)]">
              <TaskStatusInline state={initLoadingState} className="[&>span]:sr-only" />
            </div>
            <h2 className="text-xl font-semibold text-[var(--glass-text-secondary)] mb-2">{tc('loading')}</h2>
          </div>
        )
      }
      if (needsModelSetup) {
        return (
          <ModelSetupPrompt
            t={t} tc={tc}
            onConfigureNow={() => setIsModelSetupModalOpen(true)}
            onGoProfile={() => router.push({ pathname: '/profile' })}
            isModalOpen={isModelSetupModalOpen}
            onCloseModal={() => setIsModelSetupModalOpen(false)}
            userModelsQuery={userModelsQuery}
            llmModelOptions={llmModelOptions}
            analysisModelDraft={analysisModelDraft}
            setAnalysisModelDraft={setAnalysisModelDraft}
            modelSetupSaving={modelSetupSaving}
            onSave={() => { void handleSaveDefaultAnalysisModel() }}
          />
        )
      }
      return (
        <SmartImportWizard
          projectId={projectId}
          onManualCreate={() => handleCreateEpisode(`${t('episode')} 1`)}
          onImportComplete={handleSmartImportComplete}
          importStatus={importStatus}
        />
      )
    }

    if (selectedEpisodeId && currentEpisode) {
      return (
        <NovelPromotionWorkspace
          project={project}
          projectId={projectId}
          episodeId={selectedEpisodeId}
          episode={currentEpisode}
          viewMode="episode"
          urlStage={effectiveStage}
          onStageChange={updateUrlStage}
          episodes={episodes}
          onEpisodeSelect={handleEpisodeSelect}
          onEpisodeCreate={() => handleCreateEpisode(`${t('episode')} ${episodes.length + 1}`)}
          onEpisodeRename={handleRenameEpisode}
          onEpisodeDelete={handleDeleteEpisode}
        />
      )
    }

    return (
      <div className="glass-surface p-8 text-center">
        <div className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center bg-[var(--glass-bg-muted)] text-[var(--glass-text-tertiary)]">
          <TaskStatusInline state={initLoadingState} className="[&>span]:sr-only" />
        </div>
        <h2 className="text-xl font-semibold text-[var(--glass-text-secondary)] mb-2">{tc('loading')}</h2>
      </div>
    )
  }

  return (
    <div className="glass-page min-h-screen">
      <Navbar />
      <main>
        <div className="container mx-auto px-4 py-6">
          {renderContent()}
        </div>
      </main>
    </div>
  )
}
