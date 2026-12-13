---
name: phone
description: Set up the iPhone "Edit Room" share shortcut, so a reel saved on the phone can be shared to Edit Room and turned into a wild card (a breakdown of why it worked, plus ideas for their own version). Use when the person asks to send videos or reels from their phone to Edit Room, set up the shortcut, or asks why a shared reel didn't arrive.
---

# Send reels from the iPhone

> Note: The iPhone Share Shortcut relies on Apple Shortcuts + iCloud Drive . Without it, drag and drop or upload saved videos straight into Edit Room in your browser (`http://127.0.0.1:4310`).

Edit Room never downloads from links. On the phone the person saves the video first (Instagram, TikTok and YouTube
all have Save video or Download), then shares the video from Photos to the **Edit Room** shortcut. It lands in iCloud
Drive, Edit Room on the Mac picks it up, measures it, and queues the breakdown for Claude Code. It shows up in Edit
Room's **Wild cards** view.

1. **Make the shortcut.** Run `editroom phone`. It builds the shortcut, signs it with this Mac's iCloud account and
   opens it: Shortcuts asks to add it. Tell them to click **Add Shortcut**. If signing fails, the Mac isn't signed in
   to iCloud: they need System Settings > Apple Account first.
2. **Get it on the phone.** It arrives through iCloud: on the iPhone, Settings > Apps > Shortcuts > iCloud Sync on
   (and iCloud Drive on). It can take a minute to appear in the Shortcuts app.
3. **Try it.** On the phone: save any short video, open it in Photos, tap Share, scroll the list and tap **Edit
   Room**. The first time, iOS asks to let it save to iCloud Drive: Allow. "Sent" means it's on its way.
4. **The breakdown is a job for Claude Code**, like comments: it waits in Edit Room's queue until a session says
   "work Edit Room's jobs" (`/editroom:work`). Say so.

If a shared video doesn't show up:
- Is iCloud Drive syncing on both? A big video takes a while to upload from the phone.
- Run `editroom doctor`: it checks the reel-breakdown skill and the iCloud inbox.
- Look in `<workspace>/wild cards/inbox/failed/`: each file there has a `.why.txt` saying what went wrong (a shared
  link instead of a video is the usual one).
