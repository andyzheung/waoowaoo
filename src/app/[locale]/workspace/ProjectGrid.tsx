'use client'

import { useRouter } from '@/i18n/navigation'
import styles from './ProjectCard.module.css'

export interface ProjectItem {
  id: string
  name: string
  description?: string | null
  type?: string
  totalCost?: number
  stats?: {
    episodes: number
    images: number
    videos: number
    panels: number
  }
  updatedAt: string
}

interface ProjectGridProps {
  projects: ProjectItem[]
  loading?: boolean
  onCreateProject?: () => void
}

const THUMB_GRADIENTS = [
  'linear-gradient(135deg, #1a1040, #2d1b69, #1a1040)',
  'linear-gradient(135deg, #0d1f2d, #1a3a4a, #0d1f2d)',
  'linear-gradient(135deg, #1f1a0d, #3a2e1a, #1f1a0d)',
  'linear-gradient(135deg, #0d1f1a, #1a3a30, #0d1f1a)',
  'linear-gradient(135deg, #1f0d1a, #3a1a30, #1f0d1a)',
  'linear-gradient(135deg, #0d0d1f, #1a1a3a, #0d0d1f)',
]

function formatRelativeTime(dateString: string): string {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  const diffHour = Math.floor(diffMs / 3600000)
  const diffDay = Math.floor(diffMs / 86400000)

  if (diffMin < 60) return `${diffMin} 分钟前更新`
  if (diffHour < 24) return `${diffHour} 小时前更新`
  if (diffDay === 1) return '昨天更新'
  if (diffDay < 30) return `${diffDay} 天前更新`
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }) + ' 更新'
}

const TYPE_BADGE_VARIANT: Record<string, string> = {
  'AI 短片': 'ai',
  'AI短片': 'ai',
  '漫画': 'success',
  '广告': 'warning',
  'MV': 'info',
}

function ProjectCard({ project, index }: { project: ProjectItem; index: number }) {
  const router = useRouter()
  const gradient = THUMB_GRADIENTS[index % THUMB_GRADIENTS.length]
  const panels = project.stats?.panels ?? 0
  const images = project.stats?.images ?? 0
  const badgeVariant = project.type ? (TYPE_BADGE_VARIANT[project.type] ?? 'default') : null

  const handleOpen = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push({ pathname: `/workspace/${project.id}` })
  }

  return (
    <div
      className={styles.projectCard}
      onClick={() => router.push({ pathname: `/workspace/${project.id}` })}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && router.push({ pathname: `/workspace/${project.id}` })}
    >
      <div className={styles.cardThumbnail} style={{ background: gradient }}>
        {project.type && badgeVariant && (
          <span className={`${styles.projectTypeBadge} ${styles[`badge-${badgeVariant}`]}`}>
            {project.type}
          </span>
        )}
        <div className={styles.cardThumbnailPlaceholder}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
        </div>
        <div className={styles.cardOverlay}>
          <button className={styles.cardOverlayBtn} onClick={handleOpen}>打开</button>
          <button className={styles.cardOverlayMenuBtn} aria-label="更多操作" onClick={(e) => e.stopPropagation()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>
            </svg>
          </button>
        </div>
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTitle}>{project.name}</div>
        <div className={styles.cardMeta}>
          {panels > 0 && (
            <span className={styles.cardMetaItem}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
                <line x1="7" y1="2" x2="7" y2="22"/>
                <line x1="17" y1="2" x2="17" y2="22"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
              </svg>
              {panels} 分镜
            </span>
          )}
          {images > 0 && (
            <span className={styles.cardMetaItem}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <circle cx="9" cy="9" r="2"/>
                <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
              </svg>
              {images} 图
            </span>
          )}
        </div>
        <div className={styles.cardTime}>{formatRelativeTime(project.updatedAt)}</div>
      </div>
    </div>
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

export default function ProjectGrid({ projects, loading, onCreateProject }: ProjectGridProps) {
  return (
    <div className={styles.projectGrid}>
      <div className={styles.newProjectCard} onClick={onCreateProject} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onCreateProject?.()}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        <span>创建新项目</span>
      </div>

      {loading && projects.length === 0 &&
        Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
      }
      {projects.map((project, index) => (
        <ProjectCard key={project.id} project={project} index={index} />
      ))}
    </div>
  )
}
