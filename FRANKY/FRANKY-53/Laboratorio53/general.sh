#!/usr/bin/env bash
# Verifica la edición 53 con hogares temporales para los orígenes 51 y 52.
set -euo pipefail
directorio=$(cd -- "$(dirname -- "$0")" && pwd)
if [[ -d "$directorio/../codigo37" ]];then
    cd "$directorio/../codigo37"
else
    cd "$directorio/../FRANKY-53/codigo37"
fi
export PYTHONDONTWRITEBYTECODE=1
out=../Pruebas53/instalacion
mkdir -p "$out"
nuevo=../FRANKY-53.sh
buscar_instalador() {
    local ed=$1 ruta
    for ruta in "../../FRANKY-$ed/FRANKY-$ed.sh" "../../consulta/FRANKY-$ed/FRANKY-$ed.sh"; do
        if [[ -f "$ruta" && -r "$ruta" ]]; then
            realpath "$ruta"
            return
        fi
    done
    printf 'No se encontró el instalador de FRANKY %s\n' "$ed" >&2
    return 2
}
anterior=$(buscar_instalador 51)
previo=$(buscar_instalador 52)
python3 -B empaqueta.py
bash -n "$nuevo"
sha256sum "$nuevo"
# Cada tarea escribe bajo su propio nombre. El directorio temporal no entra
# en las fuentes ni en el perfil real.
aislado=$(mktemp -d)
trap 'rm -rf -- "$aislado"' EXIT
export HOME="$aislado/hogar" XDG_DATA_HOME="$aislado/datos" OPENCODE_DB=""
mkdir -p "$HOME" "$XDG_DATA_HOME"
declare -a procesos=() nombres=()
iniciar(){
    local nombre=$1
    shift
    "$@" > "$out/$nombre" &
    procesos+=("$!")
    nombres+=("$nombre")
}
comparar=("$anterior" "$previo" "$nuevo")
iniciar continuidad51.json python3 -B pruebas/continuidad41.py "$anterior" "$nuevo"
iniciar continuidad52.json python3 -B pruebas/continuidad41.py "$previo" "$nuevo"
iniciar migracion52.json python3 -B pruebas/migracion37.py "$previo" "$nuevo"
iniciar respaldo52.json python3 -B pruebas/respaldo37.py "$previo" "$nuevo"
iniciar persistencia51.json python3 -B pruebas/persistencia52.py "$anterior" "$nuevo"
iniciar persistencia52.json python3 -B pruebas/persistencia53.py "$previo" "$nuevo"
iniciar arranque.json python3 -B pruebas/arranque.py "$nuevo"
iniciar instalado.json python3 -B pruebas/instalado37.py
iniciar adaptacion.json python3 -B pruebas/adaptacion39.py "${comparar[@]}"
iniciar distribucion.json python3 -B pruebas/distribucion40.py "$nuevo"
iniciar sesion.json python3 -B pruebas/sesion37.py
iniciar sesion52.json python3 -B pruebas/sesion37.py "$previo"
iniciar reserva.json node pruebas/reserva37.mjs 20261216
iniciar general.log node --test --test-concurrency=4 --test-reporter=tap app/observa/*.test.mjs pruebas/base/*.test.mjs pruebas/*.test.mjs
fallos=0
for i in "${!procesos[@]}"; do
    if ! wait "${procesos[i]}"; then
        printf 'Falló el control de %s\n' "${nombres[i]}" >&2
        fallos=$((fallos+1))
    fi
done
tail -9 "$out/general.log"
if ((fallos)); then
    grep -A16 '^not ok' "$out/general.log" | head -80 || true
    printf '%s procesos fallidos\n' "$fallos" >&2
    exit 1
fi
python3 -B - "$out" "$nuevo" "${nombres[@]}" <<'PY'
import json,sys,hashlib,pathlib
carpeta=pathlib.Path(sys.argv[1])
sha=hashlib.sha256(pathlib.Path(sys.argv[2]).read_bytes()).hexdigest()
for nombre in sys.argv[3:]:
    if nombre.endswith('.json'):
        datos=json.loads((carpeta/nombre).read_text())
        if isinstance(datos,dict) and isinstance(datos.get('sha256'),str):
            assert datos['sha256']==sha,nombre
print("Verificación de la 53 completada")
PY
