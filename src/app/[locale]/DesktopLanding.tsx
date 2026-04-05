'use client'

import { useState, useEffect, useCallback, type ReactElement } from 'react'
import { useRouter } from '@/i18n/navigation'
import { apiFetch } from '@/lib/api-fetch'
import { logError as _ulogError } from '@/lib/logging/core'
import { AppShell } from '@/components/workspace'
import styles from './DesktopLanding.module.css'

interface ProjectItem {
  id: string
  name: string
  stats?: { panels: number; images: number; videos: number }
  updatedAt: string
}

interface LandingStats {
  totalProjects: number
  totalImages: number
  totalVideos: number
  totalCost: number
}

const GRADIENTS = [
  'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4f46e5 100%)',
  'linear-gradient(135deg, #1a0533 0%, #6b21a8 50%, #a855f7 100%)',
  'linear-gradient(135deg, #0c0a1a 0%, #1e1a3a 50%, #3730a3 100%)',
]

function computeStats(projects: ProjectItem[]): LandingStats {
  return projects.reduce(
    (acc, p) => ({
      totalProjects: acc.totalProjects + 1,
      totalImages: acc.totalImages + (p.stats?.images ?? 0),
      totalVideos: acc.totalVideos + (p.stats?.videos ?? 0),
      totalCost: acc.totalCost,
    }),
    { totalProjects: 0, totalImages: 0, totalVideos: 0, totalCost: 0 }
  )
}

function formatRelativeTime(dateString: string): string {
  const diffMs = Date.now() - new Date(dateString).getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)
  if (diffMin < 60) return `${diffMin} 分钟前`
  if (diffHour < 24) return `${diffHour} 小时前`
  if (diffDay === 1) return '昨天'
  if (diffDay < 30) return `${diffDay} 天前`
  return new Date(dateString).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

export default function DesktopLanding() {
  const router = useRouter()
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true)
      const res = await apiFetch('/api/projects?page=1&pageSize=3')
      if (res.ok) {
        const data = await res.json()
        setProjects(data.projects ?? [])
      }
    } catch (err) {
      _ulogError('Landing: 获取项目失败', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProjects() }, [fetchProjects])

  const stats = computeStats(projects)
  const handleCreate = () => router.push({ pathname: '/workspace' })

  return (
    <AppShell
      projectName=""
      hidePropsPanel
      statusBarProps={{ landingMode: true, version: 'v0.4.1' }}
    >
      <div className={styles.landing}>
        {/* Hero */}
        <HeroSection onCreateClick={handleCreate} />

        {/* Recent projects */}
        <section className={styles.recentSection} aria-label="最近项目">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>最近项目</h2>
            {projects.length > 0 && (
              <button className={styles.sectionLink} onClick={handleCreate}>
                查看全部 →
              </button>
            )}
          </div>
          {loading ? (
            <div className={styles.projectRow} role="list">
              {Array.from({ length: 3 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
              <NewProjectCard onClick={handleCreate} />
            </div>
          ) : projects.length === 0 ? (
            <EmptyProjectState onClick={handleCreate} />
          ) : (
            <div className={styles.projectRow} role="list">
              {projects.map((p, i) => (
                <ProjectCard
                  key={p.id}
                  title={p.name}
                  panels={p.stats?.panels ?? 0}
                  time={formatRelativeTime(p.updatedAt)}
                  gradient={i}
                  onClick={() => router.push({ pathname: `/workspace/${p.id}` })}
                />
              ))}
              <NewProjectCard onClick={handleCreate} />
            </div>
          )}
        </section>

        {/* Stats */}
        <section className={styles.statsSection} aria-label="快速统计">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>工作台概览</h2>
          </div>
          <div className={styles.statsRow} role="list">
            <StatCard type="project" num={String(stats.totalProjects)} label="总项目数" />
            <StatCard type="image" num={String(stats.totalImages)} label="已生成图片" />
            <StatCard type="video" num={String(stats.totalVideos)} label="已生成视频" />
            <StatCard type="storage" num={`¥${stats.totalCost.toFixed(2)}`} label="总费用" />
          </div>
        </section>
      </div>
    </AppShell>
  )
}

/* ── Sub-components ────────────────────────────────────────── */

function HeroSection({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <section className={styles.hero} aria-label="欢迎区域">
      <div className={styles.badge} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="m2 17 10 5 10-5" />
          <path d="m2 12 10 5 10-5" />
        </svg>
        waoo AI Studio
      </div>
      <h1 className={styles.title}>欢迎来到 waoo</h1>
      <p className={styles.subtitle}>用 AI 创作你的短剧 — 从想法到成片，一站搞定</p>

      <div className={styles.promptBox} role="form" aria-label="故事创作入口">
        <textarea
          className={styles.promptInput}
          placeholder={'描述你的故事…\n例如：一个程序员穿越到古代，意外成为皇帝的军师，用现代知识改变历史走向。'}
          rows={3}
          aria-label="故事描述"
        />
        <div className={styles.promptToolbar}>
          <label className={styles.srOnly} htmlFor="ratio-select">画面比例</label>
          <select id="ratio-select" className={styles.promptSelect} aria-label="画面比例">
            <option>9:16 竖屏</option>
            <option>16:9 横屏</option>
            <option>1:1 方形</option>
          </select>
          <label className={styles.srOnly} htmlFor="style-select">画面风格</label>
          <select id="style-select" className={styles.promptSelect} aria-label="画面风格">
            <option>写实风格</option>
            <option>古风水墨</option>
            <option>赛博朋克</option>
            <option>奇幻史诗</option>
          </select>
          <label className={styles.srOnly} htmlFor="scene-select">场景数量</label>
          <select id="scene-select" className={styles.promptSelect} aria-label="场景数量">
            <option>6 个场景</option>
            <option>12 个场景</option>
            <option>24 个场景</option>
          </select>
          <span className={styles.promptSpacer} />
          <button className={styles.ctaButton} onClick={onCreateClick} aria-label="开始创作">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14" /><path d="m12 5 7 7-7 7" />
            </svg>
            开始创作
          </button>
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ title, panels, time, gradient, onClick }: {
  title: string; panels: number; time: string; gradient: number; onClick: () => void
}) {
  return (
    <article className={styles.projectCard} role="listitem" tabIndex={0}
      aria-label={`项目：${title}`} onClick={onClick} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <div className={styles.cardThumb} style={{ background: GRADIENTS[gradient % 3] }}>
        <div className={styles.thumbOverlay} aria-hidden="true">
          <div className={styles.thumbPlay}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        </div>
      </div>
      <div className={styles.cardInfo}>
        <div className={styles.cardName}>{title}</div>
        <div className={styles.cardMeta}>
          {panels > 0 && <span>{panels} 分镜</span>}
          {panels > 0 && <span className={styles.cardMetaDot} />}
          <span>{time}</span>
        </div>
      </div>
    </article>
  )
}

function NewProjectCard({ onClick }: { onClick: () => void }) {
  return (
    <article className={`${styles.projectCard} ${styles.newCard}`} role="listitem" tabIndex={0}
      aria-label="新建项目" onClick={onClick} onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <div className={styles.newCardBody}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
          strokeLinecap="round" strokeLinejoin="round" width="22" height="22">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 8v8" /><path d="M8 12h8" />
        </svg>
        <span className={styles.newCardText}>新建项目</span>
      </div>
    </article>
  )
}

function SkeletonCard() {
  return (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonThumb} />
      <div className={styles.skeletonBody}>
        <div className={styles.skeletonLine} />
        <div className={`${styles.skeletonLine} ${styles.skeletonLineShort}`} />
      </div>
    </div>
  )
}

function EmptyProjectState({ onClick }: { onClick: () => void }) {
  return (
    <div className={styles.emptyState} onClick={onClick} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}>
      <div className={styles.emptyStateIcon}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
          strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
        </svg>
      </div>
      <p className={styles.emptyStateTitle}>还没有项目</p>
      <p className={styles.emptyStateDesc}>在上方输入故事想法，开始创作你的第一个短剧</p>
    </div>
  )
}

type StatType = 'project' | 'image' | 'video' | 'storage'

function StatCard({ type, num, label }: { type: StatType; num: string; label: string }) {
  const iconClass = {
    project: styles.statIconProject,
    image: styles.statIconImage,
    video: styles.statIconVideo,
    storage: styles.statIconStorage,
  }[type]

  return (
    <div className={styles.statCard} role="listitem">
      <div className={`${styles.statIcon} ${iconClass}`} aria-hidden="true">
        <StatIcon type={type} />
      </div>
      <div className={styles.statBody}>
        <div className={styles.statValue}>{num}</div>
        <div className={styles.statLabel}>{label}</div>
      </div>
    </div>
  )
}

const STAT_ICON_PATHS: Record<StatType, ReactElement> = {
  project: <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />,
  image: <><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" /></>,
  video: <><path d="m22 8-6 4 6 4V8Z" /><rect width="14" height="12" x="2" y="6" rx="2" ry="2" /></>,
  storage: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></>,
}

function StatIcon({ type }: { type: StatType }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round">
      {STAT_ICON_PATHS[type]}
    </svg>
  )
}
