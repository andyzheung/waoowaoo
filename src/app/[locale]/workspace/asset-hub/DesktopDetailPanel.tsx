'use client'

import type { AssetSummary } from '@/lib/assets/contracts'
import { assetGradient, getFirstImageUrl, kindLabel } from './DesktopAssetCard'
import styles from './DesktopAssetHub.module.css'

interface DetailPanelProps {
  asset: AssetSummary | null
  assetIndex: number
  onPreview?: (url: string) => void
}

export default function DesktopDetailPanel({ asset, assetIndex, onPreview }: DetailPanelProps) {
  if (!asset) {
    return (
      <aside className={styles.detailPanel}>
        <div className={styles.detailHeader}>素材详情</div>
        <div className={styles.detailPlaceholder}>
          <svg
            width="36" height="36" viewBox="0 0 24 24"
            fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"
            style={{ opacity: 0.3 }}
          >
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
          </svg>
          <span className={styles.detailPlaceholderText}>选择素材查看详情</span>
        </div>
      </aside>
    )
  }

  const imageUrl = getFirstImageUrl(asset)
  const gradient = assetGradient(asset, assetIndex)
  const variantCount = asset.kind !== 'voice' ? (asset.variants?.length ?? 0) : 0

  return (
    <aside className={styles.detailPanel}>
      <div className={styles.detailHeader}>素材详情</div>

      <div className={styles.detailPreviewImage}>
        {imageUrl ? (
          <img src={imageUrl} alt={asset.name} className={styles.detailPreviewBg} />
        ) : (
          <div className={styles.detailPreviewBg} style={{ background: gradient }} />
        )}
      </div>

      <div className={styles.detailBody}>
        <div className={styles.detailFilename}>{asset.name}</div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>类型</span>
          <span className={styles.detailValue}>{kindLabel(asset.kind)}</span>
        </div>

        {variantCount > 0 && (
          <div className={styles.detailRow}>
            <span className={styles.detailLabel}>变体数</span>
            <span className={styles.detailValue}>{variantCount}</span>
          </div>
        )}

        <div>
          <div className={styles.detailTagsLabel}>标签</div>
          <div className={styles.detailTags}>
            <span className={styles.detailTag}>AI 生成</span>
            <span className={styles.detailTag}>{kindLabel(asset.kind)}</span>
          </div>
        </div>
      </div>

      {imageUrl && onPreview && (
        <div className={styles.detailActions}>
          <button className={styles.detailActionBtn} onClick={() => onPreview(imageUrl)}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            预览
          </button>
        </div>
      )}
    </aside>
  )
}
