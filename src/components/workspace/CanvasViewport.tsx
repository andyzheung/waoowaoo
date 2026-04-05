'use client'

import { AppIcon } from '@/components/ui/icons'
import styles from './CanvasViewport.module.css'

interface CanvasViewportProps {
  panelIndex?: number
  totalPanels?: number
  imageUrl?: string | null
  status?: 'pending' | 'generating' | 'done'
  onRegenerate?: () => void
  onCopyPrompt?: () => void
  onDownload?: () => void
  onFullscreen?: () => void
  className?: string
}

function StatusBadge({ status }: { status: CanvasViewportProps['status'] }) {
  if (status === 'done') {
    return <span className={`${styles.badge} ${styles.badgeDone}`}>已生成</span>
  }
  if (status === 'generating') {
    return <span className={`${styles.badge} ${styles.badgeGenerating}`}>生成中...</span>
  }
  return <span className={`${styles.badge} ${styles.badgePending}`}>待生成</span>
}

export default function CanvasViewport({
  panelIndex = 1,
  totalPanels = 1,
  imageUrl,
  status = 'pending',
  onRegenerate,
  onCopyPrompt,
  onDownload,
  onFullscreen,
  className,
}: CanvasViewportProps) {
  return (
    <div className={`${styles.viewport} ${className || ''}`}>
      {/* Canvas Header */}
      <div className={styles.header}>
        <span className={styles.title}>
          Panel <span className={styles.titleHighlight}>{panelIndex}</span>
          {' / '}
          {totalPanels}
        </span>
        <StatusBadge status={status} />
      </div>

      {/* Preview Container */}
      <div className={styles.previewContainer}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`Panel ${panelIndex}`}
            className={styles.previewImage}
          />
        ) : (
          <div className={styles.previewPlaceholder}>
            {status === 'generating' ? (
              <AppIcon name="loader" className={`${styles.placeholderIcon} ${styles.spinning}`} />
            ) : (
              <AppIcon name="image" className={styles.placeholderIcon} />
            )}
          </div>
        )}
        <div className={styles.previewOverlay} />
        <span className={styles.watermark}>waoo AI Studio</span>
      </div>

      {/* Action Bar */}
      <div className={styles.actions}>
        <button
          className={styles.actionBtn}
          onClick={onRegenerate}
          title="重新生成"
          disabled={status === 'generating'}
        >
          <AppIcon name="refresh" />
          重新生成
        </button>
        <button
          className={styles.actionBtn}
          onClick={onCopyPrompt}
          title="复制提示词"
        >
          <AppIcon name="copy" />
          复制提示词
        </button>
        <button
          className={styles.actionBtn}
          onClick={onDownload}
          title="下载"
          disabled={!imageUrl}
        >
          <AppIcon name="download" />
          下载
        </button>
        <button
          className={styles.actionBtn}
          onClick={onFullscreen}
          title="全屏"
        >
          <AppIcon name="externalLink" />
          全屏
        </button>
      </div>
    </div>
  )
}
