'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import ApiConfigTab from '@/app/[locale]/profile/components/ApiConfigTab'
import styles from './DesktopSettingsView.module.css'

type SettingsTab = 'general' | 'api' | 'models' | 'storage' | 'appearance' | 'shortcuts' | 'about'

interface NavItem {
  id: SettingsTab
  labelKey: string
  icon: React.ReactNode
}

// Inline SVG icons matching the prototype exactly
const IconGeneral = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <rect x="2" y="3" width="20" height="14" rx="2"/>
    <line x1="8" y1="21" x2="16" y2="21"/>
    <line x1="12" y1="17" x2="12" y2="21"/>
  </svg>
)

const IconApi = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
)

const IconModels = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2z"/>
    <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2z"/>
  </svg>
)

const IconStorage = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <ellipse cx="12" cy="5" rx="9" ry="3"/>
    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
  </svg>
)

const IconAppearance = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <circle cx="13.5" cy="6.5" r="2.5"/>
    <circle cx="19" cy="17" r="2"/>
    <circle cx="6" cy="12" r="3"/>
    <path d="M12 6.5V12l3.5 5"/>
  </svg>
)

const IconShortcuts = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <path d="M6 8h.001"/><path d="M10 8h.001"/><path d="M14 8h.001"/><path d="M18 8h.001"/>
    <path d="M8 12h.001"/><path d="M12 12h.001"/><path d="M16 12h.001"/>
    <path d="M7 16h10"/>
  </svg>
)

const IconAbout = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" width={18} height={18}>
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="16" x2="12" y2="12"/>
    <line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
)

interface DesktopSettingsViewProps {
  className?: string
}

export default function DesktopSettingsView({ className }: DesktopSettingsViewProps) {
  const t = useTranslations('profile')
  const tw = useTranslations('workspace')
  const [activeTab, setActiveTab] = useState<SettingsTab>('api')

  const navItems: NavItem[] = [
    { id: 'general', labelKey: '通用', icon: <IconGeneral /> },
    { id: 'api', labelKey: t('apiConfig'), icon: <IconApi /> },
    { id: 'models', labelKey: '模型管理', icon: <IconModels /> },
    { id: 'storage', labelKey: '存储管理', icon: <IconStorage /> },
    { id: 'appearance', labelKey: '外观', icon: <IconAppearance /> },
    { id: 'shortcuts', labelKey: '快捷键', icon: <IconShortcuts /> },
    { id: 'about', labelKey: '关于', icon: <IconAbout /> },
  ]

  return (
    <div className={`${styles.wrapper} ${className || ''}`}>
      {/* Left settings navigation */}
      <nav className={styles.nav}>
        <h2 className={styles.navTitle}>{tw('nav.settings')}</h2>
        <div className={styles.navGroup}>
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`${styles.navItem} ${activeTab === item.id ? styles.active : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span className={styles.navItemIcon}>{item.icon}</span>
              <span>{item.labelKey}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Right content area */}
      <div className={styles.content}>
        {activeTab === 'api' && (
          <>
            <div className={styles.contentHeader}>
              <h1 className={styles.pageTitle}>API 配置</h1>
              <p className={styles.pageDesc}>配置你的 AI 服务密钥，管理可用模型</p>
            </div>
            <ApiConfigTab />
          </>
        )}
        {activeTab !== 'api' && (
          <div className={styles.contentHeader}>
            <h1 className={styles.pageTitle}>
              {navItems.find((i) => i.id === activeTab)?.labelKey}
            </h1>
            <p className={styles.pageDesc}>此功能正在建设中</p>
          </div>
        )}
      </div>
    </div>
  )
}
