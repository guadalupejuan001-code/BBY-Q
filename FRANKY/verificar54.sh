#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
case "${1:-rapida}" in
    rapida|completa) ;;
    *) echo 'Uso: bash verificar54.sh [rapida|completa]' >&2; exit 2 ;;
esac
sha256sum -c --quiet ENTREGA.sha256
bash preparar54.sh
(
    cd FRANKY-54
    sha256sum -c --quiet SHA256SUMS
    sha256sum -c --quiet Pruebas54/congelado.sha256
    node Laboratorio54/entrenar.mjs --comprobar
    node --test codigo37/pruebas/*54.test.mjs
)
if [[ "${1:-rapida}" == completa ]]; then
    bash preparar.sh
    tmp=$(mktemp -d)
    trap 'rm -rf -- "$tmp"' EXIT
    cp -R FRANKY-5{3,4} "$tmp/"
    export HOME="$tmp/home" XDG_DATA_HOME="$tmp/data" OPENCODE_DB='' PYTHONDONTWRITEBYTECODE=1
    mkdir -m700 "$HOME" "$XDG_DATA_HOME"
    cd "$tmp/FRANKY-54"
    bash codigo37/pruebas/verificar.sh ../FRANKY-53/FRANKY-53.sh
    for prueba in conocida independiente numeros; do
        node Laboratorio54/evaluar.mjs "$prueba" > "$tmp/$prueba.json"
        cmp "Pruebas54/$prueba.json" "$tmp/$prueba.json"
    done
    node Laboratorio54/continuidad-chat.mjs > "$tmp/continuidad-chat.json"
    cmp Pruebas54/continuidad-chat.json "$tmp/continuidad-chat.json"
fi
echo 'Verificación de la 54 terminada.'
