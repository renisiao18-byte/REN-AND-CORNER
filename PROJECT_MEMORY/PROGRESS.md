# Development Progress

## Current stage
Playable prototype: shop interior, Ren walking, HUD, time and money. Gameplay loop (goods, customers, checkout) is NOT implemented yet.

## Environment
- Node.js, VS Code, Vite (vanilla JavaScript), Phaser 3.90.
- Start: `npm install`, then `npm run dev`. In Windows PowerShell use `npm.cmd` if `npm` is blocked.
- Check before finishing a task: `npm run build` (not yet verified by an AI on this machine's setup: run it locally).

## What works now (implemented)
- Pixel-art shop interior drawn by code (`src/art/`): wooden floor, walls with beam, 3 jar shelves, window with light rays, fridge, bakery cabinet, menu board, 8 vegetable racks (left), 6 grocery racks (right), counter with register, table with checkered cloth, plants, rug, doorway, vignette. Every sprite has a 1px dark outline.
- Ren: sprite from the owner's artwork (`art-source/ren_sheet_source.png`, built into `src/assets/ren.png`): 4 directions, idle + 4 walk frames, ~32 px tall, shadow. Matches `PROJECT.md` appearance. Not yet visually checked inside the running game (no Phaser available in the session that built it): run `npm run dev` and look.
- Movement: WASD/arrows, smooth accel/decel, diagonal normalized, slides along walls and furniture, Y-sorting.
- Interaction: zones "Касса" and "Дверь" with `[E]` hint; E/Space shows a toast. F2 shows colliders.
- HUD: hearts, coins (1,250), "Mon. 1 / 09:20" with running time and weekday.
- Systems: `TimeSystem`, `EconomySystem`. Modules talk via events (`src/config/events.js`).
- Tested in headless Chromium: no errors, movement, collisions, HUD and E work.

## Conflicts between code and GAME_DESIGN.md (found on analysis; the concept wins)
1. Tile and map size: code uses tile 16 px, canvas 480x272, interior 30x17 tiles. Concept: tile 32x32, first map 20x14 tiles (640x448). The interior art and layout must be rebuilt at 32 px.
2. Shop size and contents: current interior is bigger and fuller (8 vegetable racks, 6 grocery racks, 3 wall shelves) than a "small starting shop". Needs trimming to fit 20x14 with a small storage room and expansion room.
3. Outside world: the village must be visible through windows and the door (not explorable). Not implemented.
4. Required systems vs code: Player, Economy, UI exist. Missing: World (map as data), Shop, Shelves, Products, Customers, Progression, SaveSystem. Time system exists (extra).

## Known limits
- Resolution 480x272, `Scale.FIT`, `pixelArt` rendering; fractional scale can give uneven pixels.
- HUD uses a system font (Courier New), no pixel font yet.
- Palette and layout were matched by eye to a reference screenshot.
- No items, inventory, customers, checkout, save yet.

## Technical docs
`docs/ARCHITECTURE.md` (structure, events), `docs/STYLE.md` (palette, sprites), `docs/DECISIONS.md` (decisions).

## Update rule
After each meaningful session update this file: what now works, which files changed, how to test, known bugs.
