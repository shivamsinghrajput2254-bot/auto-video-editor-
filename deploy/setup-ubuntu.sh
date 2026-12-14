#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$APP_DIR"

echo "==> Updating apt package index..."
sudo apt-get update -y

echo "==> Installing base build tools, ffmpeg, git, cmake, curl, nginx..."
sudo apt-get install -y git build-essential cmake curl nginx ca-certificates

# Install Node.js 20 if missing or major version < 20
NEED_NODE=1
if command -v node >/dev/null 2>&1; then
  NODE_MAJOR="$(node -v | sed -E 's/^v([0-9]+).*/\1/')"
  if [ "${NODE_MAJOR:-0}" -ge 20 ]; then
    NEED_NODE=0
    echo "==> Node.js $(node -v) already installed."
  fi
fi

if [ "$NEED_NODE" -eq 1 ]; then
  echo "==> Installing Node.js 20 LTS..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt-get install -y nodejs
fi

echo "==> Installing Remotion Chromium dependencies..."
ALSA_PKG="libasound2"
if apt-cache show libasound2t64 >/dev/null 2>&1; then
  ALSA_PKG="libasound2t64"
fi

sudo apt-get install -y \
  libnss3 \
  libdbus-1-3 \
  libatk1.0-0 \
  libatk-bridge2.0-0 \
  libcups2 \
  libdrm2 \
  libxkbcommon0 \
  libxcomposite1 \
  libxdamage1 \
  libxfixes3 \
  libxrandr2 \
  libgbm1 \
  libpango-1.0-0 \
  libcairo2 \
  "$ALSA_PKG"

if ! command -v pm2 >/dev/null 2>&1; then
  echo "==> Installing PM2 globally..."
  sudo npm install -g pm2
fi

echo "==> Installing npm dependencies..."
npm install

echo "==> Building whisper.cpp and downloading multilingual Whisper model..."
npm run setup:whisper

echo "==> Building frontend dist/..."
npm run build

echo "==> Starting AutoEdit Studio with PM2..."
pm2 startOrReload ecosystem.config.cjs
pm2 save

echo ""
echo "Setup complete! Server is running on port 3456."
echo "Optional: run 'pm2 startup' (and copy/paste the command it prints) so PM2 starts on reboot."
