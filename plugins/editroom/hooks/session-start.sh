#!/bin/bash
# SessionStart: put Edit Room's runtime first on PATH for the commands Claude runs this session (macOS & Windows Git Bash).
# Quiet and harmless when Edit Room isn't installed, or on a computer set up by hand (no "runtime" in settings).
[ -n "${CLAUDE_ENV_FILE:-}" ] || exit 0
SET="${EDITROOM_SETTINGS:-$HOME/.editroom/settings.json}"
[ -f "$SET" ] || exit 0

RT=""
if command -v node >/dev/null 2>&1; then
  RT="$(node -e 'try{const d=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));if(typeof d.runtime==="string")process.stdout.write(d.runtime)}catch{}' "$SET" 2>/dev/null || true)"
elif command -v plutil >/dev/null 2>&1; then
  RT="$(plutil -extract runtime raw -o - "$SET" 2>/dev/null || true)"
fi
[ -n "$RT" ] || exit 0

# Convert Windows path (C:\...) to POSIX path when running under Git Bash / MSYS2
if command -v cygpath >/dev/null 2>&1 && [[ "$RT" == *\\* || "$RT" =~ ^[A-Za-z]: ]]; then
  RT="$(cygpath -u "$RT" 2>/dev/null || echo "$RT")"
fi

# the drawing tool (HyperFrames) sends usage pings unless told not to: nothing about an edit leaves this computer
QUIET='export HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1'

esc() { printf "'%s'" "${1//\'/\'\\\'\'}"; }

# POSIX pixi layout (macOS / Linux)
ENV_BIN="$RT/.pixi/envs/default/bin"
if [ -x "$ENV_BIN/python3" ]; then
  grep -qF "$ENV_BIN" "$CLAUDE_ENV_FILE" 2>/dev/null && exit 0
  printf 'export PATH=%s:%s:"$PATH"\n' "$(esc "$ENV_BIN")" "$(esc "$RT/npm/bin")" >> "$CLAUDE_ENV_FILE"
  echo "$QUIET" >> "$CLAUDE_ENV_FILE"
  exit 0
fi

# Windows pixi layout (under Git Bash / MSYS2)
WIN_ENV="$RT/.pixi/envs/default"
if [ -f "$WIN_ENV/python.exe" ]; then
  grep -qF "$WIN_ENV" "$CLAUDE_ENV_FILE" 2>/dev/null && exit 0
  printf 'export PATH=%s:%s:%s:%s:"$PATH"\n' \
    "$(esc "$WIN_ENV")" \
    "$(esc "$WIN_ENV/Scripts")" \
    "$(esc "$WIN_ENV/Library/bin")" \
    "$(esc "$RT/npm")" >> "$CLAUDE_ENV_FILE"
  echo "$QUIET" >> "$CLAUDE_ENV_FILE"
  exit 0
fi

exit 0
