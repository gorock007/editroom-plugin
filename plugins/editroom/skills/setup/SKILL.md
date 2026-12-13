---
name: setup
description: Install Edit Room on this Apple Silicon Mac with the licence key from the purchase page. Run once after buying. A light install (edit by talking to Claude Code) takes a few minutes; the browser room can come with it or later.
disable-model-invocation: true
argument-hint: "<licence key ER-…> [light | room]"
---

# Set up Edit Room

Walk the person through it in plain words; they may never have used a terminal. Say what each step does before it
runs, and keep them posted during the long ones. This version is for **Apple Silicon Macs (M1 or newer) on macOS 14+**,
with zero admin rights. It is not sold for Windows or Intel Macs.

1. **Check this computer.** Stop with a clear explanation if a check fails:
   - `uname -s` is `Darwin` and `uname -m` is `arm64` (an Apple Silicon Mac). On Windows or an Intel Mac (`x86_64`), stop:
     say this version runs on Apple Silicon Macs only, nothing was installed, their key is untouched, and they can
     write to the seller for a refund. Do not try to install it another way.
   - `sw_vers -productVersion` is 14 or higher; `df -h ~` shows at least 8 GB free.
2. **Which install.** `$ARGUMENTS` may end in `light` or `room`. If it has neither, ask once, in these words or close:
   - **Light (recommended to start):** about 2.5 GB and a few minutes. They edit by talking to Claude Code: "edit my
     video", then "make the captions bigger". No app to open, nothing running in the background.
   - **With the browser room:** the same, plus Edit Room in their browser (a preview where they click anything in the
     edit and say what to change, with undo, options side by side and export). About 0.5 GB and a minute or two more, and a
     small background service that keeps it running.
   - Either way the room can be added later with `/editroom:room`, and nothing is lost by starting light.
3. **Download and verify the bundle.** `$ARGUMENTS` starts with their licence key (`ER-…`, shown on the after-payment page and in their email). If they gave none, ask for it.
   - Run `editroom-licence get <key>` (or `node "${CLAUDE_PLUGIN_ROOT}/bin/editroom-licence.mjs" get <key>`): it checks the key, downloads the latest bundle into `~/Edit Room/.downloads` (about 50 MB), verifies its SHA-256 checksum, and saves the key for future updates. Its last line on stdout is the bundle's path.
   - If it refuses, explain its message in plain words (a mistyped key, a refund, or the key already on 3 computers: `editroom-licence release` on an older computer frees one slot). Never bypass a refusal.
   - (If they already have a local `editroom-<version>.tar.gz` path, skip the download.)
   - Unpack the bundle into a new empty folder in the system temp folder (`tar -xzf <bundle> -C <tmp>`) and read its `README.txt` and `VERSION`.
4. **Install (no admin password).** From the unpacked folder, in the background, checking on it until it finishes:
   - Light: `bash install.sh --light` (a few minutes: a self-contained runtime with Python 3.12, ffmpeg, Node 22 and
     Whisper for the Apple GPU into `~/Edit Room/.runtime`, the editing skills into `~/.claude/skills`, earshot for the
     sound checks).
   - With the room: `bash install.sh --light --room` (the same, then the app as a local git repo, its background
     service, and Claude Code's connection to it; it opens Edit Room in their browser at the end).
   - Never use `sudo` or an Administrator prompt. If it stops with an error, read the error line and the log file it names, fix what you safely can, and re-run it with the same options (the installer is safe to repeat).
5. **Check.** Review the `editroom doctor` output the installer ends with (or run `editroom doctor`) and explain anything it flags in plain words. On a light install, "Whisper's model isn't downloaded yet" is expected.
6. **Tell them what's next**, short and welcoming:
   - Say once: the speech and sound models (about 3 GB) download during the first edit, so the first one takes a little longer.
   - **Light:** start a **new** Claude Code session (so it picks up the editing skills and PATH) and say **"edit my
     video"** with the path to a recording, or run `/editroom:edit <path>`. The finished reel is a file they can post.
   - **With the room:** Edit Room is open at `http://127.0.0.1:4310` (or `editroom open` anytime). Click **+** to drop in
     a recording. Then start a **new** Claude Code session and run `/editroom:work` (or say **"work Edit Room's
     jobs"**) and leave it open while editing: every comment they leave in Edit Room goes straight to it.
   - A first edit runs for most of an hour and hundreds of commands. If the session asks before every command it will
     sit waiting for them; in **auto mode** (Shift+Tab until it says auto) it carries on by itself.
   - Their own Claude plan powers the editing: Edit Room holds no API keys and sends nothing to a third-party server.
   - To teach it their taste or change Edit Room itself: `/editroom:customize`.
