# Спрайты из листов ИИ (spr-*)

Листы владельца: `art-source/sheets/S00..S14.png` (+ `S_V2.png`). Нарезка: `python3 tools/build_from_sheets.py`
(нужны pillow, numpy, scipy) -> `src/assets/art/sprites/spr-<ключ>.png`. Таблица «лист / номер предмета / ключ / размер» лежит в скрипте (`MAP`).
Ключи грузятся автоматически (`src/config/interiorArt.js`, SPRITE_ART). Префикс `spr-` нужен, чтобы не пересекаться с текстурами, нарисованными кодом (`obj-*`).

| Лист | Что | Ключи |
|---|---|---|
| S00 | дома, деревья, кусты, клумба, фонарь (мельница НЕ нужна, не нарезана) | spr-house-*, spr-tree-*, spr-bush-*, spr-flowerbed, spr-lantern-post |
| S01 | картины, часы, доски, вывески открыто/закрыто, коврик, ценник | spr-wall-*, spr-chalkboard-*, spr-sign-open/closed, spr-doormat-dark, spr-price-tag |
| S02 | склад | spr-box-*, spr-pallet, spr-delivery-box, spr-storage-shelf-*, spr-crate-stack-* |
| S03 | растения и лампы | spr-plant-a..f, spr-lamp-hang-a/b |
| S04 | тележки, корзины, столы, табуреты, стул, коврики | spr-cart-*, spr-basket-*, spr-table-*, spr-stool*, spr-chair, spr-rug-* |
| S05 | прилавки (касса и терминал уже нарисованы на них) | spr-counter-a..e |
| S06 | холодильники, морозильный ларь, овощные прилавки | spr-fridge-*, spr-freezer-chest, spr-produce-stand-* |
| S07 | полки (8 штук + `spr-shelf-island-c`, добавлена отдельно из одиночной картинки, 69x96, на карте пока не стоит) | spr-shelf-*, spr-rack-bottles |
| S08 | меню: логотип, Рен машет, ящик яблок, сцена (вырезано вручную) | spr-menu-* |
| S09 | углы стены, вывеска магазина, коврик «Добро пожаловать» | spr-wall-corner-l/r, spr-sign-shop, spr-doormat-welcome |
| S10 | эффекты, полоски кадров (`tools/build_fx.py`), анимации в `FX` (`interiorArt.js`) | spr-fx-* |
| S11–S14 | иконки, портреты Рена, панели, кнопки, HUD, эмоции | spr-ui-* |

Готовые наборы из архива: покупатели 05–08, сотрудники, житель 01, кот (spr-char-*, 36x52 / 32x32; виды front/right/back, left = зеркало), тайлы дороги и булыжника (spr-env-*).
Ходьба Рена (4 направления, кадры 95x63) лежит в `art-source/ren-walk/`. В игру не подключена: размер не совпадает с `src/assets/ren.png`.

## Подключено в игру
- Магазин (`src/data/shopMap.js`): полки, холодильники, овощные прилавки, острова, прилавок, ящики, растения, коврик, часы, картина. Спрайты `spr-*` центруются по месту объекта (`World.buildObjects`).
- HUD (`UIScene.js`): сердца, панели денег и времени из `spr-ui-*`; при росте денег играет `spr-fx-coin-pop`.
- Главное меню (`MenuScene.js`): сцена, логотип, Рен, кнопки Играть / Настройки / Авторы / Выход (кнопки `spr-ui-btn-*`, текст кодом). Работает только «Играть» (или Enter).
- Эффекты зарегистрированы как анимации (`createFxAnims`): `scene.add.sprite(x,y,'spr-fx-pickup').play('spr-fx-pickup')`. В геймплее пока не используются.

## Дальше
Нет покупателей 01–04 (лист C1). Улица и склад: дома, деревья, фонарь есть как спрайты, в окна не вставлены. Подключить иконки/портреты/эмоции, эффекты в геймплей. Меню-картинка содержит мельницу (она нарисована на фоне, вырезать нельзя).
Ходьба Рена (`art-source/ren-walk/`, кадры 95x63) не подключена: размер не совпадает с `src/assets/ren.png`.

## Ходьба NPC (`tools/make_walk.py`)
Из стоек front/right/back собираются листы `src/assets/art/chars/char-<имя>.png` (36x52) и `-x2.png` (72x104): покупатели 05–08, сотрудники (cashier, seller, stock), жители 01–03. Анимации `walk-<ключ>-<down|left|right|up>` создаются при старте. Левый вид = зеркало правого. Шаг простой (ноги и подъём на 1 px). Кот отдельно, 32x32, ходьба не собрана.
Файл «ходьба Рена» из архива — одна стойка спереди (кадры пустые), его игнорируем: у Рена своя ходьба в `src/assets/ren.png`.
Размер: x2 даёт тот же рисунок крупнее. Настоящая детализация возможна только перегенерацией листов крупнее.

## Анимации из готовых спрайтов (`tools/build_anims.py`)
Полоски кадров `spr-anim-*` (регистрируются в `FX`, играть как эффекты: `scene.add.sprite(x,y,key).play(key)`):
coin-spin (6), heart-beat (4), star-twinkle (4), cat-blink (6, один раз: вызывать по таймеру), cat-sleep (4), cat-walk-front/right/back (4; влево = flipX у right), sign-to-closed / sign-to-open (5, переворот таблички).
Это имитация сжатием и сдвигом, не рисованные кадры. Двери, ящик кассы и настоящая ходьба кота требуют листов A1/A2 от ИИ.

## Кот (лист A1, нарисованные кадры)
`art-source/sheets/A1_cat.png` -> `python3 tools/build_cat.py`: `spr-anim-cat-blink` (4, один раз), `-sleep` (4), `-walk-right/front/back` (по 4, влево = flipX у right). Статичные `spr-char-cat-*` заменены первым кадром ряда, чтобы кот не менял вид. Блок про кота в `build_anims.py` убран.

## Рен с коробкой (лист C4)
`art-source/sheets/C4_ren_carry.png` -> `python3 tools/build_ren_carry.py` даёт `spr-char-ren-carry-{front,right,back}` (36x52), затем `tools/make_walk.py` собирает лист ходьбы `src/assets/art/chars/char-ren-carry.png` (+ `-x2`), анимации `walk-char-ren-carry-<down|left|right|up>`. В игре не используется: у Рена пока свой спрайт `ren.png`, переключение на этот лист при переноске коробок нужно писать в коде.

## Покупатели 01-04 (лист C1)
`art-source/sheets/C1_customers_a.png` -> `python3 tools/build_customers_a.py` (стойки `spr-char-customer-01..04-{front,right,back}`, 36x52), затем `python3 tools/make_walk.py` (листы ходьбы `char-customer-01..04`, `-x2`). Теперь есть все 8 покупателей.

## Дверь и ящик кассы (лист A2)
`art-source/sheets/A2_door_register.png` -> `python3 tools/build_a2.py`: `spr-anim-door-open` (5 кадров 36x56, закрыта -> открыта; для закрытия `anims.playReverse` или `frames` в обратном порядке) и `spr-anim-register-drawer` (4 кадра 32x40, закрыт -> выдвинут). Дверь с козырьком вертикальная (36x56), текущие `obj-door-front-*` 64x40: напрямую не заменяют, подходит как отдельный объект (склад, вход).

## Небо, холмы, облака, забор, окна (лист S_V2)
`python3 tools/build_env.py` режет `art-source/sheets/S_V2.png`: `spr-env-sky-day/dusk/night` (192x96), `spr-env-hills-a/b` (192x48; в hills-b нарисована мельница, её не используем), `spr-env-cloud-a/b` (64x32), `spr-env-fence-h` (32x32, бесшовный по горизонтали), `spr-env-fence-post` (16x32). Тайлы дороги и булыжника уже были.
Окна: `obj-window-day/evening/night` (interior/) теперь с видом на небо и холмы (деревни) из этих картинок; рамка и импосты прежние. Остальные варианты окон (arch, rect, curtain, flowers) остались со старым видом. `obj-window-night` в игре пока никем не выбирается.
Дома и деревья (`spr-house-*`, `spr-tree-*`) в окна не вставлены: стекло 4 небольших квадрата, дома там не читаются.
