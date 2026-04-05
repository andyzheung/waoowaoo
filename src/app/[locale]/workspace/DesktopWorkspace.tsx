'use client'

import { useState, useCallback } from 'react'
import styles from './DesktopWorkspace.module.css'
import StatsRow from './StatsRow'
import ProjectGrid, { type ProjectItem } from './ProjectGrid'

const FILTER_TABS = ['全部', 'AI 短片', '漫画', '广告', 'MV']

export interface DesktopWorkspaceProps {
  projects?: ProjectItem[]
  loading?: boolean
  onCreateProject?: () => void
  onSearch?: (query: string) => void
}

function computeStats(projects: ProjectItem[]) {
  return projects.reduce(
    (acc, p) => ({
      totalProjects: acc.totalProjects + 1,
      totalImages: acc.totalImages + (p.stats?.images ?? 0),
      totalVideos: acc.totalVideos + (p.stats?.videos ?? 0),
      totalCost: acc.totalCost + (p.totalCost ?? 0),
    }),
    { totalProjects: 0, totalImages: 0, totalVideos: 0, totalCost: 0 }
  )
}

function filterProjects(projects: ProjectItem[], tab: string, query: string): ProjectItem[] {
  let result = projects
  if (tab !== '全部') {
    result = result.filter(p => p.type === tab)
  }
  if (query.trim()) {
    const q = query.toLowerCase()
    result = result.filter(p => p.name.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q))
  }
  return result
}

export default function DesktopWorkspace({
  projects = [],
  loading = false,
  onCreateProject,
  onSearch,
}: DesktopWorkspaceProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [activeTab, setActiveTab] = useState('全部')
  const [searchValue, setSearchValue] = useState('')

  const stats = computeStats(projects)
  const filtered = filterProjects(projects, activeTab, searchValue)

  const handleSearchKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onSearch?.(searchValue)
    }
  }, [searchValue, onSearch])

  // 移除自动同步 — 仅在用户按 Enter 或点搜索时触发

  return (
    <div className={styles.container}>
      {/* Search Toolbar */}
      <div className={styles.contentHeader}>
        <div className={styles.searchBar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/>
            <path d="m21 21-4.3-4.3"/>
          </svg>
          <input
            type="text"
            placeholder="搜索项目..."
            value={searchValue}
            onChange={e => setSearchValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            aria-label="搜索项目"
          />
          <span className={styles.shortcutHint}>/</span>
        </div>

        <div className={styles.contentHeaderRight}>
          <button
            className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.viewBtnActive : ''}`}
            onClick={() => setViewMode('grid')}
            aria-label="网格视图"
            title="网格"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
            </svg>
            网格
          </button>
          <button
            className={`${styles.viewBtn} ${viewMode === 'list' ? styles.viewBtnActive : ''}`}
            onClick={() => setViewMode('list')}
            aria-label="列表视图"
            title="列表"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/>
              <line x1="8" y1="18" x2="21" y2="18"/>
              <line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/>
              <line x1="3" y1="18" x2="3.01" y2="18"/>
            </svg>
            列表
          </button>
          <button className={styles.btnPrimary} onClick={onCreateProject}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            新建项目
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <StatsRow stats={stats} />

      {/* Section Header + Filter */}
      <div className={styles.sectionLabel}>
        最近项目
        <span className={styles.sectionLabelSub}>按更新时间排序</span>
      </div>
      <div className={styles.filterBar}>
        {FILTER_TABS.map(tab => (
          <button
            key={tab}
            className={`${styles.filterChip} ${activeTab === tab ? styles.filterChipActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Project Grid */}
      <ProjectGrid
        projects={filtered}
        loading={loading}
        onCreateProject={onCreateProject}
      />
    </div>
  )
}
