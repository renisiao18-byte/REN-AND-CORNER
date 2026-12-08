# Next Tasks

Do one small task at a time, test it, mark complete only when really implemented and checked. Order below is the plan agreed from GAME_DESIGN.md.

## Done
- [x] Clean Phaser scene structure (`src/scenes`, `entities`, `systems`, `art`, `config`, `data`)
- [x] Prototype interior at 16 px tiles (to be rebuilt at 32 px), collisions, entrance
- [x] Ren sprite (owner's art), animation, movement, collisions
- [x] Interaction zones (register, door), HUD, time, money

## Phase A: first full shop map (20x14 tiles, 32 px)
- [ ] A1 Switch the grid to 32 px: `TILE=32`, game size 640x448, map described as data (`data/shopMap.js`: floor, walls, windows, door, objects). New `World` module builds the room from that data.
- [ ] A2 Interior art at 32 px: wooden floor, walls, windows, door, register next to the exit, 3-4 shelves, fridge, plants, rug. Small storage room with a doorway.
- [ ] A3 Colliders and interaction zones generated from the map data (register, door, shelves, fridge, storage). Ren fits through doorways.
- [ ] A4 Village outside: static backdrop visible through windows and the door (road, houses, trees, fences, flowers), a few walking villagers. Not explorable.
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
