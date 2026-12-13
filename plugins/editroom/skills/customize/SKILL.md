---
name: customize
description: Change Edit Room itself - add or remove a feature, tweak the UI, shortcuts, defaults, or teach its editing skill a new personal rule. Use when the person asks to customize or improve how Edit Room looks or behaves, rather than editing one video.
---

# Customize Edit Room

Edit Room belongs to the buyer: the full source code lives right on their computer as a local git repo, so you can
improve, extend, and tailor it to their exact editing workflow — and future `/editroom:update` runs automatically save
their commits on a `mine-<timestamp>` branch so nothing is lost.

## Where everything lives (also in `~/.editroom/settings.json`)
- **The app** (`~/Edit Room/app`): a git repo.
  - `server/` — TypeScript + Express backend (projects, preview proxy, cuts, mix, shots, exporter, MCP server).
  - `src/` — React + Vite frontend (`App.tsx`, `components/`, `styles.css`).
  - `README.md` & `STYLE.md` — architecture overview and visual design rules (glass-over-sky look, tokens, typography). Read `README.md` first before making bigger changes.
- **Personal editing rules** (`~/Edit Room/lessons.md` by default, or `lessons` in `settings.json`):
  - Wins over the house rules in `~/.claude/skills/talking-head-reel-edit/references/lessons.md`.
  - Updates **never** touch `lessons.md` — put taste, pacing, caption style, and brand rules here!
- **Editing skill** (`~/.claude/skills/talking-head-reel-edit`): replaced on `/editroom:update`, so avoid putting personal rules inside it.
- **Settings** (`~/.editroom/settings.json`): paths (`workspace`, `drafts`, `sfx`, `music`, `renders`, `lessons`), `"voice"` (`adaptive` or `house`), `"features"` (`people`, `phone`).

## Great things you can customize together
- **Editing taste**: "Always highlight numbers in gold", "Keep pauses under 0.25s", "Never use CRT flashes" -> add to `lessons.md`.
- **UI & workflow tweaks**: custom keyboard shortcuts, default caption presets, export presets, custom sidebar buttons, theme/wallpaper tweaks -> edit `src/` and `server/`.
- **Custom templates**: drop or tweak templates under `<workspace>/templates/` to match their exact channel brand.

## How to change the app safely
1. **Explain the plan** in 1–2 plain-English sentences before touching files. Keep changes small and focused.
2. **Checkpoint git first**: run `git status` in the app folder (`~/Edit Room/app`). If there are uncommitted edits from earlier, commit them with a clear message first so it's always easy to roll back (`git revert` / `git checkout`).
3. **Edit, typecheck, and build**:
   - Make the change in `src/` or `server/`.
   - Run `npm run typecheck` and `npx vite build` (and `npm test` if you touched `server/`) inside the app folder.
4. **Restart and verify**:
   - Run `editroom restart`.
   - Verify the server answers (`http://127.0.0.1:4310/api/me` with `Host: 127.0.0.1:4310`) and open or refresh Edit Room (`editroom open`) so they can see the change live. Fix any issue before saying it's done.
5. **Commit clearly**: commit with a plain-English message describing what it does for them (e.g. `"Captions: default keyword highlight to warm gold"`). When `/editroom:update` runs later, their commits are preserved on a `mine-<timestamp>` branch and can be cherry-picked onto the new release anytime.

## Guardrails
- Never touch their footage or real edits to test a change: copy a project into a scratch folder first.
- Never add outbound network calls or telemetry that send their footage, transcripts, or projects anywhere.
