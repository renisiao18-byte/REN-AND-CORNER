# Development Progress

## Current stage
Playable prototype: shop interior, Ren walking, HUD, time and money. Gameplay loop (goods, customers, checkout) is NOT implemented yet.

## Environment
- Node.js, VS Code, Vite (vanilla JavaScript), Phaser 3.90.
- Start: `npm install`, then `npm run dev`. In Windows PowerShell use `npm.cmd` if `npm` is blocked.
- Check before finishing a task: `npm run build` (not yet verified by an AI on this machine's setup: run it locally).

## What works now (implemented)
- Grid 32 px, first map 20x14 tiles (640x448) described as DATA in `src/data/shopMap.js`; `systems/World.js` builds the shop from it (floor, walls, objects, colliders, interaction zones).
- Shop (drawn by code, `src/art/props.js`, `roomBackground.js`): wooden floor, back wall with beam, 2 windows showing a village view, 2 wall jar shelves, 2 fridges, bakery cabinet, 3 produce stands (left), 2 island shelves (center), 2 grocery stands (right), counter with register/basket/bag next to the exit, small storage room with crates (doorway), plants, rug, front door opening.
- Ren: owner's sprite sheet (`art-source/ren_sheet_source.png` -> `src/assets/ren.png`, ~48 px tall, 4 directions, idle + 4 walk frames), shadow, WASD/arrows with smooth accel, slides along walls, Y-sorting.
- Interaction zones (E / Space): register, storage; the exit prompt appears only when Ren is right against the door (8 px strip). Small doormat (2x1 tiles) at the entrance. Walk animation follows real movement, so Ren no longer steps in place against walls (needs owner's check in the real game). F2 shows colliders.
- HUD: hearts, coins, "Mon. 1 / 09:20" with running time and weekday. Systems: `TimeSystem`, `EconomySystem`, `World`.
- Tools: `npm run check:map` (map sanity + reachability); `node tools/preview/shot.mjs out.png "colliders&zones"` renders the room in headless Chromium without Phaser.

## How this was verified (honest status)
- Checked: map data (no overlaps, everything reachable, mutation-tested), import/export consistency, JS syntax, and the rendered picture of the shop and Ren via the preview tool (screenshots reviewed).
- Confirmed by the owner (screenshot, 2026-12-09): the real game starts with `npm run dev`, shows the new shop, Ren, HUD, and Ren walks around. The clock panel at the top right looked cut off in that screenshot (probably the screenshot crop, not confirmed).
- NOT checked: `npm run build` (the session that built this had no package installs). The owner should run `npm install`, `npm run dev`, `npm run build` and report errors.

## Conflicts between code and GAME_DESIGN.md
- Resolved: tile 32 px and 20x14 map. Remaining: village visible outside windows/door is only a small picture inside the windows (A4), no walking villagers; Progression, Shop, Shelves, Products, Customers, SaveSystem, menus, tutorial not implemented.

## Known limits
- Resolution 640x448, `Scale.FIT`, `pixelArt` rendering; fractional scale can give uneven pixels.
- HUD uses a system font (Courier New), no pixel font yet.
- Interior is drawn by code: clean but simpler than the owner's reference images; to be improved with generated PNG art (keys stay the same).
- No items, inventory, customers, checkout, save yet.

## Technical docs
`docs/ARCHITECTURE.md` (structure, events), `docs/STYLE.md` (palette, sprites), `docs/DECISIONS.md` (decisions).

## Update rule
After each meaningful session update this file: what now works, which files changed, how to test, known bugs.

## Update 2026-12-10: спрайты из листов ИИ
- Владелец прислал 15 листов. Нарезано 125 PNG в `src/assets/art/sprites/` (`tools/build_from_sheets.py`, список в `docs/ART_SPRITES.md`).
- В игре заменены: полки, холодильники, овощные прилавки, острова, прилавок с кассой, ящики, растения, коврик, часы, картины. Проверено: `npm run check:map` и `npm run build` проходят, скриншот игры в headless-браузере без ошибок консоли.
- Мельница не нужна. Покупателей 01–04 нет. HUD/UI, меню, эффекты, улица пока не подключены.

## Update 2026-12-10 (2): HUD, меню, эффекты
- HUD на PNG (`spr-ui-*`), новая `MenuScene` (старт игры теперь с меню), эффекты `spr-fx-*` как анимации. `npm run build` проходит, меню и игра открываются в headless-браузере без ошибок.
- Не подключено: улица в окнах, иконки и портреты, эмоции, покупатели (нет C1), ходьба Рена нового размера.
