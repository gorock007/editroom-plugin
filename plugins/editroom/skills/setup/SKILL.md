---
name: setup
description: Install Edit Room on this Apple Silicon Mac with the licence key from the purchase page, connect Claude Code, and open Edit Room in the browser. Run once after buying.
disable-model-invocation: true
argument-hint: "<licence key ER-…>"
---

# Set up Edit Room

Walk the person through it in plain words; they may never have used a terminal. Say what each step does before it
runs, and keep them posted during the long ones. This version is for **Apple Silicon Macs (M1 or newer) on macOS 14+**,
with zero admin rights. It is not sold for Windows or Intel Macs.

1. **Check this computer.** Stop with a clear explanation if a check fails:
   - `uname -s` is `Darwin` and `uname -m` is `arm64` (an Apple Silicon Mac). On Windows or an Intel Mac (`x86_64`), stop:
     say this version runs on Apple Silicon Macs only, nothing was installed, their key is untouched, and they can
     write to the seller for a refund. Do not try to install it another way.
   - `sw_vers -productVersion` is 14 or higher; `df -h ~` shows at least 10 GB free.
2. **Download and verify the bundle.** `$ARGUMENTS` is their licence key (`ER-…`, shown on the after-payment page and in their email). If they gave none, ask for it.
   - Run `editroom-licence get <key>` (or `node "${CLAUDE_PLUGIN_ROOT}/bin/editroom-licence.mjs" get <key>`): it checks the key, downloads the latest bundle into `~/Edit Room/.downloads` (a large download, well over 100 MB: say so and keep them posted), verifies its SHA-256 checksum, and saves the key for future updates. Its last line on stdout is the bundle's path.
   - If it refuses, explain its message in plain words (a mistyped key, a refund, or the key already on 3 computers: `editroom-licence release` on an older computer frees one slot). Never bypass a refusal.
   - (If they already have a local `editroom-<version>.tar.gz` path, skip the download.)
   - Unpack the bundle into a new empty folder in the system temp folder (`tar -xzf <bundle> -C <tmp>`) and read its `README.txt` and `VERSION`.
3. **Install (no admin password).** Run `bash install.sh` from the unpacked folder in the background and check on it until it finishes (5–15 minutes the first time: installs a self-contained pixi runtime with Python 3.12, ffmpeg, Node 22, Whisper, PyTorch, uv, and git into `~/Edit Room/.runtime`, installs the app as a local git repo, installs the editing skills, earshot, and speech models).
   - Never use `sudo` or an Administrator prompt. If it stops with an error, read the error line and the log file it names, fix what you safely can, and re-run it (the installer is safe to repeat).
4. **Connected & open.** The installer starts Edit Room (`http://127.0.0.1:4310`, configured to auto-start on login), connects Claude Code (`editroom connect`), runs `editroom doctor`, and **automatically opens Edit Room in their browser**. If it noted Claude Code wasn't connected yet, run `editroom connect`.
5. **Check.** Review the `editroom doctor` output (or run `editroom doctor` if needed) and explain anything it flags in plain words.
6. **Tell them what's next**, short and welcoming:
   - Edit Room should now be open in their browser at `http://127.0.0.1:4310` (or run `editroom open` anytime). Click **+** to drop in a recording and start their first edit.
   - Start a **new** Claude Code session (so it picks up Edit Room's MCP tools and PATH) and run `/editroom:work` (or say **"work Edit Room's jobs"**). Leave that session open while editing: every comment they leave in Edit Room goes straight to it. A first edit takes most of an hour of steps, so if that session asks before every command it will sit waiting for them; in **auto mode** (Shift+Tab until it says auto) it carries on by itself. Edit Room's page says so whenever Claude Code is waiting for their OK.
   - Their own Claude plan powers the editing — Edit Room holds no API keys and sends nothing to a third-party server.
   - They own the app: anytime they want to tweak the UI, add shortcuts, or teach Edit Room their style, run `/editroom:customize` and ask Claude to modify it.
   - Optional: `/editroom:phone` sets up the iPhone Share Shortcut to send saved reels to Wild cards.
