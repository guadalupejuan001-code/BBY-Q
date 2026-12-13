#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i16}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i15.sh" "$run/prior"
python3 -u "$p/verify_amplitudes_i16.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite" build/genesis
