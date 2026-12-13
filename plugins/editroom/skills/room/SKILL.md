---
name: room
description: Add Edit Room's browser room to a light install - a live preview where you click anything in the edit to change it, with undo, options side by side and export. Use when the person asks for the room, the preview, the app, or "the browser version" after a light install.
disable-model-invocation: true
---

# Add the browser room

1. `editroom kind` prints the kind of install. If it already ends in ` room`, the room is installed: run
   `editroom open` and stop. If `editroom` isn't found, they need `/editroom:setup` first.
2. Say what this adds, in two lines: Edit Room in their browser, a small background service that keeps it running
   (it starts with the Mac), and Claude Code's connection to it. About 0.5 GB and a minute or two. Their edits, footage
   and rules stay as they are.
3. Get the bundle again with the saved key: `editroom-licence get` (or
   `node "${CLAUDE_PLUGIN_ROOT}/bin/editroom-licence.mjs" get`). Its last line is the bundle's path. If it refuses,
   explain its message in plain words; never bypass a refusal.
4. Unpack it into a new empty temporary folder (`tar -xzf <bundle> -C <tmp>`) and run `bash install.sh --room` from
   there in the background, checking until it ends. Never use `sudo`. If it stops with an error, read the error line
   and the log it names, fix what you safely can, and run it again.
5. Run `editroom doctor` and explain anything it flags. Then tell them: Edit Room is open at
   `http://127.0.0.1:4310`; the edits they made from chat are listed there. To have comments worked, start a **new**
   Claude Code session and run `/editroom:work`, and leave it open while they edit.
