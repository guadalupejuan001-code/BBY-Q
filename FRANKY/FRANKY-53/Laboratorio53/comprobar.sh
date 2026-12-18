#!/usr/bin/env bash
# Desde el ZIP. Las revisiones instrumentadas escriben solo en hogares temporales.
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
sha256sum --check --quiet SHA256SUMS
sha256sum --check --quiet Pruebas53/congelado.sha256
bash Laboratorio53/general.sh
for k in privacidad continuidad cortes respaldo diario;do
    python3 -B "Laboratorio53/$k.py" >"Pruebas53/$k.json"
done
python3 -B Laboratorio53/sensor-ejemplo.py >Pruebas53/sensor.json
node codigo37/pruebas/paridad.mjs >Pruebas53/paridad.json
node Laboratorio53/encuentros.mjs >Pruebas53/encuentros.json
node Laboratorio53/regresion.mjs >Pruebas53/regresion.json
for k in conocido reserva53 historias final53;do
    node Laboratorio53/chat.mjs "$k" > "Pruebas53/$k.json"
done
python3 -B Laboratorio53/informe.py >FRANKY-53-Resultados.html
