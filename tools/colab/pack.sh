#!/usr/bin/env bash
# bash tools/colab/pack.sh <film> [film...]: pack what a Google Colab machine needs to render these films into
# out/colab/kit.tgz. Only the named films go in (the kit loads every film it finds, and each needs its own fonts).
set -euo pipefail
cd "$(dirname "$0")/../.."
[ $# -gt 0 ] || { echo "Name at least one film: bash tools/colab/pack.sh hourfold"; exit 1; }
paths=(src tools templates tests docs .agents AGENTS.md assets/fonts assets/photos package.json package-lock.json tsconfig.json)
for f in "$@"; do
  [ -f "films/$f/index.ts" ] || { echo "There is no film \"$f\" in films/."; exit 1; }
  [ -d "public/$f" ] || { echo "public/$f is missing. Run the film's sound and assets first."; exit 1; }
  paths+=("films/$f" "public/$f")
done
mkdir -p out/colab
tar --exclude='__pycache__' --exclude='.env*' --exclude='*.blend' --exclude='films/*/public' --exclude='docs/media' -czf out/colab/kit.tgz "${paths[@]}"
ls -l out/colab/kit.tgz
echo "Next: upload it to /content on Colab and follow \"On Google Colab\" in docs/09-master-deliver.md."
