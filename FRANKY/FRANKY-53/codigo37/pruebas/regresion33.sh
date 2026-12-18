#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
out=../Pruebas33
mkdir -p "$out"
bash -n ../REVERSE-33.sh
node pruebas/paridad.mjs > "$out/paridad.json"
node pruebas/validar14.mjs > "$out/inversa.json"
node pruebas/aprendizaje14.mjs > "$out/ejercicios.json"
python3 pruebas/r48.py .. > "$out/tomografia.json"
python3 pruebas/reserva48.py > "$out/reserva48.json"
python3 pruebas/arranque.py ../REVERSE-33.sh > "$out/arranque.json"
python3 pruebas/recuperar13.py ../REVERSE-32.sh ../REVERSE-33.sh > "$out/migracion.json"
python3 pruebas/artefactos14.py > "$out/artefactos.json"
sha256sum ../REVERSE-33.sh
echo REGRESION_33_OK
