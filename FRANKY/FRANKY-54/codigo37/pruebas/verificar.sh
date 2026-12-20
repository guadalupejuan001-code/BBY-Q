#!/usr/bin/env bash
# Verificación de FRANKY 54 en Linux con perfiles temporales.
# Acepta cero o más rutas a instaladores de versiones anteriores.
set -euo pipefail
declare -A previos=()
for instalador in "$@";do
  if [[ ! -f "$instalador" || ! -r "$instalador" ]];then
    printf 'No pude leer el instalador %s\n' "$instalador" >&2
    exit 2
  fi
  if [[ ! "${instalador##*/}" =~ ^FRANKY-(3[5-9]|40|40-Experimentos|4[1-9]|5[0123])\.sh$ ]];then
    printf 'Usa el nombre original del instalador de las ediciones 35 a 53, incluida 40-Experimentos. Recibí %s\n' "$instalador" >&2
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
out="$(mktemp -d ../verificacion54.XXXXXXXX)"
printf 'Informes de esta ejecución en %s\n' "$out"
nuevo=../FRANKY-54.sh
if [[ ! -f "$nuevo" ]]; then python3 -B empaqueta.py; fi
bash -n "$nuevo"
sha256sum "$nuevo"
node ../Laboratorio54/entrenar.mjs --comprobar > "$out/pesos54.json"
python3 -B pruebas/distribucion40.py "$nuevo" > "$out/distribucion.json"
comparar=()
for ed in 38 39 40 40-Experimentos 41 42 43 44 45 46 47 48 49 50 51 52 53;do
  if [[ -n "${previos[$ed]:-}" ]];then comparar+=("${previos[$ed]}");fi
done
python3 -B pruebas/adaptacion39.py "${comparar[@]}" "$nuevo" > "$out/adaptacion.json"
node --test --test-concurrency=4 --test-reporter=tap app/observa/*.test.mjs pruebas/base/*.test.mjs pruebas/*.test.mjs > "$out/general.log"
tail -n 9 "$out/general.log"
node pruebas/reserva37.mjs 20261216 > "$out/reserva.json"
cat "$out/reserva.json"
python3 -B pruebas/instalado37.py > "$out/instalado.json"
python3 -B pruebas/arranque.py "$nuevo" > "$out/arranque.json"
python3 -B pruebas/sesion37.py > "$out/sesion.json"
for ed in 35 36 37 38 39 40 40-Experimentos 41 42 43 44 45 46 47 48 49 50 51 52 53;do
  previo=${previos[$ed]:-}
  if [[ -z "$previo" ]];then continue;fi
  printf 'Verificando la actualización %s → 54…\n' "$ed"
  if [[ $ed == 38 || $ed == 39 ]];then
    python3 -B pruebas/continuidad40.py "$previo" "$nuevo" > "$out/continuidad$ed.json"
  elif [[ $ed == 40-Experimentos || $ed == 4[0-9] || $ed == 5[0123] ]];then
    python3 -B pruebas/continuidad41.py "$previo" "$nuevo" > "$out/continuidad$ed.json"
  fi
  if [[ $ed == 51 ]];then
    python3 -B pruebas/persistencia52.py "$previo" "$nuevo" > "$out/persistencia51.json"
  elif [[ $ed == 52 || $ed == 53 ]];then
    python3 -B pruebas/persistencia53.py "$previo" "$nuevo" > "$out/persistencia$ed.json"
  fi
  if [[ $ed == 53 ]];then
    python3 -B ../Laboratorio54/migracion.py "$previo" "$nuevo" > "$out/milthon54.json"
  fi
  if [[ $ed != 35 ]];then
    python3 -B pruebas/respaldo37.py "$previo" "$nuevo" > "$out/respaldo$ed.json"
  fi
  python3 -B pruebas/migracion37.py "$previo" "$nuevo" > "$out/migracion$ed.json"
  python3 -B pruebas/sesion37.py "$previo" > "$out/sesion$ed.json"
done
printf 'FRANKY 54 · Verificación completada. Resultados en %s\n' "$out"
