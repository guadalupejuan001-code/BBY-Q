#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ -f SHA256SUMS ]]; then sha256sum -c --quiet SHA256SUMS; else python3 importar_motor.py --check; fi
echo 'Archivos de FRANKY verificados'
