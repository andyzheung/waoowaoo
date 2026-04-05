/**
 * Tauri Platform Detection
 * 检测当前是否运行在 Tauri 桌面环境中
 */

import { useEffect, useState } from 'react';

// 扩展 Window 接口以包含 Tauri 全局变量
declare global {
  interface Window {
    __TAURI__?: unknown;
  }
}

/**
 * 检测是否在 Tauri 环境中运行
 * 优先检查 window.__TAURI__，回退到 NEXT_PUBLIC_APP_MODE 环境变量
 * 后者支持 dev:desktop 浏览器调试模式
 */
export function isTauriEnvironment(): boolean {
  if (typeof window !== 'undefined' && typeof window.__TAURI__ !== 'undefined') {
    return true;
  }
  if (process.env.NEXT_PUBLIC_APP_MODE === 'desktop') {
    return true;
  }
  return false;
}

/**
 * 编译时桌面模式常量（同步，无闪烁）
 * NEXT_PUBLIC_APP_MODE 在 next.config.ts 中从 APP_MODE 注入
 */
export const IS_DESKTOP_MODE = process.env.NEXT_PUBLIC_APP_MODE === 'desktop';

/**
 * React Hook: 检测 Tauri 环境
 * 首帧用 IS_DESKTOP_MODE 同步判断，避免 hydration 闪烁
 * 客户端挂载后再检测 window.__TAURI__
 */
export function useTauriDetect(): boolean {
  const [isTauri, setIsTauri] = useState(IS_DESKTOP_MODE);

  useEffect(() => {
    setIsTauri(isTauriEnvironment());
  }, []);

  return isTauri;
}

/**
 * 获取平台特定的配置
 */
export function getPlatformConfig() {
  return {
    isTauri: isTauriEnvironment(),
    isWeb: !isTauriEnvironment(),
    // Tauri 特定配置可以在这里扩展
  };
}
