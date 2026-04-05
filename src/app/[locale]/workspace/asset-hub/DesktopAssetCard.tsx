'use client'

import type { AssetSummary } from '@/lib/assets/contracts'
import styles from './DesktopAssetHub.module.css'

// ── Helpers ────────────────────────────────────────────────────────────────

const GRADIENTS: Record<string, string> = {
  character: 'linear-gradient(135deg, #6366F1, #A855F7, #EC4899)',
  location:  'linear-gradient(135deg, #0F766E, #14B8A6, #5EEAD4)',
  prop:      'linear-gradient(135deg, #B45309, #F59E0B, #FDE68A)',
  voice:     'linear-gradient(135deg, #7C3AED, #A78BFA)',
}

const PALETTE = [
  'linear-gradient(135deg, #6366F1, #A855F7, #EC4899)',
  'linear-gradient(135deg, #1E3A5F, #2E5D8A, #4A90D9)',
  'linear-gradient(135deg, #0F766E, #14B8A6, #5EEAD4)',
  'linear-gradient(135deg, #166534, #22C55E, #86EFAC)',
  'linear-gradient(135deg, #7C3AED, #A78BFA)',
  'linear-gradient(135deg, #B45309, #F59E0B, #FDE68A)',
  'linear-gradient(135deg, #DC2626, #F87171, #FCA5A5)',
  'linear-gradient(135deg, #0369A1, #38BDF8)',
  'linear-gradient(135deg, #A21CAF, #E879F9, #F0ABFC)',
  'linear-gradient(135deg, #EA580C, #FB923C, #FDBA74)',
]

export function assetGradient(asset: AssetSummary, index: number): string {
  return GRADIENTS[asset.kind] ?? PALETTE[index % PALETTE.length]
}

export function getFirstImageUrl(asset: AssetSummary): string | null {
  if (asset.kind === 'voice') return null
  const firstVariant = asset.variants?.[0]
  if (!firstVariant) return null
  const renders = firstVariant.renders ?? []
  const selected = renders.find((r) => r.isSelected) ?? renders[0]
  return selected?.imageUrl ?? null
}

export function kindLabel(kind: string): string {
  const map: Record<string, string> = {
    character: '角色',
    location: '场景',
    prop: '道具',
    voice: '音频',
  }
  return map[kind] ?? kind
}

// ── AssetCard ──────────────────────────────────────────────────────────────

export type ViewMode = 'grid' | 'list'

interface AssetCardProps {
  asset: AssetSummary
  index: number
  isSelected: boolean
  viewMode: ViewMode
  onSelect: () => void
  onPreview?: (url: string) => void
}

export function AssetCard({ asset, index, isSelected, viewMode, onSelect, onPreview }: AssetCardProps) {
  const imageUrl = getFirstImageUrl(asset)
  const gradient = assetGradient(asset, index)

  const cardClass = [
    styles.card,
    isSelected ? styles.cardSelected : '',
    viewMode === 'list' ? styles.cardList : '',
  ].filter(Boolean).join(' ')

  return (
    <div className={cardClass} onClick={onSelect}>
      <div className={styles.thumb}>
        {imageUrl ? (
          <img src={imageUrl} alt={asset.name} className={styles.thumbBg} />
        ) : (
          <div className={styles.thumbBg} style={{ background: gradient }} />
        )}
        <span className={styles.typeBadge}>{kindLabel(asset.kind)}</span>
        <div className={styles.hoverActions}>
          {imageUrl && onPreview && (
            <button
              className={styles.hoverActionBtn}
              onClick={(e) => { e.stopPropagation(); onPreview(imageUrl) }}
              title="预览"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            </button>
          )}
        </div>
      </div>
      <div className={styles.cardInfo}>
        <div className={styles.cardName}>{asset.name}</div>
        <div className={styles.cardMeta}>{kindLabel(asset.kind)}</div>
      </div>
    </div>
  )
}

// ── Skeleton Card ──────────────────────────────────────────────────────────

export function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonThumb} />
      <div className={styles.skeletonInfo}>
        <div className={styles.skeletonLine} />
        <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
      </div>
    </div>
  )
}
