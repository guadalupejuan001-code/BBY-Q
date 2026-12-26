#!/usr/bin/env bash
set -euo pipefail
umask 077
raiz=$(cd -- "$(dirname -- "$0")" && pwd -P)
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
cat "$raiz"/paquetes71/instalador.[0-9][0-9] >"$tmp/FRANKY-71.sh"
(cd "$tmp" && echo 'f1cb0548bdb834b47d91fffb8393cb34fcae0452a4e63ad92412862d3484085e  FRANKY-71.sh' | sha256sum -c -)
bash "$tmp/FRANKY-71.sh" "$@"
