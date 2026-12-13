#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i15}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i14.sh" "$run/prior"
python3 -u "$p/verify_phrases_i15.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite" build/genesis
