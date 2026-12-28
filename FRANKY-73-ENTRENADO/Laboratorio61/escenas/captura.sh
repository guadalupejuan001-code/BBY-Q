#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
ulimit -c 0
sha256sum -c - <<'HTML'
08b2ff4ecf57e5b01dbbb511e3206c2d211f4108b895879aed7ed74f3c218974  panel.html
eb8d23af01f2faa0771d82614ca879f6674870c0d73700958ec64f021ecef07e  cambio.html
HTML
slicer="${SLICER_ROOT:-/opt/slicer/5.12.4}"
temporal=$(mktemp -d)
trap 'rm -rf "$temporal"' EXIT
export HOME="$temporal"
export XDG_RUNTIME_DIR="$temporal"
export QT_QPA_PLATFORM_PLUGIN_PATH=/usr/lib/x86_64-linux-gnu/qt5/plugins/platforms
export QT_QPA_PLATFORM=offscreen
export LD_LIBRARY_PATH="$slicer/lib/Slicer-5.12"
export QTWEBENGINEPROCESS_PATH="$slicer/libexec/QtWebEngineProcess"
export QTWEBENGINE_RESOURCES_PATH="$slicer/resources"
export QTWEBENGINE_LOCALES_PATH="$slicer/share/QtTranslations/qtwebengine_locales"
export QTWEBENGINE_CHROMIUM_FLAGS='--disable-gpu --disable-background-networking --host-resolver-rules="MAP * ~NOTFOUND"'
export QT_PLUGIN_PATH="$slicer/lib/QtPlugins"
export QT_QUICK_BACKEND=software QT_OPENGL=software LIBGL_ALWAYS_SOFTWARE=1
export PYTHONDONTWRITEBYTECODE=1
timeout 15 "$slicer/Slicer" --no-splash --no-main-window --disable-modules --disable-settings --python-script "$PWD/captura.py"
