#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build bin
flags=(-std=c++17 -O2 -g0 -march=x86-64 -fPIE -fstack-protector-strong -Wall -Wextra -Wpedantic -Werror -pthread -Ibuild)
printf '%s\n' src/*.cpp | xargs -P4 -n1 bash -c 'f=${!#}; set -- "${@:1:$#-1}"; g++ "$@" -c "$f" -o "build/$(basename "$f" .cpp).o"' _ "${flags[@]}"
objs=()
for f in src/*.cpp; do objs+=("build/$(basename "$f" .cpp).o"); done
g++ -pie -pthread -Wl,-z,relro,-z,now "${objs[@]}" build/core.o -lcrypto -l:libjson-c.so.5 -l:libsqlite3.so.0 -o bin/franky-mx
file bin/franky-mx
