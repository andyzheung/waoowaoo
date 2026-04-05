#!/usr/bin/env node
/**
 * Build Sidecar for Tauri Desktop App
 *
 * 打包 Next.js standalone + Node.js 运行时为 Sidecar
 */

const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const PROJECT_ROOT = path.resolve(__dirname, '..')
const STANDALONE_DIR = path.join(PROJECT_ROOT, '.next', 'standalone')
const BINARIES_DIR = path.join(PROJECT_ROOT, 'src-tauri', 'binaries')
const NODE_VERSION = '22.12.0'

// 确保目录存在
function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

// 复制目录
function copyDir(src, dest) {
  ensureDir(dest)
  const entries = fs.readdirSync(src, { withFileTypes: true })

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath)
    } else if (entry.isSymbolicLink()) {
      // 跳过符号链接
    } else {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

// 下载 Node.js（如果需要）
function downloadNodeIfMissing() {
  const binariesDir = BINARIES_DIR
  ensureDir(binariesDir)

  const currentPlatform = `${process.platform}-${process.arch}`
  const platformConfig = {
    'darwin-arm64': `node-server-aarch64-apple-darwin`,
    'darwin-x64': `node-server-x86_64-apple-darwin`,
    'win32-x64': `node-server-x86_64-pc-windows-msvc.exe`,
    'linux-x64': `node-server-x86_64-unknown-linux-gnu`,
  }[currentPlatform]

  if (!platformConfig) {
    throw new Error(`Unsupported platform: ${currentPlatform}`)
  }

  const nodeBinaryPath = path.join(binariesDir, platformConfig)

  if (!fs.existsSync(nodeBinaryPath)) {
    console.log(`📦 Downloading Node.js v${NODE_VERSION} for ${currentPlatform}...`)
    execSync(`node scripts/download-node.js`, {
      cwd: PROJECT_ROOT,
      stdio: 'inherit',
    })
  }

  return nodeBinaryPath
}

// 构建 Sidecar
function buildSidecar() {
  console.log('🔨 Building Sidecar...\n')

  // 1. 检查 standalone 是否存在
  if (!fs.existsSync(STANDALONE_DIR)) {
    console.error('❌ Next.js standalone build not found!')
    console.error('   Run: npm run build:desktop')
    process.exit(1)
  }

  // 2. 下载 Node.js
  const nodeBinary = downloadNodeIfMissing()
  console.log(`✅ Node.js binary: ${nodeBinary}\n`)

  // 3. 复制必要文件到 standalone 目录
  console.log('📁 Copying additional files...')

  // 复制 public 目录
  const publicDir = path.join(PROJECT_ROOT, 'public')
  const standalonePublicDir = path.join(STANDALONE_DIR, 'public')
  if (fs.existsSync(publicDir)) {
    copyDir(publicDir, standalonePublicDir)
    console.log('   ✓ public/')
  }

  // 复制 .next/static
  const staticDir = path.join(PROJECT_ROOT, '.next', 'static')
  const standaloneStaticDir = path.join(STANDALONE_DIR, '.next', 'static')
  if (fs.existsSync(staticDir)) {
    copyDir(staticDir, standaloneStaticDir)
    console.log('   ✓ .next/static/')
  }

  // 复制 prisma schema 和迁移
  const prismaDir = path.join(PROJECT_ROOT, 'prisma')
  const standalonePrismaDir = path.join(STANDALONE_DIR, 'prisma')
  if (fs.existsSync(prismaDir)) {
    copyDir(prismaDir, standalonePrismaDir)
    console.log('   ✓ prisma/')
  }

  // 复制环境配置
  const envExample = path.join(PROJECT_ROOT, '.env.tauri.example')
  const envTarget = path.join(STANDALONE_DIR, '.env')
  if (fs.existsSync(envExample) && !fs.existsSync(envTarget)) {
    fs.copyFileSync(envExample, envTarget)
    console.log('   ✓ .env')
  }

  // 4. 创建启动脚本
  console.log('\n📝 Creating startup script...')

  const startScript = `#!/bin/bash
# Sidecar startup script
set -e

# 设置环境变量
export APP_MODE=desktop
export NODE_ENV=production

# 获取脚本所在目录
DIR="$(cd "$(dirname "$0")" && pwd)"

# 启动 Next.js 服务器
exec "$DIR/../binaries/${path.basename(nodeBinary)}" "$DIR/server.js"
`

  const startScriptPath = path.join(STANDALONE_DIR, 'start.sh')
  fs.writeFileSync(startScriptPath, startScript, { mode: 0o755 })
  console.log(`   ✓ ${startScriptPath}`)

  // Windows 启动脚本
  const startScriptWin = `@echo off
REM Sidecar startup script

set APP_MODE=desktop
set NODE_ENV=production

%DIR%\\..\\binaries\\${path.basename(nodeBinary)} %DIR%\\server.js
`

  const startScriptWinPath = path.join(STANDALONE_DIR, 'start.cmd')
  fs.writeFileSync(startScriptWinPath, startScriptWin)
  console.log(`   ✓ ${startScriptWinPath}`)

  console.log('\n✅ Sidecar build complete!')
  console.log(`   Output: ${STANDALONE_DIR}`)
}

// 主函数
function main() {
  const command = process.argv[2]

  if (command === 'download-node') {
    downloadNodeIfMissing()
  } else {
    buildSidecar()
  }
}

main()
