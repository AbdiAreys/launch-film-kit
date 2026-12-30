#!/usr/bin/env bash
# Makes a bare Linux machine ready to make films, as root: bash tools/cloud/setup.sh
# Adds ffmpeg, uv and the libraries headless Chrome needs where they are missing, then the kit's packages, then runs doctor.
set -euo pipefail
cd "$(dirname "$0")/../.."
apt-get -qq update || echo "Some package lists could not be read; going on with the others."
apt-get -qq install -y ffmpeg libnss3 libdbus-1-3 libatk1.0-0 libgbm1 libasound2-dev libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2 > /dev/null
command -v uv > /dev/null || pip install -q --break-system-packages uv
[ -d node_modules/@remotion/renderer ] || npm ci --no-audit --no-fund
npm run doctor
