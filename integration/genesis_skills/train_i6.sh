#!/usr/bin/env bash
# Build a new graph while retaining the exact I.5 path used for regression.
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
p=integration/genesis_skills
run="${1:-build/integrated-i6}"
mkdir -p build/genesis
mkdir -- "$run"
bash "$p/train_i5.sh" "$run/prior"
python3 -u "$p/verify_discovery.py" "$run/prior/BBYQ.sqlite" "$run/numeric.sqlite" --workers 3
python3 -u "$p/verify_review_i6.py" "$run/numeric.sqlite" "$run/review.sqlite"
python3 -u "$p/verify_focus_i6.py" "$run/review.sqlite" "$run/BBYQ.sqlite"
python3 -u "$p/verify_retention_i6.py" "$run/prior/BBYQ.sqlite" "$run/BBYQ.sqlite"
python3 "$p/bbyq_i5.py" "$run/BBYQ.sqlite" audit
python3 -u "$p/verify_screen_i6.py" "$run/BBYQ.sqlite"
