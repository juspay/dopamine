#!/bin/bash
# Nightly proposal drain launcher for launchd (02:00, 4 hours, ends before the 06:30 pipeline slot).
# Logs to a dated file and runs the pre-built drain with node directly (build separately when code changes).

set -euo pipefail

DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR/logs"
LOGFILE="${DIR}/logs/proposals-$(date +%Y-%m-%d).log"

exec >> "$LOGFILE" 2>&1

echo "=== Proposal drain started at $(date -u +%Y-%m-%dT%H:%M:%SZ) ==="

cd "$DIR"

# Resolve node binary: launchd starts with a minimal PATH. v26.14.0 first, then v26.12.1.
NODE_BIN=""
for candidate in \
  "$HOME/.nvm/versions/node/v26.14.0/bin/node" \
  "$HOME/.nvm/versions/node/v26.12.1/bin/node" \
  "$HOME/.nvm/versions/node/$([ -f "$HOME/.nvm/alias/default" ] && cat "$HOME/.nvm/alias/default" 2>/dev/null)/bin/node" \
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

# Single-instance guard: the drain is the only writer of the proposal state files. Exit 0 so launchd records a
# skip, not a failure. The drain itself skips tonight when the pipeline holds its lock.
. "$DIR/scripts/lock.sh"
LOCKDIR="$DIR/.locks/proposals"
SKIPS="$DIR/logs/proposals-skips.count"
if ! acquire_lock "$LOCKDIR"; then
  echo "Skipped: another proposals drain is already in progress."
  # A lock that never frees (a stale one, a reused pid) would skip every night silently: say so after 3 in a row.
  n="$(cat "$SKIPS" 2>/dev/null || echo 0)"
  case "$n" in ''|*[!0-9]*) n=0 ;; esac
  n=$((n + 1))
  echo "$n" > "$SKIPS"
  if [ "$n" -ge 3 ]; then
    owner="$(cat "$LOCKDIR/pid" 2>/dev/null || echo unknown)"
    started="$(cat "$LOCKDIR/started" 2>/dev/null || true)"
    case "$started" in ''|*[!0-9]*) age="age unknown" ;; *) age="age $(( $(date +%s) - started )) s" ;; esac
    bash "$DIR/scripts/notify-failure.sh" "Proposal drain skipped ${n} nights in a row: .locks/proposals is held by pid ${owner} (${age}). If that process is not the drain, remove the lock directory." || true
  fi
  exit 0
fi
echo 0 > "$SKIPS"
# This shell holds the lock (its pid is in the lock directory). The drain trusts it only when that pid is its
# own parent and the directory is exactly this repo's .locks/proposals; it then records ITS OWN pid as the owner.
export PROPOSALS_LOCK_DIR="$LOCKDIR"

. "$DIR/scripts/google-key.sh"
if ! google_key_readable "$NODE_BIN"; then
  echo "Not started: $GOOGLE_KEY_HELP"
  bash "$DIR/scripts/notify-failure.sh" "Proposal drain not started: $GOOGLE_KEY_HELP" || true
  exit 5
fi

# Seconds before the watchdog stops a hung node (default 5 hours); a non-numeric override is ignored.
WATCHDOG="${PROPOSALS_WATCHDOG_SECONDS:-18000}"
case "$WATCHDOG" in ''|*[!0-9]*) WATCHDOG=18000 ;; esac
[ "$WATCHDOG" -ge 1 ] || WATCHDOG=18000
MARKER="$DIR/logs/proposals-watchdog.marker"
rm -f "$MARKER"
echo "Watchdog: watchdog ${WATCHDOG} s"

# A signal to this shell is passed on to node and this shell keeps waiting: the lock must outlive node, and
# the lock is released only by the EXIT trap after node is gone.
NODE_PID=""
trap '[ -n "$NODE_PID" ] && kill -TERM "$NODE_PID" 2>/dev/null || true' TERM INT HUP

"$NODE_BIN" dist/proposals/cli-drain.js --hours 4 &
NODE_PID=$!
RUNNER_PID=$$
_lstart() { TZ=UTC LC_ALL=C ps -o lstart= -p "$1" 2>/dev/null | tr -s ' ' | sed 's/^ //;s/ $//' || true; }
NODE_START="$(_lstart "$NODE_PID")"
# The watchdog is bound to THIS runner and THIS node: it polls once a second, exits as soon as the runner is gone
# (a SIGKILLed runner must not leave a timer that fires hours later at a pid that may belong to someone else), and
# before every signal it checks that the pid still has the start time recorded when node was launched.
_watch() {
  local waited=0
  while [ "$waited" -lt "$1" ]; do
    sleep 1
    kill -0 "$RUNNER_PID" 2>/dev/null || exit 0
    waited=$((waited + 1))
  done
}
_node_is_ours() { [ -z "$NODE_START" ] || [ "$(_lstart "$NODE_PID")" = "$NODE_START" ]; }
(
  _watch "$WATCHDOG"
  _node_is_ours || exit 0
  echo "Watchdog: the drain ran too long, sending TERM"
  # Best effort: a failed marker write must not disable the watchdog (set -e is on).
  echo "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$MARKER" || true
  kill -TERM "$NODE_PID" 2>/dev/null || exit 0
  _watch 60
  _node_is_ours || exit 0
  kill -KILL "$NODE_PID" 2>/dev/null || true
) &
WATCHDOG_PID=$!

# wait returns at once when a trapped signal arrives; keep waiting until node is really gone, and keep the
# exit status of the final wait.
rc=0
while true; do
  rc=0
  wait "$NODE_PID" || rc=$?
  if kill -0 "$NODE_PID" 2>/dev/null; then continue; fi
  break
done
# The drain's own last word, for an alert below; secrets in token shapes are scrubbed before it goes anywhere.
_redact() {
  sed -E \
    -e 's#([A-Za-z][A-Za-z0-9+.-]{0,31}://)[^[:space:]/@:]+:[^[:space:]/@]+@#\1[redacted]@#g' \
    -e 's/eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/[redacted]/g' \
    -e 's/[Bb][Ee][Aa][Rr][Ee][Rr][[:space:]]+[A-Za-z0-9._~+\/=-]{8,}/[redacted]/g' \
    -e 's/sk-[A-Za-z0-9_-]{16,}/[redacted]/g' \
    -e 's/xox[abpr]-[A-Za-z0-9-]+/[redacted]/g' \
    -e 's/ghp_[A-Za-z0-9]+/[redacted]/g' \
    -e 's/github_pat_[A-Za-z0-9_]+/[redacted]/g' \
    -e 's/AIza[A-Za-z0-9_-]+/[redacted]/g' \
    -e 's/AKIA[A-Z0-9]+/[redacted]/g'
}
last_line="$(tail -n 1 "$LOGFILE" 2>/dev/null | _redact | cut -c1-300 || true)"
# Stop the watchdog: it polls once a second and also exits by itself when this shell is gone, so its sleep is left
# to finish (killing it makes bash print "Terminated: 15 sleep 1" into the log).
kill "$WATCHDOG_PID" 2>/dev/null || true
{ wait "$WATCHDOG_PID"; } 2>/dev/null || true

watchdog_fired=0
if [ -f "$MARKER" ]; then
  watchdog_fired=1
  rm -f "$MARKER"
fi

case "$rc" in
  0) ;;
  3) echo "Drain stopped: the model provider refused calls on organisation policy (exit 3). Is the VPN connected?" ;;
  4) echo "Drain stopped: too many candidate errors in a row, or two candidates in a row timed out (exit 4). See the lines above." ;;
esac
# Exit 3 and 4 are expected now and then. The same one several nights running (VPN left off, the provider down) is
# not: count the run of identical codes and alert from the third night on. Any other code ends the run of codes.
STREAK="$DIR/logs/proposals-exit.count"
streak=0
case "$rc" in
  3|4)
    prev_code=""
    prev_n=0
    { read -r prev_code prev_n < "$STREAK"; } 2>/dev/null || true
    case "$prev_n" in ''|*[!0-9]*) prev_n=0 ;; esac
    if [ "$prev_code" = "$rc" ]; then streak=$((prev_n + 1)); else streak=1; fi
    echo "$rc $streak" > "$STREAK"
    ;;
  *) rm -f "$STREAK" ;;
esac
if [ "$watchdog_fired" -eq 1 ]; then
  # Even an exit 0 after the TERM means the drain hit the 5 hour limit: that is a hard failure.
  bash "$DIR/scripts/notify-failure.sh" "Proposal drain stopped by the watchdog after ${WATCHDOG} s (rc=${rc})" || true
else
  case "$rc" in
    0) ;;
    3|4)
      if [ "$streak" -ge 3 ]; then
        bash "$DIR/scripts/notify-failure.sh" "Proposal drain stopped with exit ${rc} ${streak} nights in a row. Last log line: ${last_line}" || true
      fi
      ;;
    *) bash "$DIR/scripts/notify-failure.sh" "Proposal drain failed (rc=${rc})" || true ;;
  esac
fi
exit "$rc"
