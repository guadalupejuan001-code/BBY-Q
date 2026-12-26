#!/usr/bin/env bash
# FRANKY · Arranque privado de la edición 71
set -eu
umask 077
# Resolver solo HOME. No seguir enlaces en REVERSE ni en las versiones instaladas.
if [[ -z "${HOME:-}" ]] || ! hogar=$(CDPATH= cd -P -- "$HOME" && pwd -P); then
  printf '%s\n' 'FRANKY · No puedo acceder a la carpeta HOME.' >&2
  exit 1
fi
hogar=${hogar/#\/\//\/}
if [[ ! "$HOME" -ef "$hogar" ]]; then
  printf '%s\n' 'FRANKY · La ruta física de HOME no coincide.' >&2
  exit 1
fi
export HOME="$hogar"
R="${HOME%/}/REVERSE"
export PATH="$R/motor/bin:$HOME/.local/bin:$PATH"
V="$R/versiones/__REV__"
for bin in "$HOME"/.nvm/versions/node/v*/bin/node; do
  if [[ -x "$bin" ]] && ! command -v node >/dev/null; then export PATH="$(dirname "$bin"):$PATH"; fi
done
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])>=18?0:1)'; then
  echo "FRANKY · Este entorno necesita Node.js 18 o posterior. Vuelve a ejecutar el instalador." >&2;exit 1
fi
export REVERSE_REF32='__REF32__'
node - "$V" "$REVERSE_REF32" "${1:-}" <<'REVISION32'
/*GUARDIA32*/
const [directorio,referencia,accion]=process.argv.slice(2);
const r=comprobar32(directorio,referencia);
if(accion==='--integridad')console.log(JSON.stringify(r));
if(r.estado!=='coincide'){
 if(accion!=='--integridad')console.error(veredicto32(r));
 process.exitCode=32
}
REVISION32
if [[ "${1:-}" == "--integridad" ]];then exit 0;fi
case "${1:-}" in
  --aprender-mundo)
    command -v python3 >/dev/null || { echo "Falta Python 3.10 o posterior." >&2;exit 1; }
    exec python3 -I -B -S "$V/mundos22.py"
    ;;
  --simular|--concretar|--simular-lote)
    command -v python3 >/dev/null || { echo "Falta Python 3.10 o posterior." >&2;exit 1; }
    exec python3 -I -B -S "$V/rapido21.py" "$@"
    ;;
esac
exec node "$V/reverse.mjs" "$@"
