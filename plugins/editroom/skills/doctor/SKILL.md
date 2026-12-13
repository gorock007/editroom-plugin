---
name: doctor
description: Check that Edit Room and everything it needs work on this Mac, and fix what doesn't. Use when Edit Room misbehaves, a job fails on a missing tool, or the person asks whether it's set up right.
---

Run `editroom doctor --deep` (if `editroom` isn't on PATH yet: `bash ~/"Edit Room"/.runtime/bin/doctor.sh --deep`).
Each failing line has a `fix:` — do the fixes that are safe (re-running the installer, `editroom start`, `editroom connect`) after telling the person what you'll do, then run the doctor again. Explain any warning line in plain words.
Never use `sudo`, Administrator elevation, or change OS system settings: if a fix needs that, tell the person how to do it themselves.
