'use client'

import { useState, useMemo } from 'react'
import type { AssetSummary } from '@/lib/assets/contracts'
import { AssetCard, SkeletonCard, type ViewMode } from './DesktopAssetCard'
import DesktopDetailPanel from './DesktopDetailPanel'
import styles from './DesktopAssetHub.module.css'

// ── Types ──────────────────────────────────────────────────────────────────

type AssetKindFilter = 'all' | 'character' | 'location' | 'prop' | 'voice'

interface DesktopAssetHubProps {
  assets: AssetSummary[]
  loading: boolean
  onAddCharacter: () => void
  onAddLocation: () => void
  onAddProp: () => void
  onAddVoice: () => void
  onImageClick?: (url: string) => void
}

// ── Filter tab config ──────────────────────────────────────────────────────

const FILTER_TABS: { key: AssetKindFilter; label: string }[] = [
  { key: 'all',       label: '全部' },
  { key: 'character', label: '角色' },
  { key: 'location',  label: '场景' },
  { key: 'prop',      label: '道具' },
  { key: 'voice',     label: '音频' },
]

// ── Toolbar ────────────────────────────────────────────────────────────────

interface ToolbarProps {
  search: string
  onSearch: (v: string) => void
  activeFilter: AssetKindFilter
  onFilter: (k: AssetKindFilter) => void
  countFor: (k: AssetKindFilter) => number
  viewMode: ViewMode
  onViewMode: (v: ViewMode) => void
  onNewAsset: () => void
}

function Toolbar({ search, onSearch, activeFilter, onFilter, countFor, viewMode, onViewMode, onNewAsset }: ToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.searchBox}>
        <svg className={styles.searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          type="text"
          placeholder="搜索素材..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.filterGroup}>
        {FILTER_TABS.map(({ key, label }) => (
          <button
            key={key}
            className={`${styles.filterBtn} ${activeFilter === key ? styles.filterBtnActive : ''}`}
            onClick={() => onFilter(key)}
          >
            {label}
            <span className={styles.filterCount}>{countFor(key)}</span>
          </button>
        ))}
      </div>

      <div className={styles.toolbarSep} />

      <div className={styles.viewToggle}>
        <button
          className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
          onClick={() => onViewMode('grid')}
          title="网格视图"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
        </button>
        <button
          className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
          onClick={() => onViewMode('list')}
          title="列表视图"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
            <line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/>
            <line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>
          </svg>
        </button>
      </div>

      <div className={styles.toolbarSpacer} />

      <button className={styles.uploadBtn} onClick={onNewAsset}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        新建素材
      </button>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export default function DesktopAssetHub({
  assets,
  loading,
  onAddCharacter,
  onImageClick,
}: DesktopAssetHubProps) {
  const [activeFilter, setActiveFilter] = useState<AssetKindFilter>('all')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let list = activeFilter === 'all' ? assets : assets.filter((a) => a.kind === activeFilter)
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((a) => a.name.toLowerCase().includes(q))
    }
    return list
  }, [assets, activeFilter, search])

  const countFor = (kind: AssetKindFilter) =>
    kind === 'all' ? assets.length : assets.filter((a) => a.kind === kind).length

  const selectedAsset = assets.find((a) => a.id === selectedId) ?? null
  const selectedIndex = assets.findIndex((a) => a.id === selectedId)

  const gridClass = [styles.grid, viewMode === 'list' ? styles.gridList : ''].filter(Boolean).join(' ')

  return (
    <div className={styles.root}>
      <Toolbar
        search={search}
        onSearch={setSearch}
        activeFilter={activeFilter}
        onFilter={setActiveFilter}
        countFor={countFor}
        viewMode={viewMode}
        onViewMode={setViewMode}
        onNewAsset={onAddCharacter}
      />

      <div className={styles.body}>
        <div className={styles.gridWrapper}>
          {loading ? (
            <div className={gridClass}>
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : (
            <div className={gridClass}>
              {filtered.length === 0 ? (
                <div className={styles.emptyState}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
                    <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
                  </svg>
                  <div className={styles.emptyStateTitle}>暂无素材</div>
                  <div className={styles.emptyStateDesc}>点击"新建素材"创建角色、场景或道具</div>
                </div>
              ) : (
                filtered.map((asset, i) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    index={i}
                    isSelected={asset.id === selectedId}
                    viewMode={viewMode}
                    onSelect={() => setSelectedId(asset.id === selectedId ? null : asset.id)}
                    onPreview={onImageClick}
                  />
                ))
              )}
            </div>
          )}
        </div>

        <DesktopDetailPanel
          asset={selectedAsset}
          assetIndex={selectedIndex}
          onPreview={onImageClick}
        />
      </div>
    </div>
  )
}
