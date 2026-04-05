import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n.ts');

const isDesktopMode = process.env.APP_MODE === 'desktop';

const nextConfig: NextConfig = {
  // 已删除 ignoreBuildErrors / ignoreDuringBuilds，构建保持严格门禁
  // Next 15 的 allowedDevOrigins 是顶层配置，不属于 experimental
  allowedDevOrigins: [
    'http://192.168.31.218:3000',
    'http://192.168.31.*:3000',
  ],

  // 将 APP_MODE 暴露给客户端，支持浏览器调试桌面模式
  env: {
    NEXT_PUBLIC_APP_MODE: process.env.APP_MODE || 'web',
  },

  // 桌面模式使用 standalone 输出
  ...(isDesktopMode && {
    output: 'standalone',
    experimental: {
      // 需要优化图片处理
      optimizePackageImports: ['@prisma/client', 'lucide-react'],
    },
  }),
};

export default withNextIntl(nextConfig);
