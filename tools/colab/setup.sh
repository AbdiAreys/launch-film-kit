#!/usr/bin/env bash
# Runs on a Google Colab GPU machine, from the unpacked kit: bash tools/colab/setup.sh
# Installs Node, the libraries headless Chrome needs and the kit's packages, and tells Linux where NVIDIA's EGL driver is.
# Without that last step Chrome has no GPU: shaders draw on the processor or not at all.
set -euo pipefail
cd "$(dirname "$0")/../.."
NODE=v22.23.2
if [ "$(node --version 2>/dev/null)" != "$NODE" ]; then
  curl -fsSL "https://nodejs.org/dist/$NODE/node-$NODE-linux-x64.tar.xz" -o /tmp/node.tar.xz
  tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1
fi
apt-get -qq update
apt-get -qq install -y libnss3 libdbus-1-3 libatk1.0-0 libgbm-dev libasound2-dev libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libatk-bridge2.0-0 libpango-1.0-0 libcairo2 libcups2
mkdir -p /usr/share/glvnd/egl_vendor.d
echo '{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}' > /usr/share/glvnd/egl_vendor.d/10_nvidia.json
npm ci --no-audit --no-fund
npx remotion browser ensure
node tools/cli/scan.mjs
echo "Ready. Render with: LAUNCH_GL=angle-egl npm run master -- <film> --scale 1 --fps 60 --concurrency 9"
