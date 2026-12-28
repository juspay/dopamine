#!/bin/bash
# Single-instance guard for the scheduled runners. Sourced, not executed.
#
# macOS ships no flock(1), so this uses mkdir: creating a directory is atomic on
# POSIX filesystems, so exactly one caller can win the race.
#
# At one run per day two runs could never meet. At four per day a slow or
# retrying run can still be going when the next slot fires, and both the
# pipeline and the harvester do read-modify-write on the same JSON state
# (metadata.json, verifications.json, ...). Two concurrent writers do not
# corrupt the file — the loser simply overwrites with a copy it read before the
# winner's changes existed, so the winner's work vanishes with no error anywhere.
#
# Usage:
#   . "$DIR/scripts/lock.sh"
#   acquire_lock "$DIR/.locks/pipeline" || { echo "busy"; exit 0; }

# Claim <lockdir>. Returns 0 on success, 1 if a live process already holds it.
# On success, registers an EXIT/INT/TERM trap that releases every lock this shell holds.
# Every lock this shell holds. A trap replaces the one before it, so releasing only the
# newest lock would leave the others behind for stale-lock recovery to clean up.
_DOPAMINE_LOCKS=()

# 0 when <pid> is alive. The owner is dead only when the system says so ("No such process"). Every other answer
# counts as alive: a pid we may not signal (EPERM, the same rule as src/pipeline/lock.ts), and a check that could
# not run at all (no new process on a loaded machine gives an empty answer). Calling a live owner dead lets a
# second run in; calling a dead one alive only costs a skipped run, and the next caller checks again.
# A live pid whose start time differs from the lock's recorded owner_lstart is a REUSED pid: not alive.
# Locks without owner_lstart (older ones) and a ps that cannot tell fall back to the pid alone.
_dopamine_pid_alive() {
  local pid="$1" lockdir="$2" err recorded current
  # No pid to ask about (the release path reads a lock that may have none): nothing is alive.
  # The same for ten digits or more: the highest pid is 99999 on macOS and at most 4194304 on Linux, far below.
  case "$pid" in ''|*[!0-9]*|??????????*) return 1 ;; esac
  # The text of the error is matched, so it is asked for in the C locale. The command substitution is a subshell:
  # the locale change ends with it.
  if ! err="$(LC_ALL=C; LANGUAGE=C; kill -0 "$pid" 2>&1)"; then
    case "$err" in
      *"No such process"*) return 1 ;;
      *"not permitted"*) ;;
      *) printf 'lock.sh: could not check whether pid %s is alive (%s); treating %s as held\n' \
           "$pid" "${err:-no answer}" "$lockdir" >&2 ;;
    esac
  fi
  recorded=""
  # The redirect is inside the group so that a missing file is silent (a redirect error is printed by the shell itself).
  { IFS= read -r recorded < "$lockdir/owner_lstart"; } 2>/dev/null || true
  if [ -n "$recorded" ]; then
    # Word splitting collapses and trims the spaces ps pads the date with (no extra processes).
    # shellcheck disable=SC2046
    set -- $(TZ=UTC LC_ALL=C ps -o lstart= -p "$pid" 2>/dev/null || true)
    current="$*"
    if [ -n "$current" ] && [ "$current" != "$recorded" ]; then
      return 1
    fi
  fi
  return 0
}

# This shell's own start time, computed once and before the guard is taken (ps is slow on a busy machine and the
# guard must be held only for a few file operations).
_dopamine_my_lstart() {
  if [ -z "${_DOPAMINE_MY_LSTART:-}" ]; then
    # shellcheck disable=SC2046
    set -- $(TZ=UTC LC_ALL=C ps -o lstart= -p "$$" 2>/dev/null || true)
    _DOPAMINE_MY_LSTART="$*"
  fi
  printf '%s' "$_DOPAMINE_MY_LSTART"
}

# Records this shell as the owner. Returns 1 when the pid cannot be written.
_dopamine_record_owner() {
  local lockdir="$1"
  printf '%s' "$$" > "$lockdir/pid" || return 1
  { date +%s > "$lockdir/started"; } 2>/dev/null || true
  if [ -n "${_DOPAMINE_MY_LSTART:-}" ]; then { printf '%s' "$_DOPAMINE_MY_LSTART" > "$lockdir/owner_lstart"; } 2>/dev/null || true; fi
  return 0
}

# Release the locks this shell holds, and ONLY those, without ever deleting a lock by name that another process may
# have created since we looked (a check-then-rm on a lock whose owner is dead or unrecorded races with a new caller:
# it reclaims the dead lock and creates a fresh one, and our rm then deletes THAT one). The cases:
#   pid is this shell      the lock is ours and we are alive, so nobody can reclaim it: remove it.
#   runner_pid is this shell the child we started adopted the lock (the proposals CLI does). Remove it only when
#                          the child is gone, and only while holding the <lock>.reclaim guard, re-checking under it.
#   anything else          not ours (another live owner, a dead owner we never were, no pid yet): leave it. A dead
#                          one is reclaimed by the next caller, an empty one after 60 s.
_release_locks() {
  local dir owner runner guard started
  for dir in "${_DOPAMINE_LOCKS[@]}"; do
    owner=""
    runner=""
    { IFS= read -r owner < "$dir/pid"; } 2>/dev/null || true
    { IFS= read -r runner < "$dir/runner_pid"; } 2>/dev/null || true
    if [ "$owner" = "$$" ]; then
      rm -rf "$dir"
      continue
    fi
    [ "$runner" = "$$" ] || continue
    guard="$dir.reclaim"
    started=$SECONDS
    until mkdir "$guard" 2>/dev/null; do
      [ $((SECONDS - started)) -lt 2 ] || continue 2
      sleep 0.05
    done
    owner=""
    runner=""
    { IFS= read -r owner < "$dir/pid"; } 2>/dev/null || true
    { IFS= read -r runner < "$dir/runner_pid"; } 2>/dev/null || true
    if [ "$runner" = "$$" ] && ! _dopamine_pid_alive "$owner" "$dir"; then
      rm -rf "$dir"
    fi
    rmdir "$guard" 2>/dev/null || true
  done
}

_register_lock() {
  _DOPAMINE_LOCKS+=("$1")
  trap _release_locks EXIT
  # A signal releases the locks and ends the script; the EXIT trap then finds nothing left to delete.
  trap '_release_locks; exit 130' INT
  trap '_release_locks; exit 143' TERM
}

# A directory's mtime in epoch seconds, or empty when it cannot be read (it vanished, or stat prints something that is
# not a number). GNU stat takes -c %Y; BSD stat takes -f %m. On Linux `stat -f %m` means "filesystem status": for a
# missing path it prints a long report and exits 1, so the output is only trusted when it is all digits.
_dopamine_mtime() {
  local m
  m="$(stat -c %Y "$1" 2>/dev/null)" || m="$(stat -f %m "$1" 2>/dev/null)" || m=""
  case "$m" in ''|*[!0-9]*) m="" ;; esac
  printf '%s' "$m"
}

# 0 when the lock directory is STALE, judged in full: a pid file (not 0) naming a dead or reused process, or no
# pid and a directory older than 60 s. Held, unreadable and vanished directories are not stale. The full judgement
# runs again under the reclaim mutex, so a fresh lock that has no pid yet is never taken for the stale one.
_dopamine_lock_stale() {
  local lockdir="$1" owner mtime now
  [ -d "$lockdir" ] || return 1
  owner=""
  { IFS= read -r owner < "$lockdir/pid"; } 2>/dev/null || true
  case "$owner" in ''|*[!0-9]*|0) owner="" ;; esac
  if [ -n "$owner" ]; then
    _dopamine_pid_alive "$owner" "$lockdir" && return 1
    return 0
  fi
  mtime="$(_dopamine_mtime "$lockdir")"
  [ -n "$mtime" ] || return 1
  now="$(date +%s)"
  [ $((now - mtime)) -ge 60 ]
}

# Everything that can change who owns <lock> (taking a free lock, reclaiming a stale one, releasing an adopted one)
# happens while holding the <lock>.reclaim guard (mkdir is atomic). A stale judgement can therefore never be
# overtaken: without the guard a dying owner removes its own lock, a new caller mkdirs a fresh one, and a reclaimer
# that judged the OLD lock moves the NEW one aside, so two callers both think they hold it (seen with 25 callers in
# about one trial in ten). Only a live owner removing its OWN lock (pid is itself) happens outside the guard: nobody
# can reclaim a lock whose owner is alive, so that rm cannot hit a replacement.
_dopamine_acquire_guarded() {
  local lockdir="$1" attempt aside
  for attempt in 1 2 3; do
    if mkdir "$lockdir" 2>/dev/null; then
      if ! _dopamine_record_owner "$lockdir"; then
        rm -rf "$lockdir"
        return 1
      fi
      _register_lock "$lockdir"
      return 0
    fi
    # The lock vanished between the failed mkdir and now (its owner released it): try mkdir again.
    [ -d "$lockdir" ] || continue
    # A held lock or an unreadable one: busy. Stale (a previous run was killed, rc=137 has happened here, or the
    # machine rebooted mid-run): move it aside and loop to mkdir. A stale lock must not wedge the schedule forever.
    _dopamine_lock_stale "$lockdir" || { [ -d "$lockdir" ] || continue; return 1; }
    aside="$(dirname "$lockdir")/.stale.$$.$RANDOM$RANDOM"
    mv "$lockdir" "$aside" 2>/dev/null || true
    rm -rf "$aside"
  done
  return 1
}

# A guard left by a crashed caller is moved aside by rename (so two cleaners cannot delete each other's fresh guard)
# once it is more than 30 s old; the renamed copy is deleted only if it really was old, otherwise it is put back.
# Failing to remove it is fine: the caller's loop still counts the attempt and gives up with "busy".
_dopamine_clear_old_guard() {
  local guard="$1" mtime now aside
  mtime="$(_dopamine_mtime "$guard")"
  [ -n "$mtime" ] || return 0
  now="$(date +%s)"
  [ $((now - mtime)) -gt 30 ] || return 0
  aside="$guard.old.$$.$RANDOM$RANDOM"
  mv "$guard" "$aside" 2>/dev/null || return 0
  mtime="$(_dopamine_mtime "$aside")"
  if [ -n "$mtime" ] && [ $((now - mtime)) -gt 30 ]; then
    rm -rf "$aside"
  elif [ ! -e "$guard" ]; then
    mv "$aside" "$guard" 2>/dev/null || true
  fi
  return 0
}

acquire_lock() {
  local lockdir="$1" guard started rc
  guard="$lockdir.reclaim"
  mkdir -p "$(dirname "$lockdir")"
  # A live lock is simply busy: answer without the guard (the answer "busy" is always safe). Only a free or a
  # stale lock needs the guard, and it is judged again under it.
  if [ -d "$lockdir" ] && ! _dopamine_lock_stale "$lockdir" && [ -d "$lockdir" ]; then
    return 1
  fi
  _dopamine_my_lstart > /dev/null
  # Wait for the guard (it is held for milliseconds). Every pass counts and sleeps, whether or not an old guard
  # could be cleared: after 5 s without getting it the caller reports busy, which is always the safe answer.
  started=$SECONDS
  until mkdir "$guard" 2>/dev/null; do
    [ $((SECONDS - started)) -lt 5 ] || return 1
    _dopamine_clear_old_guard "$guard"
    sleep 0.05
  done
  rc=0
  _dopamine_acquire_guarded "$lockdir" || rc=$?
  rmdir "$guard" 2>/dev/null || rm -rf "$guard"
  return "$rc"
}
