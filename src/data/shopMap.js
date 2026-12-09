// Карта магазина как ДАННЫЕ. Координаты в тайлах (col, row), тайл = 32 px.
// Первая карта: 20 x 14 тайлов. Чтобы поменять магазин, правят этот файл, а не код.
// Эти данные читают: systems/World.js (строит комнату), art/roomBackground.js (рисует стены и пол),
// scripts/check-map.mjs (проверяет карту без запуска игры).
import { TILE } from '../config/constants.js';

const px = (tiles) => tiles * TILE;

// ───────────── Помещения ─────────────
// Зал: колонки 1..18, ряды 3..12 (ряды 0..2 — задняя стена, ряд 13 — нижняя стена).
export const HALL = { col: 1, row: 3, cols: 18, rows: 10 };
// Склад: маленькая комната в правом верхнем углу, вход через проём снизу.
export const STORAGE = { col: 16, row: 3, cols: 3, rows: 3, doorCol: 17, doorRow: 6 };
// Дверь на улицу в нижней стене
export const FRONT_DOOR = { col: 9, row: 13, cols: 2 };

export const SPAWN = { col: 9.5, row: 12.5, facing: 'up' }; // ноги Рена, сразу за входом

// ───────────── Стены (твёрдые прямоугольники, в тайлах) ─────────────
export const WALLS = [
  { col: 0, row: 0, w: 20, h: 3 },    // задняя стена
  { col: 0, row: 3, w: 1, h: 11 },    // левая стена
  { col: 19, row: 3, w: 1, h: 11 },   // правая стена
  { col: 1, row: 13, w: 8, h: 1 },    // нижняя стена слева от двери
  { col: 11, row: 13, w: 8, h: 1 },   // нижняя стена справа от двери
  { col: 15, row: 3, w: 1, h: 3 },    // перегородка склада (вертикальная)
  { col: 15, row: 6, w: 2, h: 1 },    // перегородка склада (горизонтальная, слева от проёма)
  { col: 18, row: 6, w: 1, h: 1 },    // перегородка склада (справа от проёма)
];

// ───────────── Объекты ─────────────
// col,row,w,h — место, которое объект занимает на полу (в тайлах). Картинка стоит на нижнем крае этого места
// и может быть выше него. dx — сдвиг картинки по X в пикселях. solid=false — проходимый (ковёр).
// zone — где Рен может нажать E (в тайлах). depth не указан → сортировка по нижнему краю.
export const OBJECTS = [
  // Задняя стена, слева направо
  { id: 'shelf-1', key: 'obj-jar-shelf-a', col: 1, row: 3, w: 2, h: 1, solid: true },
  { id: 'shelf-2', key: 'obj-jar-shelf-b', col: 5, row: 3, w: 2, h: 1, solid: true },
  { id: 'fridge-1', key: 'obj-fridge-a', col: 11, row: 3, w: 1, h: 1, solid: true },
  { id: 'fridge-2', key: 'obj-fridge-b', col: 12, row: 3, w: 1, h: 1, solid: true },
  { id: 'bakery', key: 'obj-bakery', col: 13, row: 3, w: 2, h: 1, solid: true },

  // Левая сторона: овощи
  { id: 'veg-1', key: 'obj-produce-a', col: 1, row: 5, w: 2, h: 1, solid: true },
  { id: 'veg-2', key: 'obj-produce-b', col: 1, row: 7, w: 2, h: 1, solid: true },
  { id: 'veg-3', key: 'obj-produce-c', col: 1, row: 9, w: 2, h: 1, solid: true },

  // Центр: два стеллажа-острова
  { id: 'island-1', key: 'obj-island-a', col: 5, row: 6, w: 4, h: 1, solid: true },
  { id: 'island-2', key: 'obj-island-b', col: 5, row: 9, w: 4, h: 1, solid: true },

  // Правая сторона: бакалея
  { id: 'goods-1', key: 'obj-goods-a', col: 17, row: 8, w: 2, h: 1, solid: true },
  { id: 'goods-2', key: 'obj-goods-b', col: 17, row: 10, w: 2, h: 1, solid: true },

  // Прилавок у выхода и вещи на нём (вещи — только картинки, без места на полу)
  { id: 'counter', key: 'obj-counter', col: 12, row: 11, w: 3, h: 1, solid: true },
  { id: 'register', key: 'obj-register', col: 13, row: 11, w: 1, h: 1, solid: false, dx: 6, lift: 28, depth: 'counter-top' },
  { id: 'basket', key: 'obj-basket', col: 12, row: 11, w: 1, h: 1, solid: false, dx: 8, lift: 28, depth: 'counter-top' },
  { id: 'bag', key: 'obj-bag', col: 14, row: 11, w: 1, h: 1, solid: false, dx: 10, lift: 28, depth: 'counter-top' },

  // Склад
  { id: 'crates-1', key: 'obj-crates-a', col: 16, row: 3, w: 1, h: 1, solid: true },
  { id: 'crates-2', key: 'obj-crates-b', col: 18, row: 3, w: 1, h: 1, solid: true },
  { id: 'crates-3', key: 'obj-crates-a', col: 18, row: 4, w: 1, h: 1, solid: true },

  // Растения и коврик у входа
  { id: 'plant-1', key: 'obj-plant-a', col: 1, row: 12, w: 1, h: 1, solid: true, dx: 4 },
  { id: 'plant-2', key: 'obj-plant-b', col: 15, row: 12, w: 1, h: 1, solid: true, dx: 4 },
  { id: 'doormat', key: 'obj-doormat', col: 9, row: 12, w: 2, h: 1, solid: false, depth: 'floor' },
];

// Настенные украшения (рисуются на стене, не мешают ходить): x/y — левый верх картинки в тайлах
export const WALL_DECOR = [
  { id: 'window-1', key: 'obj-window', col: 3, row: 0.5 },
  { id: 'window-2', key: 'obj-window', col: 8, row: 0.5 },
  { id: 'board', key: 'obj-board', col: 9.5, row: 0.75, skip: true },
];

// ───────────── Зоны действий (E / Space): ноги Рена, числа в тайлах могут быть дробными ─────────────
export const INTERACTIONS = [
  { id: 'register', label: 'Касса', col: 12, row: 10, w: 3, h: 1, message: 'Касса: покупателей пока нет' },
  // Только впритык к двери: узкая полоса (8 px) у самой нижней стены
  { id: 'door', label: 'Выход', col: 9, row: 12.75, w: 2, h: 0.25, message: 'Дверь на улицу' },
  { id: 'storage', label: 'Склад', col: 16, row: 7, w: 3, h: 1, message: 'Склад: пока пусто' },
];

// ───────────── Служебные функции (без Phaser, их можно запускать в Node) ─────────────
export const toPx = px;

/** Твёрдые прямоугольники в пикселях: стены + твёрдые объекты. */
export function buildColliders() {
  const rects = WALLS.map((w) => ({ id: 'wall', x: px(w.col), y: px(w.row), w: px(w.w), h: px(w.h) }));
  for (const o of OBJECTS) {
    if (o.solid) rects.push({ id: o.id, x: px(o.col), y: px(o.row), w: px(o.w), h: px(o.h) });
  }
  return rects;
}

/** Зоны действий в пикселях. */
export function buildInteractions() {
  return INTERACTIONS.map((i) => ({ ...i, x: px(i.col), y: px(i.row), w: px(i.w), h: px(i.h) }));
}

export function spawnPoint() {
  return { x: px(SPAWN.col), y: px(SPAWN.row), facing: SPAWN.facing };
}
