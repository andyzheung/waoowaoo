'use client'

import { useTranslations } from 'next-intl'
import { AppIcon } from '@/components/ui/icons'
import { useWorkspace } from './AppShell'
import styles from './StageTabs.module.css'

export type StageId = 'config' | 'script' | 'assets' | 'text-storyboard' | 'storyboard' | 'video' | 'voice'

interface StageItem {
  id: StageId
  icon: 'sparkles' | 'fileText' | 'folderOpen' | 'clapperboard' | 'video' | 'mic'
  i18nKey: string
}

const stages: StageItem[] = [
  { id: 'config', icon: 'sparkles', i18nKey: 'config' },
  { id: 'script', icon: 'fileText', i18nKey: 'script' },
  { id: 'assets', icon: 'folderOpen', i18nKey: 'assets' },
  { id: 'text-storyboard', icon: 'fileText', i18nKey: 'text-storyboard' },
  { id: 'storyboard', icon: 'clapperboard', i18nKey: 'storyboard' },
  { id: 'video', icon: 'video', i18nKey: 'video' },
  { id: 'voice', icon: 'mic', i18nKey: 'voice' },
]

interface StageTabsProps {
  className?: string
  onStageChange?: (stage: StageId) => void
}

export default function StageTabs({ className, onStageChange }: StageTabsProps) {
  const t = useTranslations('workspace.stages')
  const { activeStage, setActiveStage } = useWorkspace()

  const handleStageClick = (stageId: StageId) => {
    setActiveStage(stageId)
    onStageChange?.(stageId)
  }

  return (
    <div className={`${styles.tabs} ${className || ''}`} role="tablist">
      {stages.map((stage) => {
        const isActive = activeStage === stage.id

        return (
          <button
            key={stage.id}
            role="tab"
            aria-selected={isActive}
            data-stage={stage.id}
            onClick={() => handleStageClick(stage.id)}
            className={`${styles.tab} ${isActive ? styles.active : ''}`}
          >
            <span className={styles.icon}>
              <AppIcon name={stage.icon} className="w-3.5 h-3.5" />
            </span>
            <span className={styles.label}>{t(stage.i18nKey)}</span>
          </button>
        )
      })}
    </div>
  )
}
