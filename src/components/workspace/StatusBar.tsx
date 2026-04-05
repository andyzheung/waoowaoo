import type { ReactNode } from 'react'
import styles from './StatusBar.module.css'

export interface StatusBarProps {
  /** Connection status - green for connected, yellow for issues */
  connectionStatus?: 'connected' | 'issues' | 'offline'
  /** Storyboard progress */
  storyboardProgress?: { completed: number; total: number }
  /** Task counts */
  tasks?: { imagesGenerating: number; videosReady: number }
  /** Storage usage */
  storage?: string
  /** Version string */
  version?: string
  /** Landing mode: shows simplified "AI 服务正常 / 本地存储在线" status */
  landingMode?: boolean
  /** Custom children for additional sections */
  children?: ReactNode
  /** Additional CSS class */
  className?: string
}

export default function StatusBar({
  connectionStatus = 'connected',
  storyboardProgress = { completed: 0, total: 0 },
  tasks = { imagesGenerating: 0, videosReady: 0 },
  storage = '0GB',
  version = 'v0.4.1',
  landingMode = false,
  children,
  className
}: StatusBarProps) {
  const isConnected = connectionStatus === 'connected'
  const hasIssues = connectionStatus === 'issues'

  if (landingMode) {
    return (
      <footer
        className={`${styles.statusbar} ${className || ''}`}
        role="contentinfo"
        aria-label="Status bar"
      >
        <div className={styles.section}>
          <StatusDot status="success" />
          <span>AI 服务正常</span>
        </div>
        <div className={styles.section}>
          <StatusDot status="success" />
          <span>本地存储在线</span>
        </div>
        <div className={styles.section}>
          <span className={styles.version}>waoo {version}</span>
        </div>
        {children}
      </footer>
    )
  }

  return (
    <footer
      className={`${styles.statusbar} ${className || ''}`}
      role="contentinfo"
      aria-label="Status bar"
    >
      {/* Left: Storyboard Progress */}
      <div className={styles.section}>
        <StatusDot status="success" />
        <span>分镜进度 {storyboardProgress.completed}/{storyboardProgress.total} 已完成</span>
      </div>

      {/* Center: Task Status */}
      <div className={styles.section}>
        <StatusDot status="warning" pulse={tasks.imagesGenerating > 0} />
        <span>图片生成中 {tasks.imagesGenerating} | 视频就绪 {tasks.videosReady}</span>
      </div>

      {/* Right: Storage + Online Status + Version */}
      <div className={styles.section}>
        <span>存储 {storage}</span>
        <span className={styles.statusItem}>
          <StatusDot status={isConnected ? 'success' : hasIssues ? 'warning' : 'error'} />
          <span>{isConnected ? '在线' : hasIssues ? '连接异常' : '离线'}</span>
        </span>
        <span className={styles.version}>{version}</span>
      </div>

      {children}
    </footer>
  )
}

interface StatusDotProps {
  status: 'success' | 'warning' | 'error'
  pulse?: boolean
}

function StatusDot({ status, pulse = false }: StatusDotProps) {
  const dotClass = `${styles.dot} ${
    status === 'success' ? styles.dotSuccess :
    status === 'warning' ? styles.dotWarning :
    styles.dotError
  } ${pulse ? styles.pulse : ''}`

  return (
    <span className={dotClass} aria-hidden="true" />
  )
}
