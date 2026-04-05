/**
 * 主题 Hook
 * 支持 'light' | 'dark' | 'system' 三种模式
 * 持久化到 localStorage
 * Tauri 环境默认暗色主题，Web 环境默认亮色主题
 */

import { useEffect, useState, useCallback } from 'react';
import { isTauriEnvironment } from '@/custom/tauri/platform';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'waoowaoo-theme';

/**
 * 获取系统主题偏好
 */
function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * 获取默认主题
 * Tauri 环境默认暗色，Web 环境默认亮色
 */
function getDefaultTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  return isTauriEnvironment() ? 'dark' : 'light';
}

/**
 * 解析主题为实际值
 */
function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

/**
 * 应用主题到 DOM
 */
function applyThemeToDOM(resolvedTheme: ResolvedTheme): void {
  const root = document.documentElement;

  // 移除旧主题类
  root.classList.remove('light', 'dark');
  // 添加新主题类
  root.classList.add(resolvedTheme);
  // 设置 data-theme 属性
  root.setAttribute('data-theme', resolvedTheme);
}

/**
 * 主题 Hook
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light';

    // 从 localStorage 读取
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
    if (stored && ['light', 'dark', 'system'].includes(stored)) {
      return stored;
    }

    return getDefaultTheme();
  });

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(theme)
  );

  // 设置主题
  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
  }, []);

  // 切换主题（light -> dark -> system -> light）
  const toggleTheme = useCallback(() => {
    const nextTheme: Theme = theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light';
    setTheme(nextTheme);
  }, [theme, setTheme]);

  // 监听系统主题变化
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleChange = () => {
      if (theme === 'system') {
        setResolvedTheme(getSystemTheme());
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // 应用主题变化
  useEffect(() => {
    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);
    applyThemeToDOM(resolved);
  }, [theme]);

  return {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    isDark: resolvedTheme === 'dark',
    isLight: resolvedTheme === 'light',
  };
}

export default useTheme;
