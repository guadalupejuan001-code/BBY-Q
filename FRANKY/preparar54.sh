#!/usr/bin/env bash
# Reúne los dos fragmentos originales sin ejecutar el instalador.
set -euo pipefail
cd -- "$(dirname -- "$0")"
destino=FRANKY-54/FRANKY-54.sh
sha=1191854f23133ac05e3a426dfd981f075dfb6437b215e3cc1532d7ad4fc9ae8b
comprobar() {
    printf '%s  %s\n' "$sha" "$1" | sha256sum --check --quiet
}
if [[ -L "$destino" ]]; then
    echo "Se encontró un enlace en $destino. Se conserva sin cambios." >&2
    exit 1
fi
if [[ -e "$destino" ]]; then
    comprobar "$destino" || { echo "El instalador local se conserva sin cambios." >&2; exit 1; }
else
    temp=$(mktemp FRANKY-54/.instalador.XXXXXXXX)
    trap 'rm -f -- "$temp"' EXIT
    cat instalador/FRANKY-54.sh.00 instalador/FRANKY-54.sh.01 > "$temp"
    comprobar "$temp"
    chmod 700 "$temp"
    ln -- "$temp" "$destino"
    comprobar "$destino"
fi
printf 'SHA-256 verificado · %s\n' "$destino"
