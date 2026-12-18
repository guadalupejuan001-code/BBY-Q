#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
out=../Evidencia15
mkdir -p "$out"
node --test pruebas/base/*.test.mjs pruebas/*.test.mjs app/observa/*.test.mjs > "$out/nodo.txt"
tail -8 "$out/nodo.txt"
python3 pruebas/transferencia15.py
python3 pruebas/genesis15.py
python3 pruebas/induccion15.py
python3 pruebas/induccion15.py 151504
python3 pruebas/induccion15.py 152217
python3 pruebas/instalacion15.py "$@" > "$out/repetir-instalacion.json"
if [[ $# == 2 ]];then mv "$out/repetir-instalacion.json" "$out/instalacion.json";fi
