#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
bad=0
echo "FRANKY MX · $(uname -s -m)"
[[ "$(uname -sm)" == "Linux x86_64" ]] || { echo "Este paquete requiere Linux x86-64"; bad=1; }
for bin in bin/franky-mx bin/mxc /usr/bin/gcc /usr/bin/g++ /usr/bin/ffmpeg /usr/bin/ffprobe; do
    if [[ ! -x "$bin" ]]; then echo "Falta o no tiene permiso de ejecución $bin"; bad=1; continue; fi
    echo "Disponible $bin"
done
if command -v node >/dev/null; then
    node -v
    node -e 'if (Number(process.versions.node.split(".")[0]) < 24) {process.exit(1)}' || { echo "Se recomienda Node 24 para FRANKY 88"; bad=1; }
else
    echo "Falta Node.js para el motor 88";bad=1
fi
if ! bin/franky-mx catalog >/dev/null; then echo "Fallo de carga del núcleo";bad=1;fi
if ! bin/mxc --help >/dev/null; then echo "Fallo de carga de mxc";bad=1;fi
if [[ ! -d /proc/self/fd ]]; then echo "Se necesita /proc";bad=1;fi
/usr/bin/python3 -B -c "from PyQt5 import QtWidgets, QtSvg" || { echo "Falta PyQt5 en el Python del sistema, con QtWidgets y QtSvg.";bad=1; }
python3 importar_motor.py --check || bad=1
if ((bad==0));then echo "Comprobación básica correcta. Puedes abrir FRANKY con /usr/bin/python3 -B desktop/main.py";fi
exit "$bad"
