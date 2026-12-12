#!/usr/bin/env bash
# Run from the repository root after building both pinned XI binaries.
set -euo pipefail
umask 077
unset PYTHONOPTIMIZE
test "$(id -u)" -ne 0
test "$(git -C deps/reverse-pc rev-parse HEAD)" = 08c363e6c6855c14026c86046af7183a45f45a98
test "$(git -C deps/mundo-x rev-parse HEAD)" = e2778d962af22f6f1a0794058dd4685fc2573966
test -x deps/reverse-pc/build/xi_session
test -x deps/reverse-pc/build/reverse_pc
p=integration/genesis_skills
run="${1:-build/integrated-i5}"
mkdir -p build/genesis
mkdir -- "$run"
python3 "$p/verify_language_i4.py" --lab "$run/native"
python3 "$p/verify_strategy_i5.py" --new-db "$run/recovery.sqlite"
python3 "$p/verify_consolidation.py" "$run/native/policy.sqlite" "$run/merged.sqlite" "$run/bank.sqlite"
python3 "$p/verify_explore.py" "$run/bank.sqlite" "$run/active.sqlite"
python3 "$p/verify_allocation.py" "$run/bank.sqlite"
python3 "$p/verify_turns.py" "$run/active.sqlite" "$run/turns.sqlite"
python3 "$p/verify_experience.py" "$run/turns.sqlite" "$run/visible.sqlite"
python3 "$p/verify_cross_i5.py" "$run/visible.sqlite" "$run/joint.sqlite"
python3 "$p/verify_qnc_i5.py" "$run/joint.sqlite" "$run/qnc.sqlite"
python3 "$p/verify_curriculum_i5.py" "$run/qnc.sqlite" "$run/full.sqlite"
python3 "$p/verify_file_i5.py" "$run/full.sqlite" "$run/linux.sqlite"
python3 "$p/verify_release.py" "$run/linux.sqlite" "$run/recovery.sqlite" "$run/BBYQ.sqlite"
python3 "$p/verify_context_i5.py" "$run/BBYQ.sqlite"
python3 "$p/bbyq_i5.py" "$run/BBYQ.sqlite" audit
