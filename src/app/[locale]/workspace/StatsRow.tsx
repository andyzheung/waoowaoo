'use client'

import styles from './DesktopWorkspace.module.css'

interface StatsData {
  totalProjects: number
  totalImages: number
  totalVideos: number
  totalCost: number
}

interface StatsRowProps {
  stats: StatsData
}

export default function StatsRow({ stats }: StatsRowProps) {
  return (
    <div className={styles.quickStats}>
      <div className={styles.quickStat}>
        <div className={`${styles.quickStatIcon} ${styles.quickStatIconIndigo}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/>
            <path d="M14 2v4a2 2 0 0 0 2 2h4"/>
          </svg>
        </div>
        <div className={styles.quickStatText}>
          <span className={styles.quickStatValue}>{stats.totalProjects}</span>
          <span className={styles.quickStatLabel}>总项目数</span>
        </div>
      </div>

      <div className={styles.quickStat}>
        <div className={`${styles.quickStatIcon} ${styles.quickStatIconPurple}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 4h-5L7 7H2v13h20V7h-5l-2.5-3z"/>
            <circle cx="12" cy="13" r="3"/>
          </svg>
        </div>
        <div className={styles.quickStatText}>
          <span className={styles.quickStatValue}>{stats.totalImages}</span>
          <span className={styles.quickStatLabel}>已生成图片</span>
        </div>
      </div>

      <div className={styles.quickStat}>
        <div className={`${styles.quickStatIcon} ${styles.quickStatIconGreen}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
        </div>
        <div className={styles.quickStatText}>
          <span className={styles.quickStatValue}>{stats.totalVideos}</span>
          <span className={styles.quickStatLabel}>已生成视频</span>
        </div>
      </div>

      <div className={styles.quickStat}>
        <div className={`${styles.quickStatIcon} ${styles.quickStatIconAmber}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/>
            <path d="M12 18V6"/>
          </svg>
        </div>
        <div className={styles.quickStatText}>
          <span className={styles.quickStatValue}>¥{stats.totalCost.toFixed(2)}</span>
          <span className={styles.quickStatLabel}>总费用</span>
        </div>
      </div>
    </div>
  )
}
