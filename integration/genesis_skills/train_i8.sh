#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i8}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i7.sh" "$run/prior"
python3 -u "$p/verify_batches_i8.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite"
python3 -u "$p/verify_challenges_i8.py" "$run/BBYQ.sqlite" >build/genesis/challenges-i8-evidence.json
python3 -u "$p/verify_selection_i8.py" "$run/BBYQ.sqlite" >build/genesis/selection-i8-evidence.json
