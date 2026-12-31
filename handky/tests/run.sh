#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
test -x bin/franky-mx
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
export FRANKY_HOME="$tmp/state" FRANKY_SESSION_FILE="$tmp/franky.key"
unset FRANKY_SESSION_FD
bin/franky-mx pair "$FRANKY_SESSION_FILE"
for t in memory devtools media system; do
    if [[ -e tests/$t.py ]]; then python3 -u "tests/$t.py"; fi
done
if [[ -f tests/bridge.cjs ]]; then node tests/bridge.cjs; fi
node tests/controller.cjs
node tests/handky.cjs
node tests/host.cjs
