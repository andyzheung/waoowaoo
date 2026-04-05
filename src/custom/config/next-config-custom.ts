import type { NextConfig } from 'next'

export function applyCustomConfig(base: NextConfig): NextConfig {
  const isDesktopMode = process.env.APP_MODE === 'desktop'

  return {
    ...base,
    ...(isDesktopMode && {
      output: 'standalone',
      experimental: {
        ...base.experimental,
        optimizePackageImports: [
          ...(base.experimental?.optimizePackageImports || []),
          '@prisma/client',
          'lucide-react',
        ],
      },
    }),
  }
}
