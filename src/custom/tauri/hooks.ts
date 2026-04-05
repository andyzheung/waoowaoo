/**
 * Tauri React Hooks
 * 提供在 React 组件中使用的 Tauri 相关 Hooks
 */

import { useEffect, useState } from 'react'
import { isTauriEnvironment } from './platform'

export function useTauriEnvironment() {
  const [isTauri, setIsTauri] = useState(false)

  useEffect(() => {
    setIsTauri(isTauriEnvironment())
  }, [])

  return isTauri
}

export function useAppVersion() {
  const [version, setVersion] = useState<string>('')

  useEffect(() => {
    if (!isTauriEnvironment()) {
      setVersion('web')
      return
    }

    import('@tauri-apps/api/app').then(({ getVersion }) => {
      getVersion().then(setVersion)
    })
  }, [])

  return version
}
