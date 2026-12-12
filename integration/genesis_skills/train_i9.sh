#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i9}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i8.sh" "$run/prior"
python3 -u "$p/verify_induction_i9.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite"
