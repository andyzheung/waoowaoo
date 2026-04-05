'use client'

import { ReactNode, useEffect, useState } from 'react'
import { useTauriDetect } from '@custom/tauri/platform'

interface LayoutAdapterProps {
  children: ReactNode
}

export function CustomLayoutAdapter({ children }: LayoutAdapterProps) {
  const isTauri = useTauriDetect()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // SSR 期间不渲染额外内容
  if (!mounted) {
    return <>{children}</>
  }

  return (
    <div className="custom-layout-root" data-platform={isTauri ? 'tauri' : 'web'}>
      {isTauri && (
        // Tauri 特定的标题栏或其他 UI
        <div className="custom-titlebar" />
      )}
      {children}
    </div>
  )
}
