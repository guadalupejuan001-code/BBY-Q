#!/usr/bin/env bash
# Reúne los dos fragmentos originales sin ejecutar el instalador.
set -euo pipefail
cd -- "$(dirname -- "$0")"
destino=FRANKY-53/FRANKY-53.sh
sha=aaa5259249abe3bb6f8d1f30311bade9bf79d8afbec2fc897abb470fd6ee14e9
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
    temp=$(mktemp FRANKY-53/.instalador.XXXXXXXX)
    trap 'rm -f -- "$temp"' EXIT
    cat instalador/FRANKY-53.sh.00 instalador/FRANKY-53.sh.01 > "$temp"
    comprobar "$temp"
    chmod 700 "$temp"
    ln -- "$temp" "$destino"
    comprobar "$destino"
fi
printf 'SHA-256 verificado · %s\n' "$destino"
