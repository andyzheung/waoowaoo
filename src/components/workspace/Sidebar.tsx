'use client'

import { useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { AppIcon } from '@/components/ui/icons'
import { useWorkspace } from './AppShell'
import styles from './Sidebar.module.css'

interface SidebarProps {
  className?: string
}

export default function Sidebar({ className }: SidebarProps) {
  const t = useTranslations('workspace')
  const router = useRouter()
  const pathname = usePathname()
  const { sidebarCollapsed, setActiveStage, activeStage } = useWorkspace()

  // Strip locale prefix (e.g. /en, /zh) to get the bare path
  const path = (pathname || '/').replace(/^\/[a-z]{2}(\/|$)/, '/').replace(/\/$/, '') || '/'

  const getActiveId = () => {
    // 设置页面由 activeStage 控制，不依赖路径
    if (activeStage === 'settings') return 'settings'
    if (path.startsWith('/workspace/asset-hub')) return 'assets'
    if (path.startsWith('/workspace')) return 'workspace'
    return 'home'
  }
  const activeId = getActiveId()

  const navItems = [
    { id: 'home', icon: 'home' as const, label: t('nav.home'), path: '/' },
    { id: 'workspace', icon: 'monitor' as const, label: t('nav.workspace'), path: '/workspace' },
    { id: 'assets', icon: 'folderOpen' as const, label: t('nav.assets'), path: '/workspace/asset-hub' },
    { id: 'settings', icon: 'settingsHex' as const, label: t('nav.settings'), path: '/profile' },
  ]

  const handleNav = (item: typeof navItems[number]) => {
    setActiveStage(item.id)
    // 设置页面在 AppShell 内渲染，不做页面跳转
    if (item.id === 'settings') return
    // 仅精确匹配当前路径时才跳过导航
    if (path === item.path) return
    router.push({ pathname: item.path as '/' })
  }

  return (
    <nav className={`${styles.sidebar} ${sidebarCollapsed ? '' : styles.expanded} ${className || ''}`}>
      <div className={styles.nav}>
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleNav(item)}
            className={`${styles.navItem} ${activeId === item.id ? styles.active : ''}`}
            title={item.label}
          >
            <span className={styles.icon}>
              <AppIcon name={item.icon} className="w-5 h-5" />
            </span>
            {!sidebarCollapsed && <span className={styles.label}>{item.label}</span>}
          </button>
        ))}
      </div>

      <div className={styles.bottom}>
        <div className={styles.avatar} title="User">W</div>
      </div>
    </nav>
  )
}
