---
name: update
description: Update Edit Room to the latest version (new templates, fixes). Uses the licence key saved at setup and preserves your customizations.
disable-model-invocation: true
argument-hint: "[licence key, if this computer has none saved]"
---

1. Run `editroom-licence update` (or `node "${CLAUDE_PLUGIN_ROOT}/bin/editroom-licence.mjs" update`; pass `get <key>` if `$ARGUMENTS` holds a key or it reports no saved key).
   - If it prints `up to date <version>`, tell the person and stop.
   - Otherwise, its last line is the new bundle's path. If it refuses, explain its message in plain words.
2. Unpack the bundle into a new empty temporary folder (`tar -xzf <bundle> -C <tmp>`) and run `bash install.sh --no-open` from there in the background (or `bash install.sh` to open in the browser), checking until it ends. Give it no other option: the installer keeps the kind of install that is there (light, or with the browser room).
   - The installer automatically commits and preserves the person's own committed or uncommitted app edits on a `mine-<timestamp>` git branch, and never touches their workspace, footage, or personal `lessons.md` rules. Delete the downloaded archive afterwards.
3. Run `editroom doctor`, then tell the person the new version (`editroom version`), any `mine-*` branch name if they had local customizations, and anything the doctor flags.
