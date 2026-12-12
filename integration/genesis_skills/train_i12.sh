#!/usr/bin/env bash
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i12}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i11.sh" "$run/prior"
python3 -u "$p/verify_links_i12.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite" build/genesis
