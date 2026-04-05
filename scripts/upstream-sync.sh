#!/bin/bash
set -e

echo "🔄 Syncing upstream changes..."

# 确保 upstream remote 存在
if ! git remote | grep -q "^upstream$"; then
  echo "Adding upstream remote..."
  git remote add upstream https://github.com/UPSTREAM_ORG/UPSTREAM_REPO.git
fi

# Fetch upstream
git fetch upstream

# 更新镜像分支
git checkout upstream-sync 2>/dev/null || git checkout -b upstream-sync upstream/main
git reset --hard upstream/main
git push origin upstream-sync --force-with-lease

# 切回 dev 并合并
git checkout dev
git merge upstream-sync --no-ff || {
  echo "❌ Merge conflicts detected. Please resolve manually."
  exit 1
}

# 重新安装依赖
npm install
npx prisma generate

# 验证构建
npm run typecheck
npm run build

echo "✅ Upstream sync complete!"
