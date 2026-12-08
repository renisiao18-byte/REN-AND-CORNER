# Next Tasks

Do one small task at a time, test it, mark complete only when really implemented and checked.

## Done
- [x] Clean Phaser scene structure (`src/scenes`, `entities`, `systems`, `art`, `config`, `data`)
- [x] Shop interior with collisions and entrance (art drawn by code; tile-based layout is still a possible later refactor)
- [x] Ren sprite, animation, movement, collisions
- [x] Interaction zones (register, door), HUD, time, money

## Next (in order)
- [ ] 4.1 Product data `src/data/items.js` (id, name, buyPrice, sellPrice, category, texture); categories from PROJECT.md
- [ ] 4.2 `InventorySystem`: Ren's storage and shelf stock (needs 4.1)
- [ ] 4.3 Interactive shelves: put/take product with E (`ShopScene`, `data/shopLayout.js`)
- [ ] 4.4 `Customer` entity (sprite, walking, choosing a product)
- [ ] 4.5 Checkout queue and payment -> `EconomySystem.add` (needs 4.4)
- [ ] 4.6 Ordering goods from a supplier and deliveries (menu in `src/ui/`)
- [ ] 4.7 Day cycle with lighting and end-of-day report
- [ ] 4.8 Save/load (`localStorage`)
- [ ] 4.9 Pixel font for HUD

## Later milestones
- [ ] Set prices, Ren and shop progression (separate levels)
- [ ] Upgrades and shop expansion, interior customization
- [ ] Employees and delegation (cashier, floor, stockroom)
- [ ] Customers with names, budgets, patience, repeat visits; events, seasonal demand
- [ ] Art, sound, polish and balancing

Note: the world is the shop only. No town exploration or outdoor village (see PROJECT.md).
