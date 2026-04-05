'use client'
import { useMemo } from 'react'
import { resolveTaskPresentationState } from '@/lib/task/presentation'
import TaskStatusInline from '@/components/task/TaskStatusInline'
import NovelPromotionWorkspace from './modes/novel-promotion/NovelPromotionWorkspace'
import SmartImportWizard from './modes/novel-promotion/components/SmartImportWizard'
import { AppShell, StageTabs, Timeline } from '@/components/workspace'
import type { TimelineCard } from '@/components/workspace'
import type { ReadonlyURLSearchParams } from 'next/navigation'
import { useWorkspaceData } from './useWorkspaceData'

interface Props {
  projectId: string
  searchParams: ReadonlyURLSearchParams
}

export default function DesktopWorkspacePage({ projectId, searchParams }: Props) {
  const ws = useWorkspaceData(projectId, searchParams)
  const {
    project, loading, error, episodes, selectedEpisodeId, currentEpisode,
    effectiveStage, isGlobalAssetsView,
    shouldShowImportWizard, importStatus,
    updateUrlStage, handleEpisodeSelect, handleCreateEpisode,
    handleRenameEpisode, handleDeleteEpisode, handleSmartImportComplete,
    isCheckingModelSetup,
    t, tc,
  } = ws

  const initLoadingState = useMemo(() => resolveTaskPresentationState({
    phase: 'processing', intent: 'generate', resource: 'text', hasOutput: false,
  }), [])

  // Memoised empty timeline cards — real data wired up later
  const timelineCards: TimelineCard[] = useMemo(() => [], [])

  const isInitializing = loading ||
    (!shouldShowImportWizard && !isGlobalAssetsView && episodes.length > 0 && (!selectedEpisodeId || !currentEpisode)) ||
    (project && !project.novelPromotionData)

  const renderContent = () => {
    if (isInitializing) {
      return (
        <div className="flex items-center justify-center flex-1">
          <div className="text-[var(--glass-text-secondary)]">{tc('loading')}</div>
        </div>
      )
    }

    if (error || !project) {
      return (
        <div className="flex items-center justify-center flex-1">
          <p className="text-[var(--glass-tone-danger-fg)]">{error || t('projectNotFound')}</p>
        </div>
      )
    }

    if (isGlobalAssetsView && project.novelPromotionData) {
      return (
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 py-6">
            <h1 className="text-2xl font-bold mb-6">{t('globalAssets')}</h1>
            <NovelPromotionWorkspace
              project={project}
              projectId={projectId}
              viewMode="global-assets"
              urlStage={effectiveStage}
              onStageChange={updateUrlStage}
            />
          </div>
        </div>
      )
    }

    if (shouldShowImportWizard && !isGlobalAssetsView) {
      return (
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 py-6">
            {isCheckingModelSetup ? (
              <div className="p-8 text-center">
                <div className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center">
                  <TaskStatusInline state={initLoadingState} className="[&>span]:sr-only" />
                </div>
                <h2 className="text-xl font-semibold mb-2">{tc('loading')}</h2>
              </div>
            ) : (
              <SmartImportWizard
                projectId={projectId}
                onManualCreate={() => handleCreateEpisode(`${t('episode')} 1`)}
                onImportComplete={handleSmartImportComplete}
                importStatus={importStatus}
              />
            )}
          </div>
        </div>
      )
    }

    if (selectedEpisodeId && currentEpisode) {
      return (
        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 py-6">
            <NovelPromotionWorkspace
              project={project!}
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
          </div>
        </div>
      )
    }

    return (
      <div className="flex items-center justify-center flex-1">
        <div className="p-8 text-center">
          <div className="mx-auto mb-4 w-12 h-12 rounded-full flex items-center justify-center">
            <TaskStatusInline state={initLoadingState} className="[&>span]:sr-only" />
          </div>
          <h2 className="text-xl font-semibold mb-2">{tc('loading')}</h2>
        </div>
      </div>
    )
  }

  return (
    <AppShell projectName={project?.name} className="dark-theme">
      {/* Stage Tabs - top */}
      <StageTabs onStageChange={(stage) => updateUrlStage(stage)} />

      {/* Main workspace content */}
      {renderContent()}

      {/* Timeline - bottom */}
      <Timeline
        cards={timelineCards}
        onSelectCard={(id) => { void id }}
      />
    </AppShell>
  )
}
