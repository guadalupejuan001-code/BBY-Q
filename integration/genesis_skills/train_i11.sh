#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i11}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i10.sh" "$run/prior"
python3 -u "$p/verify_series_i11.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite" build/genesis
