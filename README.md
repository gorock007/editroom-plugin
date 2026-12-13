# Edit Room plugin for Claude Code

Edit Room turns a raw talking-head take into a finished reel on your own Mac, with Claude Code as the editor. You
film, it cuts the pauses and repeats, adds captions, graphics, sound and a grade, and you change anything by
clicking on it and saying what you want.

This repo holds only the Claude Code plugin: the commands that install Edit Room, connect Claude Code to it and
work its jobs. Edit Room itself is downloaded with a licence key from
[editroom-delivery.vercel.app](https://editroom-delivery.vercel.app).

## Install

In Terminal:

```bash
claude plugin marketplace add gorock007/editroom-plugin && claude plugin install editroom@editroom
```

Then in Claude Code, with the key from your purchase page or email:

```
/editroom:setup ER-YOUR-KEY
```

You need an Apple Silicon Mac (M1 or newer) on macOS 14 or later, and Claude Code. No admin password is asked for.

Setup asks which install you want:

- **Light:** about 2.5 GB and a few minutes. You edit by talking to Claude Code: "edit my video", then "make the
  captions bigger". Nothing runs in the background.
- **With the browser room:** the same, plus Edit Room in your browser, where you click anything in the edit and say
  what to change. You can add it later with `/editroom:room`.

The speech and sound models (about 3 GB) download during your first edit.

## Commands

| Command | What it does |
| --- | --- |
| `/editroom:setup <key>` | Downloads Edit Room and installs it, light or with the browser room |
| `/editroom:edit <recording>` | Edits a recording into a finished reel right in Claude Code |
| `/editroom:room` | Adds the browser room to a light install |
| `/editroom:work` | Claude Code becomes the room's editor: it does every comment and first edit you leave there |
| `/editroom:open` | Opens the browser room |
| `/editroom:update` | Gets the latest version; your own changes are kept |
| `/editroom:doctor` | Checks the install and fixes what it safely can |
| `/editroom:customize` | Changes Edit Room itself, or teaches it a rule for every edit |
| `/editroom:phone` | Sets up the iPhone share shortcut for saved reels |

## What leaves your Mac

The plugin sends three things to the download site, and only when you set up or update: your licence key, a
16-character one-way hash of this Mac's hardware id, and the version you have. Your footage, transcripts and edits
stay on your Mac. The editing runs on your own Claude plan.

## Licence

The plugin and Edit Room are proprietary. A licence key covers the Macs listed on your purchase page.
