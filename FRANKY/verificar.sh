#!/usr/bin/env bash
# Repetir en una copia desechable. Dejar los originales intactos.
set -euo pipefail
cd -- "$(dirname -- "$0")"
case "${1:-rapida}" in
  rapida|completa) ;;
  *) echo 'Uso: bash verificar.sh [rapida|completa]' >&2; exit 2 ;;
esac
sha256sum -c --quiet ENTREGA.sha256
bash preparar.sh
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export HOME="$tmp/hogar" XDG_DATA_HOME="$tmp/datos" OPENCODE_DB="" PYTHONDONTWRITEBYTECODE=1
mkdir -m700 -p "$HOME" "$XDG_DATA_HOME"
unset REVERSE_REF32
if [[ "${1:-rapida}" == completa ]]; then
  python3 -B historial/recuperar.py 51 52 --destino "$tmp/lab" --extraer
else
  mkdir -p "$tmp/lab"
fi
cp -R FRANKY-53 "$tmp/lab/"
d="$PWD/desarrollo/milthon-54"
node --check "$d/criterio54.mjs"
cp "$d/evaluacion/generar.py" "$tmp/"
python3 -B "$tmp/generar.py"
cmp "$tmp/maquinas.json" "$d/evaluacion/maquinas.json"
cd "$tmp/lab/FRANKY-53"
git apply --check "$d/cambios.patch"
sha256sum -c --quiet SHA256SUMS
sha256sum -c --quiet Pruebas53/congelado.sha256
if [[ "${1:-rapida}" == completa ]]; then
  bash Laboratorio53/comprobar.sh
  python3 -B - <<'PY'
import json
from pathlib import Path
for name in ('conocido','reserva53','historias','final53'):
    r=json.loads(Path('Pruebas53',name+'.json').read_text())
    msg=[]
    for rev in ('v52','v53'):
        x=r[rev]['resumen']
        msg.append(f"{rev} {x['correctos']}/{x['total']}")
    print(name, *msg)
PY
else
  python3 -B codigo37/empaqueta.py
  sha256sum -c --quiet SHA256SUMS
  node --test codigo37/pruebas/*53.test.mjs
  node Laboratorio53/regresion.mjs > "$tmp/regresion.json"
  python3 -B Laboratorio53/privacidad.py > "$tmp/privacidad.json"
fi
echo "Comprobación ${1:-rapida} completada"
