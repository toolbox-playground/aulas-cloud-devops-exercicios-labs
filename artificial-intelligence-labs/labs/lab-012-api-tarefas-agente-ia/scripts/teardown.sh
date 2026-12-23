#!/usr/bin/env bash
# Remove app/.
set -euo pipefail
LAB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$LAB_DIR/app"
echo " OK app/ removida."
