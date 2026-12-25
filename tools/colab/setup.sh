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
LIBS="libnss3 libdbus-1-3 libgbm-dev libasound2-dev libxrandr2 libxkbcommon-dev libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2"
# From Ubuntu 24.04 on, three of them have a new name
for lib in libatk1.0-0 libatk-bridge2.0-0 libcups2; do
  if [ -n "$(apt-cache policy "${lib}t64" 2>/dev/null | grep Candidate | grep -v none)" ]; then LIBS="$LIBS ${lib}t64"; else LIBS="$LIBS $lib"; fi
done
apt-get -qq install -y $LIBS
mkdir -p /usr/share/glvnd/egl_vendor.d
echo '{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}' > /usr/share/glvnd/egl_vendor.d/10_nvidia.json
npm ci --no-audit --no-fund
npx remotion browser ensure
node tools/cli/scan.mjs
echo "Ready. Render with: LAUNCH_GL=angle-egl npm run master -- <film> --scale 1 --fps 60 --concurrency 9"
