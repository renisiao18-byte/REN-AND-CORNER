# ARCHITECTURE (актуально для текущего кода)

## Структура
```
index.html                 ← <div id="app">, Phaser рисует в него
src/
  main.js                  ← конфиг Phaser (640×448, pixelArt, Arcade, FIT), список сцен
  style.css                ← фон страницы, image-rendering: pixelated
  config/
    constants.js           ← размеры, скорости, ключи текстур/анимаций, DEPTH, время, экономика
    palette.js             ← все цвета (PAL)
    events.js              ← имена событий
  art/                     ← процедурная графика (рисуется кодом, ассетов-файлов пока нет)
    canvasUtil.js          ← createPixelTexture, автоконтур, drawMap, rng
    roomArt.js             ← создаёт все текстуры интерьера (вход: createRoomTextures)
    roomBackground.js      ← пол, стены, склад, проём двери, свет из окон
    props.js               ← мебель и предметы (полки, холодильники, прилавок, растения...)
    renArt.js              ← кадры и анимации Рена из PNG src/assets/ren.png
    uiArt.js               ← сердца, монета, солнце, панели HUD
  scenes/
    BootScene.js           ← создаёт все текстуры → запускает ShopScene
    ShopScene.js           ← создаёт World, игрока, взаимодействие E; запускает UIScene
    UIScene.js             ← HUD: сердца, монеты, день/время, уведомления
  entities/
    Player.js              ← Рен: движение с разгоном, анимации, тень, depth по Y
  systems/
    TimeSystem.js          ← игровое время (шлёт TIME_CHANGED)
    EconomySystem.js       ← деньги (шлёт MONEY_CHANGED)
    World.js               ← строит магазин по data/shopMap.js: картинки, коллизии, зоны E
  data/
    shopMap.js             ← КАРТА КАК ДАННЫЕ: помещения, стены, объекты, зоны действий (в тайлах)
  assets/ren.png           ← спрайт-лист Рена (собран из арта владельца)
  assets/*.svg, hero.png   ← остатки шаблона Vite, не используются
scripts/check-map.mjs      ← проверка карты без запуска игры (npm run check:map)
tools/preview/             ← просмотр карты в браузере без Phaser + скриншоты (node tools/preview/shot.mjs)
tools/build_ren_sprite.py  ← пересборка спрайта Рена из art-source/
```

## Как добавить предмет в магазин
1. Нарисовать текстуру в `art/props.js` и зарегистрировать в `art/roomArt.js` (`make('obj-имя', w, h, drawFn)`, автоконтур добавится сам) — либо положить PNG с тем же ключом.
2. Добавить запись в `OBJECTS` в `data/shopMap.js`: `col,row,w,h` (место на полу в тайлах), `solid: true` если твёрдый. Картинка встаёт на нижний край места и может быть выше него.
3. Если с ним можно взаимодействовать — запись в `INTERACTIONS` (E / Space).
4. Выполнить `npm run check:map`: проверит, что объекты не пересекаются и до всего можно дойти.
5. Посмотреть результат: `node tools/preview/shot.mjs out.png "colliders&zones"`.

## Владение модулями
| Модуль | Файлы |
|---|---|
| Ядро | `main.js`, `config/*`, `BootScene` |
| Графика | `art/*` |
| Интерьер и карта | `systems/World.js`, `data/shopMap.js`, `ShopScene` |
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
- Взаимодействие: зона из `INTERACTIONS` (shopMap.js) + клавиша E/Space → `INTERACT` + `TOAST`.

## Слои (DEPTH)
Фон −100 → ковёр −50 → настенный декор −20 → объекты и Рен по Y (0…448) → виньетка 900 → подсказка 950 → HUD 1000+.

## Экран и пиксель-арт
640×448 (тайл 32, карта 20×14), `Scale.FIT` + `image-rendering: pixelated`, `pixelArt` и `roundPixels` включены, Arcade без гравитации. Тело Рена — прямоугольник 14×8 у ног. F2 — показать коллайдеры.
