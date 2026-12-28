#!/usr/bin/env bash
# Runs on a Google Colab GPU machine, from the unpacked kit: bash tools/colab/setup.sh
# Installs Node, tells Linux where NVIDIA's EGL driver is, and leaves the rest to tools/cloud/setup.sh.
# Without that driver Chrome has no GPU: shaders draw on the processor or not at all.
set -euo pipefail
cd "$(dirname "$0")/../.."
NODE=v22.23.2
if [ "$(node --version 2>/dev/null)" != "$NODE" ]; then
  curl -fsSL "https://nodejs.org/dist/$NODE/node-$NODE-linux-x64.tar.xz" -o /tmp/node.tar.xz
  tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1
fi
mkdir -p /usr/share/glvnd/egl_vendor.d
echo '{"file_format_version":"1.0.0","ICD":{"library_path":"libEGL_nvidia.so.0"}}' > /usr/share/glvnd/egl_vendor.d/10_nvidia.json
bash tools/cloud/setup.sh
node tools/cli/scan.mjs
echo "Ready. Render with: LAUNCH_GL=angle-egl npm run master -- <film> --scale 1 --fps 60 --concurrency 9"
