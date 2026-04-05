/**
 * 主题切换按钮组件
 * 使用 Sun/Moon/Monitor 图标
 * 显示当前主题状态
 */

'use client';

import { useTheme, Theme } from '@/hooks/useTheme';
import { AppIcon } from '@/components/ui/icons';

const themeConfig: Record<Theme, { icon: 'sun' | 'moon' | 'monitor'; label: string }> = {
  light: { icon: 'sun', label: '亮色主题' },
  dark: { icon: 'moon', label: '暗色主题' },
  system: { icon: 'monitor', label: '跟随系统' },
};

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
  variant?: 'icon' | 'button' | 'dropdown';
}

export function ThemeToggle({
  className = '',
  showLabel = false,
  variant = 'icon',
}: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();

  const currentConfig = themeConfig[theme];
  const iconName = currentConfig.icon;

  if (variant === 'dropdown') {
    return (
      <div className={`relative ${className}`}>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value as Theme)}
          className="appearance-none bg-transparent border border-[var(--glass-stroke-base)] rounded-lg px-3 py-2 pr-8 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--glass-accent-from)] transition-colors"
        >
          <option value="light">亮色</option>
          <option value="dark">暗色</option>
          <option value="system">跟随系统</option>
        </select>
        <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
          <AppIcon name={iconName} className="w-4 h-4 text-[var(--glass-text-secondary)]" />
        </div>
      </div>
    );
  }

  if (variant === 'button') {
    return (
      <button
        onClick={toggleTheme}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--glass-bg-surface)] border border-[var(--glass-stroke-base)] hover:bg-[var(--glass-bg-surface-strong)] transition-all duration-200 ${className}`}
        title={currentConfig.label}
      >
        <AppIcon name={iconName} className="w-4 h-4" />
        {showLabel && <span className="text-sm">{currentConfig.label}</span>}
      </button>
    );
  }

  // 默认图标模式
  return (
    <button
      onClick={toggleTheme}
      className={`p-2 rounded-lg hover:bg-[var(--glass-bg-surface-strong)] transition-all duration-200 ${className}`}
      title={`${currentConfig.label} (当前: ${resolvedTheme === 'dark' ? '暗色' : '亮色'})`}
      aria-label={currentConfig.label}
    >
      <AppIcon name={iconName} className="w-5 h-5 text-[var(--glass-text-secondary)]" />
    </button>
  );
}

export default ThemeToggle;
