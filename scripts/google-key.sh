#!/bin/bash
# Sourced by the launchd runners that call Vertex AI.

# google_key_readable <node>: 0 when the file GOOGLE_APPLICATION_CREDENTIALS names can be read, or when it is unset.
# macOS can hold a background job's open() of a file in Downloads, Desktop or Documents until someone answers a privacy
# prompt, and that freezes the whole run without an error. The answer belongs to the program that asks, so the test
# uses the same node as the job, and it is ended after GOOGLE_KEY_WAIT_SECONDS (default 30).
google_key_readable() {
  local node="$1" key="${GOOGLE_APPLICATION_CREDENTIALS:-}" limit="${GOOGLE_KEY_WAIT_SECONDS:-30}" pid started
  [ -n "$key" ] || return 0
  case "$limit" in ''|*[!0-9]*) limit=30 ;; esac
  "$node" -e 'require("node:fs").readFileSync(process.argv[1])' "$key" > /dev/null 2>&1 &
  pid=$!
  started=$SECONDS
  while kill -0 "$pid" 2>/dev/null; do
    if [ $((SECONDS - started)) -ge "$limit" ]; then
      kill -KILL "$pid" 2>/dev/null || true
      { wait "$pid"; } 2>/dev/null || true
      return 1
    fi
    sleep 0.2
  done
  { wait "$pid"; } 2>/dev/null
}

GOOGLE_KEY_HELP="the Google key file cannot be read by background jobs. Keep it outside Downloads, Desktop and Documents, or answer the macOS privacy prompt."
