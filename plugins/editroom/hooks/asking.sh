#!/bin/bash
# Notification (permission_prompt): Claude Code is showing a permission prompt and waits for the person's OK. Tell Edit
# Room, so its page says "Claude Code is waiting for your OK" while this session holds one of its jobs (Edit Room
# ignores the call when no job is held). Changes no permission. Quiet and harmless when Edit Room isn't running.
cat >/dev/null 2>&1 || true   # the hook's JSON on stdin isn't needed
command -v curl >/dev/null 2>&1 || exit 0
curl -fsS -m 2 -X POST -H 'content-type: application/json' -d '{}' "http://127.0.0.1:${ROOM_PORT:-4310}/api/worker/asking" >/dev/null 2>&1 || true
exit 0
