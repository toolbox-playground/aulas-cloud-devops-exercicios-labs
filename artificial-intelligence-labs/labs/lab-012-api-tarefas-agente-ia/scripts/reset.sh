#!/usr/bin/env bash
# Descarta app/ e cria de novo a partir do starter.
set -euo pipefail
LAB_DIR="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$LAB_DIR/app"
bash "$LAB_DIR/scripts/setup.sh"
