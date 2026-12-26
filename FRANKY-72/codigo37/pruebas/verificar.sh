#!/usr/bin/env bash
# Verificación de FRANKY 70 en Linux con perfiles temporales.
# Acepta cero o más rutas a instaladores de versiones anteriores.
set -euo pipefail
declare -A previos=()
for instalador in "$@";do
  if [[ ! -f "$instalador" || ! -r "$instalador" ]];then
    printf 'No pude leer el instalador %s\n' "$instalador" >&2
    exit 2
  fi
  if [[ ! "${instalador##*/}" =~ ^FRANKY-(3[5-9]|40|40-Experimentos|4[1-9]|5[0123456789]|60|61|62|63|64|65|66|67|68|69)\.sh$ ]];then
    printf 'Usa el nombre original del instalador de las ediciones 35 a 69, incluida 40-Experimentos. Recibí %s\n' "$instalador" >&2
    exit 2
  fi
  ed=${BASH_REMATCH[1]}
  if [[ -n "${previos[$ed]:-}" ]];then
    printf 'La edición %s ya se indicó.\n' "$ed" >&2
    exit 2
  fi
  previos[$ed]=$(realpath "$instalador")
done
cd "$(dirname "$0")/.."
export PYTHONDONTWRITEBYTECODE=1
unset PYTHONOPTIMIZE
out="$(mktemp -d "$PWD/../verificacion70.XXXXXXXX")"
printf 'Informes de esta ejecución en %s\n' "$out"
nuevo=../FRANKY-70.sh
if [[ ! -f "$nuevo" ]]; then python3 -B empaqueta.py; fi
bash -n "$nuevo"
sha256sum "$nuevo"
node ../Laboratorio54/entrenar.mjs --comprobar > "$out/pesos54.json"
python3 -B pruebas/distribucion40.py "$nuevo" > "$out/distribucion.json"
comparar=()
for ed in 38 39 40 40-Experimentos 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69;do
  if [[ -n "${previos[$ed]:-}" ]];then comparar+=("${previos[$ed]}");fi
done
python3 -B pruebas/adaptacion39.py "${comparar[@]}" "$nuevo" > "$out/adaptacion.json"
node --test --test-concurrency=4 --test-reporter=tap app/observa/*.test.mjs pruebas/base/*.test.mjs pruebas/*.test.mjs > "$out/general.log"
tail -n 9 "$out/general.log"
(
  cd ..
  shopt -s nullglob
  node --test --test-concurrency=3 --test-reporter=tap Laboratorio61/test-*.mjs Laboratorio62/*.test.mjs Laboratorio63/*.test.mjs Laboratorio64/*.test.mjs Laboratorio65/*.test.mjs Laboratorio65/test-*.mjs Laboratorio66/*.test.mjs Laboratorio66/test-*.mjs Laboratorio67/*.test.mjs Laboratorio67/test-*.mjs Laboratorio68/*.test.mjs Laboratorio68/test-*.mjs Laboratorio69/*.test.mjs Laboratorio69/test-*.mjs Laboratorio70/*.test.mjs Laboratorio70/test-*.mjs > "$out/modulos.tap"
)
tail -n 9 "$out/modulos.tap"
node pruebas/reserva37.mjs 20261216 > "$out/reserva.json"
cat "$out/reserva.json"
python3 -B pruebas/instalado37.py > "$out/instalado.json"
python3 -B pruebas/arranque.py "$nuevo" > "$out/arranque.json"
python3 -B ../Laboratorio70/rutas.py "$nuevo" > "$out/rutas.json"
python3 -B pruebas/sesion37.py > "$out/sesion.json"
for ed in 35 36 37 38 39 40 40-Experimentos 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69;do
  previo=${previos[$ed]:-}
  if [[ -z "$previo" ]];then continue;fi
  printf 'Verificando la actualización %s → 70…\n' "$ed"
  if [[ $ed == 38 || $ed == 39 ]];then
    python3 -B pruebas/continuidad40.py "$previo" "$nuevo" > "$out/continuidad$ed.json"
  elif [[ $ed == 40-Experimentos || $ed == 4[0-9] || $ed == 5[0123456789] || $ed == 60 || $ed == 61 || $ed == 62 || $ed == 63 || $ed == 64 || $ed == 65 || $ed == 66 || $ed == 67 || $ed == 68 || $ed == 69 ]];then
    python3 -B pruebas/continuidad41.py "$previo" "$nuevo" > "$out/continuidad$ed.json"
  fi
  if [[ $ed == 51 ]];then
    python3 -B pruebas/persistencia52.py "$previo" "$nuevo" > "$out/persistencia51.json"
  elif [[ $ed == 52 || $ed == 53 ]];then
    python3 -B pruebas/persistencia53.py "$previo" "$nuevo" > "$out/persistencia$ed.json"
  fi
  if [[ $ed == 53 || $ed == 54 || $ed == 55 || $ed == 56 || $ed == 57 || $ed == 58 || $ed == 59 || $ed == 60 || $ed == 61 || $ed == 62 || $ed == 63 || $ed == 64 || $ed == 65 || $ed == 66 || $ed == 67 || $ed == 68 || $ed == 69 ]];then
    python3 -B ../Laboratorio70/migracion.py "$previo" "$nuevo" > "$out/milthon$ed.json"
  fi
  if [[ $ed != 35 ]];then
    python3 -B pruebas/respaldo37.py "$previo" "$nuevo" > "$out/respaldo$ed.json"
  fi
  python3 -B pruebas/migracion37.py "$previo" "$nuevo" > "$out/migracion$ed.json"
  python3 -B pruebas/sesion37.py "$previo" > "$out/sesion$ed.json"
done
printf 'FRANKY 70 · Verificación completada. Resultados en %s\n' "$out"
