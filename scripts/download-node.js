#!/usr/bin/env node
/**
 * Download Node.js Runtime for Tauri Sidecar
 *
 * 下载 Node.js 二进制文件，用于打包 Sidecar
 */

const https = require('https')
const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

// Node.js 版本
const NODE_VERSION = '22.12.0'

// 平台映射
const PLATFORMS = {
  'darwin-arm64': {
    url: `https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-darwin-arm64.tar.gz`,
    binPath: 'node-v{version}-darwin-arm64/bin/node',
    outputName: 'node-server-aarch64-apple-darwin',
  },
  'darwin-x64': {
    url: `https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-darwin-x64.tar.gz`,
    binPath: 'node-v{version}-darwin-x64/bin/node',
    outputName: 'node-server-x86_64-apple-darwin',
  },
  'win32-x64': {
    url: `https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-win-x64.zip`,
    binPath: 'node-v{version}-win-x64/node.exe',
    outputName: 'node-server-x86_64-pc-windows-msvc.exe',
  },
  'linux-x64': {
    url: `https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-x64.tar.gz`,
    binPath: 'node-v{version}-linux-x64/bin/node',
    outputName: 'node-server-x86_64-unknown-linux-gnu',
  },
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    console.log(`Downloading: ${url}`)
    const file = fs.createWriteStream(dest)

    const request = (url) => {
      https.get(url, (response) => {
        if (response.statusCode === 302 || response.statusCode === 301) {
          request(response.headers.location)
          return
        }

        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}`))
          return
        }

        response.pipe(file)
        file.on('finish', () => {
          file.close()
          resolve()
        })
      }).on('error', reject)
    }

    request(url)
  })
}

function extractArchive(archivePath, destDir, isZip) {
  console.log(`Extracting: ${archivePath}`)

  if (isZip) {
    // Windows 使用 unzip (macOS/Linux) 或 PowerShell
    if (process.platform === 'win32') {
      execSync(`powershell -Command "Expand-Archive -Path '${archivePath}' -DestinationPath '${destDir}'"`, { stdio: 'inherit' })
    } else {
      execSync(`unzip -o "${archivePath}" -d "${destDir}"`, { stdio: 'inherit' })
    }
  } else {
    // tar.gz
    execSync(`tar -xzf "${archivePath}" -C "${destDir}"`, { stdio: 'inherit' })
  }
}

async function downloadNodeForPlatform(platform) {
  const config = PLATFORMS[platform]
  if (!config) {
    throw new Error(`Unknown platform: ${platform}`)
  }

  const binariesDir = path.join(__dirname, '..', 'src-tauri', 'binaries')
  fs.mkdirSync(binariesDir, { recursive: true })

  const tempDir = path.join(__dirname, '..', '.temp-node-download')
  fs.mkdirSync(tempDir, { recursive: true })

  const isZip = config.url.endsWith('.zip')
  const archiveExt = isZip ? 'zip' : 'tar.gz'
  const archivePath = path.join(tempDir, `node-${platform}.${archiveExt}`)

  // 下载
  await downloadFile(config.url, archivePath)

  // 解压
  extractArchive(archivePath, tempDir, isZip)

  // 查找 Node 二进制
  const binPath = config.binPath.replace('{version}', `v${NODE_VERSION}`)
  const nodeBinary = path.join(tempDir, binPath)

  if (!fs.existsSync(nodeBinary)) {
    throw new Error(`Node binary not found at: ${nodeBinary}`)
  }

  // 复制到 binaries 目录
  const outputPath = path.join(binariesDir, config.outputName)
  fs.copyFileSync(nodeBinary, outputPath)

  // 设置可执行权限 (Unix)
  if (process.platform !== 'win32') {
    fs.chmodSync(outputPath, 0o755)
  }

  console.log(`✅ Downloaded: ${outputPath}`)

  // 清理临时文件
  fs.rmSync(tempDir, { recursive: true, force: true })
}

// 主函数
async function main() {
  const targetPlatform = process.argv[2]

  if (targetPlatform) {
    await downloadNodeForPlatform(targetPlatform)
  } else {
    // 下载当前平台
    const currentPlatform = `${process.platform}-${process.arch}`
    await downloadNodeForPlatform(currentPlatform)
  }

  console.log('\n✅ Node.js runtime download complete!')
}

main().catch((err) => {
  console.error('❌ Error:', err.message)
  process.exit(1)
})
