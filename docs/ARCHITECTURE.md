# ARCHITECTURE (актуально для текущего кода)

## Структура
```
index.html                 ← <div id="app">, Phaser рисует в него
src/
  main.js                  ← конфиг Phaser (480×272, pixelArt, Arcade, FIT), список сцен
  style.css                ← фон страницы, image-rendering: pixelated
  config/
    constants.js           ← размеры, скорости, ключи текстур/анимаций, DEPTH, время, экономика
    palette.js             ← все цвета (PAL)
    events.js              ← имена событий
  art/                     ← процедурная графика (рисуется кодом, ассетов-файлов пока нет)
    canvasUtil.js          ← createPixelTexture, автоконтур, drawMap, rng
    roomArt.js             ← фон комнаты, мебель, товары, растения, ковёр
    renArt.js              ← кадры и анимации Рена из PNG src/assets/ren.png
    uiArt.js               ← сердца, монета, солнце, панели HUD
  scenes/
    BootScene.js           ← создаёт все текстуры → запускает ShopScene
    ShopScene.js           ← комната, коллизии, игрок, взаимодействие; запускает UIScene
    UIScene.js             ← HUD: сердца, монеты, день/время, уведомления
  entities/
    Player.js              ← Рен: движение с разгоном, анимации, тень, depth по Y
  systems/
    TimeSystem.js          ← игровое время (шлёт TIME_CHANGED)
    EconomySystem.js       ← деньги (шлёт MONEY_CHANGED)
  data/
    shopLayout.js          ← PROPS (предметы), COLLIDERS, INTERACTABLES
  counter.js, assets/      ← остатки шаблона Vite, не используются
```

## Как добавить предмет в магазин
1. Нарисовать текстуру в `art/roomArt.js` (`make('obj-имя', w, h, drawFn)` — автоконтур добавится сам).
2. Добавить запись в `PROPS` (`x` — левый край, `y` — линия основания; сортировка по `y`).
3. Если предмет твёрдый — добавить прямоугольник в `COLLIDERS`.
4. Если с ним можно взаимодействовать — запись в `INTERACTABLES` (E / Space).

## Владение модулями
| Модуль | Файлы |
|---|---|
| Ядро | `main.js`, `config/*`, `BootScene` |
| Графика | `art/*` |
| Интерьер | `ShopScene`, `data/shopLayout.js` |
| Игрок | `entities/Player.js` |
| UI | `UIScene` |
| Время и деньги | `systems/*` |

## События (`config/events.js`)
| Событие | Данные | Шлёт | Слушает |
|---|---|---|---|
| `MONEY_CHANGED` | `{ amount }` | EconomySystem | UIScene |
| `TIME_CHANGED` | `{ day, weekday, hour, minute, label, clock }` | TimeSystem | UIScene |
| `HEALTH_CHANGED` | `{ hearts, max }` | (будет Player) | UIScene |
| `INTERACT` | `{ id }` | ShopScene | будущие системы |
| `TOAST` | `{ text }` | кто угодно | UIScene |

## Контракты
- `Player`: `new Player(scene, x, y)`, `update(dtSeconds)`, `getFacing()`; ключи кадров `<dir>-0` (стойка) и `<dir>-1..4` (шаги), dir = down|left|right|up, анимации `ren-walk-<dir>`.
- Системы получают `game` и общаются через `game.events`; UIScene получает их в `init(data)`.
- Взаимодействие: зона из `INTERACTABLES` + клавиша E/Space → `INTERACT` + `TOAST`.

## Слои (DEPTH)
Фон −100 → ковёр −50 → настенный декор −20 → объекты и Рен по Y (0…272) → виньетка 900 → подсказка 950 → HUD 1000+.

## Экран и пиксель-арт
480×272 (тайл 16), `Scale.FIT` + `image-rendering: pixelated`, `pixelArt` и `roundPixels` включены, Arcade без гравитации. Тело Рена — прямоугольник 10×6 у ног. F2 — показать коллайдеры.
