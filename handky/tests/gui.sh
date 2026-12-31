#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export QT_QPA_PLATFORM=offscreen
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
export XDG_RUNTIME_DIR="$work" HOME="$work"
for suite in surface tools_ui importar_motor install_desktop desktop_ui; do
    echo "== $suite =="
    /usr/bin/python3 -B "tests/$suite.py"
done
echo "FRANKY · Handky 0.3.0 · ESCRITORIO PASS"
