'use client'

import { AppIcon } from '@/components/ui/icons'
import styles from './TitleBar.module.css'

export interface TitleBarProps {
  /** Name of the current project to display */
  projectName?: string
  /** Callback when notification button is clicked */
  onNotificationClick?: () => void
  /** Callback when settings button is clicked */
  onSettingsClick?: () => void
  /** Additional CSS class names */
  className?: string
}

export default function TitleBar({
  projectName,
  onNotificationClick: _onNotificationClick,
  onSettingsClick: _onSettingsClick,
  className,
}: TitleBarProps) {
  const displayName = projectName || ''

  return (
    <header className={`${styles.titlebar} ${className || ''}`}>
      {/* Left: macOS Traffic Lights + Logo + Project Name */}
      <div className={styles.titlebarLeft}>
        <div className={styles.trafficLights}>
          <WindowButton variant="close" label="Close" />
          <WindowButton variant="minimize" label="Minimize" />
          <WindowButton variant="maximize" label="Maximize" />
        </div>
        <Logo />
        <span className={styles.titlebarProject}>
          waoo
          {displayName && <strong>{displayName}</strong>}
        </span>
      </div>
    </header>
  )
}

function Logo() {
  return (
    <div className={styles.logo}>
      <AppIcon name="video" className="w-3 h-3 text-white" />
    </div>
  )
}

interface WindowButtonProps {
  variant: 'close' | 'minimize' | 'maximize'
  label: string
}

function WindowButton({ variant, label }: WindowButtonProps) {
  const colorMap = {
    close: styles.trafficLightClose,
    minimize: styles.trafficLightMinimize,
    maximize: styles.trafficLightMaximize,
  }

  return (
    <button
      className={`${styles.trafficLight} ${colorMap[variant]}`}
      aria-label={label}
      tabIndex={-1}
    />
  )
}
