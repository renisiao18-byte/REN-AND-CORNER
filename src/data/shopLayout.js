// Раскладка магазина. x — левый край контента, y — линия основания (низ предмета), в пикселях.
// depth не указан → сортировка по y. Предметы на прилавке получают depth явно.
import { DEPTH } from '../config/constants.js';

const COUNTER_Y = 144;
const ON_COUNTER = COUNTER_Y + 0.5;

const produce = ['lemon', 'orange', 'tomato', 'apple', 'cabbage', 'grapes', 'pepper', 'pear'];
const goods = ['cans', 'boxes', 'bread', 'cans', 'boxes', 'bread'];

export const PROPS = [
  // Настенные
  { key: 'obj-window', x: 288, y: 46, depth: DEPTH.WALL_DECOR },
  { key: 'obj-board', x: 24, y: 44, depth: DEPTH.WALL_DECOR },
  { key: 'obj-shelf-a', x: 64, y: 48 },
  { key: 'obj-shelf-b', x: 128, y: 48 },
  { key: 'obj-shelf-c', x: 192, y: 48 },
  { key: 'obj-fridge', x: 352, y: 48 },
  { key: 'obj-bakery', x: 400, y: 48 },

  // Овощи слева, бакалея справа
  ...produce.map((kind, i) => ({ key: `obj-produce-${kind}`, x: 16, y: 96 + i * 16 })),
  ...goods.map((kind, i) => ({ key: `obj-goods-${kind}`, x: 432, y: 96 + i * 16 })),

  // Прилавок и всё на нём
  { key: 'obj-counter', x: 160, y: COUNTER_Y },
  { key: 'obj-register', x: 216, y: 124, depth: ON_COUNTER },
  { key: 'obj-basket', x: 174, y: 125, depth: ON_COUNTER },
  { key: 'obj-bag', x: 262, y: 125, depth: ON_COUNTER },

  // Стол с выпечкой
  { key: 'obj-table', x: 368, y: 232 },

  // Растения
  { key: 'obj-plant-bushy', x: 20, y: 66 },
  { key: 'obj-plant-tall', x: 448, y: 66 },
  { key: 'obj-plant-tall', x: 136, y: 160 },
  { key: 'obj-plant-tall', x: 296, y: 160 },
  { key: 'obj-plant-bushy', x: 184, y: 252 },
  { key: 'obj-plant-bushy', x: 280, y: 252 },

  // Ковёр у входа (плоский, под всеми)
  { key: 'obj-rug', x: 208, y: 256, depth: DEPTH.FLOOR_DECOR },
];

// Невидимые твёрдые прямоугольники: x, y, w, h
export const COLLIDERS = [
  { x: 0, y: 0, w: 480, h: 44 },       // задняя стена и полки
  { x: 0, y: 0, w: 16, h: 272 },       // левая стена
  { x: 464, y: 0, w: 16, h: 272 },     // правая стена
  { x: 0, y: 256, w: 208, h: 16 },     // низ слева от двери
  { x: 272, y: 256, w: 208, h: 16 },   // низ справа от двери
  { x: 208, y: 268, w: 64, h: 4 },     // край проёма
  { x: 16, y: 80, w: 32, h: 128 },     // овощные стеллажи
  { x: 432, y: 80, w: 32, h: 96 },     // бакалея
  { x: 160, y: 116, w: 128, h: 28 },   // прилавок
  { x: 368, y: 216, w: 64, h: 16 },    // стол
  { x: 138, y: 154, w: 12, h: 6 },     // растения
  { x: 298, y: 154, w: 12, h: 6 },
  { x: 186, y: 246, w: 12, h: 6 },
  { x: 282, y: 246, w: 12, h: 6 },
];

// Зоны действия (по ногам Рена). Нажать E или Space.
export const INTERACTABLES = [
  { id: 'register', label: 'Касса', x: 200, y: 86, w: 48, h: 30, message: 'Касса: покупателей пока нет' },
  { id: 'door', label: 'Дверь', x: 208, y: 252, w: 64, h: 16, message: 'Дверь на улицу' },
];
