# Next Tasks

Do one small task at a time, test it, mark complete only when really implemented and checked. Order below is the plan agreed from GAME_DESIGN.md.

## Done
- [x] Clean Phaser scene structure (`src/scenes`, `entities`, `systems`, `art`, `config`, `data`)
- [x] Prototype interior at 16 px tiles (to be rebuilt at 32 px), collisions, entrance
- [x] Ren sprite (owner's art), animation, movement, collisions
- [x] Interaction zones (register, door), HUD, time, money

## Phase A: first full shop map (20x14 tiles, 32 px)
- [x] A1 Grid 32 px, 640x448, map as data (`data/shopMap.js`) + `World` module (needs owner's run of `npm run dev` / `npm run build` to confirm)
- [x] A2 Interior art at 32 px drawn by code (floor, walls, windows, register by the exit, shelves, fridges, storage room, plants, rug)
- [x] A3 Colliders and interaction zones generated from the map data; reachability checked by `npm run check:map`
- [ ] A3b Owner confirms in the real game: Ren size, speed, collisions, E prompts feel right (game runs and shows the shop, confirmed; feel and `npm run build` still to confirm; check that the HUD clock is not cut off)
- [ ] A4 Village outside: richer view through windows and the door (road, houses, trees, fences, flowers), a few walking villagers. Not explorable. (Windows already show a small village picture.)
- [ ] A5 Expandability: map and object lists in data so later rooms and upgrades can be added without rewriting.

## Phase B: core loop (needs Phase A)
- [ ] B1 Products `data/items.js` (id, name, category, buyPrice, sellPrice, demand, texture), all 10 categories from GAME_DESIGN.md
- [ ] B2 `InventorySystem`: storage and shelf stock
- [ ] B3 Shelves (`Shelves`): put/take product with E, price setting
- [ ] B4 `Customer`: name, budget, preferences, patience; walks in, picks, goes to the register
- [ ] B5 Checkout queue and payment into `EconomySystem`
- [ ] B6 Ordering from a supplier and deliveries
- [ ] B7 Day cycle with lighting, end-of-day report
- [ ] B8 `SaveSystem` (localStorage)
- [ ] B9 Pixel font for the HUD

## Phase C: growth
- [ ] `Progression`: Ren level and shop level (separate)
- [ ] Upgrades and room expansion, interior customization
- [ ] Employees (cashier, seller, stockroom, universal)
- [ ] Regular customers, events, seasonal demand
- [ ] Art, sound, polish, balancing

Note: the world is the shop. The village is visible but not explorable (GAME_DESIGN.md section 3).
