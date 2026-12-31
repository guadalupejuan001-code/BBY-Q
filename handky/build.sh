#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
MX_ROOT="${MX_ROOT:-$PWD/toolchain/mundo-x}"
mkdir -p build bin
make -C "$MX_ROOT/mx-system" -j2
MX="$MX_ROOT/mx-system/build/mxc"
"$MX" check src/core.mx --no-cache
"$MX" header src/core.mx --no-cache > build/core.h
"$MX" llvm src/core.mx --jobs=4 --no-cache > build/core.ll
if command -v clang >/dev/null 2>&1; then
    clang --target=x86_64-linux-gnu -march=x86-64 -O3 -fPIC -c build/core.ll -o build/core.o
else
    python3 src/emit_llvm19.py build/core.ll build/core.o
fi
cp "$MX" bin/mxc
./link.sh
if [[ "${1:-}" == --test ]]; then
    gcc -march=x86-64 -O2 -Wall -Wextra -Wpedantic -Werror -pthread -Ibuild tests/legacy.c build/core.o -lcrypto -o build/franky-core
    gcc -shared build/core.o -o build/core.so
    {
        python3 -u tests/test_native.py
        bash tests/run.sh
        echo "FRANKY · Handky 0.3.0 · MOTOR PASS"
    } | tee build/TEST-RESULTS.txt
fi
