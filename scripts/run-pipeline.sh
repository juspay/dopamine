#!/bin/bash
# Daily pipeline launcher for launchd
# Logs to timestamped file, runs node directly (no npm/tsc overhead)

set -euo pipefail

DIR="$(cd "$(dirname "$0")/.." && pwd)"
LOGFILE="${DIR}/logs/pipeline-$(date +%Y-%m-%d).log"

exec >> "$LOGFILE" 2>&1

echo "=== Pipeline run started at $(date -u +%Y-%m-%dT%H:%M:%SZ) ==="

cd "$DIR"

# Resolve node binary — launchd starts with minimal PATH that may not include
# nvm/pnpm/homebrew. Try common locations in order.
NODE_BIN=""
for candidate in \
  "$HOME/.nvm/versions/node/$([ -f "$HOME/.nvm/alias/default" ] && cat "$HOME/.nvm/alias/default" 2>/dev/null)/bin/node" \
  "$HOME/.nvm/versions/node/v26.12.1/bin/node" \
  "$HOME/.nvm/versions/node/v24.22.2/bin/node" \
  "$HOME/.nvm/versions/node/v24.14.1/bin/node" \
  "$HOME/Library/pnpm/nodejs/24.0.2/bin/node" \
  "/usr/local/bin/node" \
  "/opt/homebrew/bin/node"; do
  if [ -x "$candidate" ]; then
    NODE_BIN="$candidate"
    break
  fi
done

# Fallback: latest installed nvm version
if [ -z "$NODE_BIN" ] && [ -d "$HOME/.nvm/versions/node" ]; then
  NODE_BIN="$(ls -1 "$HOME/.nvm/versions/node" | sort -V | tail -1 | xargs -I{} echo "$HOME/.nvm/versions/node/{}/bin/node")"
  [ -x "$NODE_BIN" ] || NODE_BIN=""
fi

if [ -z "$NODE_BIN" ]; then
  echo "ERROR: No node binary found. PATH=$PATH"
  exit 1
fi

echo "Using node: $NODE_BIN ($("$NODE_BIN" --version))"

# Run the pre-built pipeline (build separately when code changes). Notify on a
# hard failure (crash / non-zero exit) so a silent outage can't go unnoticed.
# Single-instance guard: a run takes ~20min and the slots are 6h apart, but a
# large intake or a stalled model call can overrun. Two concurrent runners
# read-modify-write the same state files, so the loser's work disappears
# silently. Exit 0 so launchd records a skip, not a failure.
. "$DIR/scripts/lock.sh"
if ! acquire_lock "$DIR/.locks/pipeline"; then
  echo "Skipped: another pipeline run is already in progress."
  exit 0
fi

# lock.sh ends the script on INT/TERM (exit 130/143) and its EXIT trap frees the lock. A run ended by a signal
# is still a failed run: alert the way a non-zero rc does.
_alert_on_signal() {
  bash "$DIR/scripts/notify-failure.sh" "Pipeline run failed (rc=$1)" || true
  exit "$1"
}
trap '_alert_on_signal 130' INT
trap '_alert_on_signal 143' TERM

. "$DIR/scripts/google-key.sh"
if ! google_key_readable "$NODE_BIN"; then
  echo "Not started: $GOOGLE_KEY_HELP"
  bash "$DIR/scripts/notify-failure.sh" "Pipeline not started: $GOOGLE_KEY_HELP" || true
  exit 5
fi

rc=0
"$NODE_BIN" dist/pipeline/runner.js || rc=$?
if [ "$rc" -ne 0 ]; then
  bash "$DIR/scripts/notify-failure.sh" "Pipeline run failed (rc=${rc})" || true
  exit "$rc"
fi
