#!/usr/bin/env bash
# Only for the disposable runner of a historical suite. Never used by BBY Q.
set -euo pipefail
test "${GITHUB_ACTIONS:-}" = true
test "$PWD" = "${GITHUB_WORKSPACE:?}"
fixtures=integration/history_fixtures
sha256sum -c "$fixtures/sha256.txt"
install -m 0755 "$fixtures/entry-python.txt" bbyq
install -m 0644 "$fixtures/entry-node.txt" bbyq.mjs
install -m 0644 "$fixtures/c1-contract.txt" .github/workflows/bbyq-c1-native.yml
install -m 0644 "$fixtures/u02-contract.txt" .github/workflows/bbyq-unified.yml
