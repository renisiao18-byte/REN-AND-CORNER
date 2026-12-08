# AGENTS.md — rules for all AI agents (ChatGPT, Claude, Codex, Cursor...)

Project: **REN & CORNER**, a 2D pixel-art top-down shop simulator (Phaser 3.90 + Vite + JavaScript). Repo: https://github.com/renisiao18-byte/REN-AND-CORNER

## How the owner works
The owner is not a programmer. They give ideas in plain words and send you this repo link. You read the project memory, turn ideas into tasks, write the code, test it, update the docs and hand the result back. Choose sensible defaults yourself and write the assumption in `PROGRESS.md`. Ask ONE focused question only when the answer changes the game concept. Explain results in simple language: what changed, how to test.

## Read first (in this order)
1. `PROJECT_MEMORY/GAME_DESIGN.md` (full concept from the owner) and `PROJECT_MEMORY/PROJECT.md` (confirmed decisions). If they disagree with other docs or code, tell the owner.
2. `PROJECT_MEMORY/PROGRESS.md` — what really works now.
3. `PROJECT_MEMORY/TASKS.md` and `PROJECT_MEMORY/IDEAS.md` — what to do.
4. `docs/ARCHITECTURE.md`, `docs/STYLE.md`, `docs/DECISIONS.md` — technical rules (read before touching code).

## How to talk to the owner (they are a beginner)
- Simple Russian, no heavy terms. Give exact file paths and say where to type each command (VS Code terminal; on Windows PowerShell use `npm.cmd`).
- Do not delete working features without need. No placeholders instead of real mechanics without explaining.
- After changes, check the project works and say what you could not check.

## Design rules
- One growing shop, not an empire or chain. No town exploration. Do not silently change confirmed decisions.
- Do not claim planned features are implemented. Do not remove working features without explaining why.

## Code rules
- Phaser 3.90 only (no Phaser 4 API). Stack: Vite, JavaScript ES modules, no TypeScript, no new dependency without an entry in `docs/DECISIONS.md`.
- Do not rewrite the project from scratch; inspect existing files first; small modular steps; keep it runnable after every change.
- One class per file. Scenes in `src/scenes/`, entities `src/entities/`, systems `src/systems/`, UI `src/ui/`, data `src/data/`, art `src/art/`.
- All numbers (sizes, speeds, colors, texture keys, event names) come from `src/config/`. No magic numbers.
- Modules talk through events (`src/config/events.js`) and the public methods in `ARCHITECTURE.md`.
- Pixel art: `pixelArt: true`, integer coordinates, no smoothing.
- Never commit `node_modules`, `dist`, secrets.
- Before finishing: `npm run build` must pass (or say clearly that you could not run it).

## Finishing a session (mandatory)
Update `PROJECT_MEMORY/PROGRESS.md` (what works, files changed, how to test, bugs) and `PROJECT_MEMORY/TASKS.md`/`IDEAS.md` (mark done, keep the next task first). Work that is not in the repo does not exist for the next AI.

## Delivering the work
- **You can push to the repo:** branch `feat/<name>` or `fix/<name>`, commit (`feat:`, `fix:`, `docs:`), push, open a PR with `.github/pull_request_template.md`. Never force-push; do not change `main` directly.
- **You cannot push (plain chat):** give the owner complete files, each with its full path from the repo root and a note "new" or "replace", always including updated `PROGRESS.md` and `TASKS.md`. The owner uploads them with Add file -> Upload files; same paths replace old files.
- **You cannot open the repo:** ask the owner to paste the file made by `npm run context`.
