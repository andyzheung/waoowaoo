'use client'

import { useState, createContext, useContext, ReactNode } from 'react'
import TitleBar from './TitleBar'
import StatusBar from './StatusBar'
import Sidebar from './Sidebar'
import PropsPanel from './PropsPanel'
import DesktopSettingsView from './DesktopSettingsView'
import styles from './AppShell.module.css'

// Context for workspace state
interface WorkspaceContextValue {
  sidebarCollapsed: boolean
  toggleSidebar: () => void
  propsPanelHidden: boolean
  togglePropsPanel: () => void
  activeStage: string
  setActiveStage: (stage: string) => void
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) throw new Error('useWorkspace must be used within AppShell')
  return ctx
}

interface AppShellProps {
  children: ReactNode
  projectName?: string
  hidePropsPanel?: boolean
  propsPanelContent?: ReactNode
  statusBarProps?: React.ComponentProps<typeof StatusBar>
  className?: string
}

export default function AppShell({
  children,
  projectName,
  hidePropsPanel,
  propsPanelContent,
  statusBarProps,
  className,
}: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true)
  const [propsPanelHidden, setPropsPanelHidden] = useState(hidePropsPanel ?? false)
  const [activeStage, setActiveStage] = useState('storyboard')

  const toggleSidebar = () => setSidebarCollapsed((v) => !v)
  const togglePropsPanel = () => setPropsPanelHidden((v) => !v)

  const contextValue: WorkspaceContextValue = {
    sidebarCollapsed,
    toggleSidebar,
    propsPanelHidden,
    togglePropsPanel,
    activeStage,
    setActiveStage,
  }

  // 设置页面始终隐藏 PropsPanel
  const shouldHideProps = propsPanelHidden || activeStage === 'settings'

  const shellClasses = [
    styles.shell,
    shouldHideProps && styles['shell--no-props'],
    !sidebarCollapsed && styles['shell--sidebar-expanded'],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <WorkspaceContext.Provider value={contextValue}>
      <div className={shellClasses} data-theme="dark">
        {/* TitleBar */}
        <TitleBar projectName={projectName} className={styles.titlebar} />

        {/* Sidebar */}
        <Sidebar className={styles.sidebar} />

        {/* Main Content */}
        <main className={styles.main}>
          {activeStage === 'settings' ? <DesktopSettingsView /> : children}
        </main>

        {/* Props Panel */}
        {!shouldHideProps && (
          <aside className={styles.props}>
            {propsPanelContent || <PropsPanel />}
          </aside>
        )}

        {/* StatusBar */}
        <StatusBar {...statusBarProps} className={styles.statusbar} />
      </div>
    </WorkspaceContext.Provider>
  )
}
