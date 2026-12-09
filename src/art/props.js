// Мебель и предметы магазина, нарисованные кодом в масштабе 32 px на тайл.
// Временные «рисованные кодом» картинки: позже любой ключ можно заменить PNG (например, от нейросети),
// ничего больше менять не нужно, потому что карта хранит только ключи (см. data/shopMap.js).
import { PAL } from '../config/palette.js';
import { makeRng, rectPainter } from './canvasUtil.js';

const GLASS = 'rgba(190,225,235,0.28)';
const GLINT = 'rgba(255,255,255,0.45)';

/* ─────────── Общие мелочи ─────────── */
function fruit(r, x, y, c, hi) {
  r(x + 1, y, 3, 1, c);
  r(x, y + 1, 5, 3, c);
  r(x + 1, y + 4, 3, 1, c);
  r(x + 1, y + 1, 1, 1, hi);
  r(x + 1, y + 4, 3, 1, 'rgba(0,0,0,0.22)');
}

function jar(r, x, base, w, h, c) {
  r(x, base - h, w, h, c);
  r(x, base - h, w, 2, '#cdbfa6');                 // крышка
  r(x + 1, base - h + 3, 1, h - 4, 'rgba(255,255,255,0.4)');
  r(x, base - 1, w, 1, 'rgba(0,0,0,0.28)');
  r(x + 1, base - h + 5, w - 2, 3, '#f1ead8');     // этикетка
}

function box(r, x, base, w, h, c) {
  r(x, base - h, w, h, c);
  r(x, base - h, w, 1, 'rgba(255,255,255,0.35)');
  r(x, base - 1, w, 1, 'rgba(0,0,0,0.28)');
  r(x + 2, base - h + 3, w - 4, 4, '#f1ead8');
}

function priceTag(r, x, y) {
  r(x, y, 6, 4, '#f6e3b4');
  r(x, y, 6, 1, PAL.gold);
  r(x + 1, y + 2, 4, 1, PAL.text);
}

function plank(r, x, y, w, h = 4) {
  r(x, y, w, h, PAL.woodLight);
  r(x, y, w, 1, PAL.woodHi);
  r(x, y + h - 1, w, 1, PAL.woodDark);
}

const JAR_COLORS = ['#d9a441', '#c2492e', '#6e8f3a', '#e8dcc0', '#8a4a8f', '#e07a3a', '#b3322a', '#3b8c7a'];
const BOX_COLORS = ['#e07a3a', '#8a4a8f', '#3b8c7a', '#d9a441', '#c2492e', '#3b5b8c'];

function jarRow(r, rnd, x0, x1, base) {
  let x = x0;
  while (x < x1 - 7) {
    const w = rnd() < 0.5 ? 8 : 7;
    const h = 9 + Math.floor(rnd() * 5);
    if (rnd() < 0.3) box(r, x, base, w, h, BOX_COLORS[Math.floor(rnd() * BOX_COLORS.length)]);
    else jar(r, x, base, w, h, JAR_COLORS[Math.floor(rnd() * JAR_COLORS.length)]);
    x += w + 1 + (rnd() < 0.25 ? 2 : 0);
  }
}

/* ─────────── Стеновые стеллажи (64x64) ─────────── */
export function drawJarShelf(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 64, 64, PAL.woodBack);
  r(0, 0, 64, 4, PAL.woodMid);
  r(0, 0, 64, 1, PAL.woodHi);
  r(0, 0, 4, 64, PAL.woodMid);
  r(60, 0, 4, 64, PAL.woodMid);
  r(0, 0, 1, 64, PAL.woodLight);
  for (const by of [18, 34]) plank(r, 0, by, 64, 4);
  jarRow(r, rnd, 5, 59, 18);
  jarRow(r, rnd, 5, 59, 34);
  jarRow(r, rnd, 5, 59, 50);
  plank(r, 0, 50, 64, 4);
  // нижний шкафчик
  r(0, 54, 64, 10, PAL.woodMid);
  r(0, 54, 64, 1, PAL.woodLight);
  r(31, 55, 2, 8, PAL.woodDark);
  r(0, 63, 64, 1, PAL.woodDark);
  r(26, 58, 3, 2, PAL.goldDark);
  r(35, 58, 3, 2, PAL.goldDark);
  priceTag(r, 8, 51);
  priceTag(r, 40, 51);
}

/* ─────────── Холодильник (32x64) ─────────── */
export function drawFridge(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 32, 64, '#cdd8d8');
  r(0, 0, 32, 4, '#e6eeee');                 // верх
  r(0, 4, 32, 1, '#9fb0b0');
  r(2, 6, 28, 50, '#2e4348');                // внутри
  r(2, 6, 28, 50, '#35504f');
  for (const sy of [20, 33, 46]) r(2, sy, 28, 2, '#9fb0b0');
  const drinks = ['#c2492e', '#d9a441', '#6e8f3a', '#e8dcc0', '#3b8c7a', '#8a4a8f'];
  for (const base of [20, 33, 46, 56]) {
    for (let x = 4; x < 28; x += 5) {
      const c = drinks[Math.floor(rnd() * drinks.length)];
      const h = 8 + Math.floor(rnd() * 3);
      r(x, base - h, 4, h, c);
      r(x, base - h, 4, 2, '#e6eeee');
      r(x + 1, base - h + 3, 1, h - 4, 'rgba(255,255,255,0.35)');
    }
  }
  r(2, 6, 28, 50, GLASS);                     // стекло
  r(4, 7, 3, 44, GLINT);
  r(0, 56, 32, 8, '#9fb0b0');                 // цоколь
  r(0, 56, 32, 1, '#e6eeee');
  for (let x = 4; x < 28; x += 3) r(x, 59, 1, 4, '#6e8282');
  r(14, 0, 4, 5, '#6e8282');
  r(0, 0, 1, 64, '#e6eeee');
  r(31, 0, 1, 64, '#8a9a9a');
}

/* ─────────── Пекарский шкаф (64x64) ─────────── */
export function drawBakery(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 64, 64, PAL.woodMid);
  r(0, 0, 64, 4, PAL.woodLight);
  r(0, 0, 64, 1, PAL.woodHi);
  r(3, 6, 58, 44, '#4a3022');
  for (const sy of [20, 35]) r(3, sy, 58, 3, PAL.woodDark);
  const bread = ['#d89a4a', '#c07a30', '#e8b866'];
  for (const [base, n] of [[20, 5], [35, 5], [49, 5]]) {
    for (let i = 0; i < n; i++) {
      const x = 6 + i * 11;
      const c = bread[(i + base) % 3];
      r(x + 1, base - 9, 9, 9, c);
      r(x, base - 7, 11, 6, c);
      r(x + 2, base - 9, 4, 1, '#f0c27a');
      r(x + 3, base - 6, 1, 3, '#a8601c');
      r(x + 6, base - 6, 1, 3, '#a8601c');
      r(x, base - 1, 11, 1, 'rgba(0,0,0,0.25)');
    }
  }
  r(3, 6, 58, 44, GLASS);
  r(6, 7, 3, 40, GLINT);
  r(0, 50, 64, 14, PAL.woodMid);
  r(0, 50, 64, 1, PAL.woodLight);
  r(31, 52, 2, 11, PAL.woodDark);
  r(24, 56, 3, 2, PAL.goldDark);
  r(37, 56, 3, 2, PAL.goldDark);
  r(0, 63, 64, 1, PAL.woodDark);
  r(0, 0, 2, 64, PAL.woodLight);
}

/* ─────────── Окно с видом на деревню (64x56) ─────────── */
export function drawWindow(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 64, 56, PAL.woodDark);
  const x0 = 4, y0 = 4, w = 56, h = 48;
  // небо полосами
  const sky = ['#9fd3ea', '#b2dcef', '#c5e5f2', '#d8eef5'];
  sky.forEach((c, i) => r(x0, y0 + i * 8, w, 8, c));
  // облако
  r(x0 + 8, y0 + 6, 14, 4, '#f4fafc');
  r(x0 + 12, y0 + 4, 8, 3, '#f4fafc');
  // холм, домик, деревья
  r(x0, y0 + 30, w, 18, '#7fb25a');
  r(x0, y0 + 30, w, 2, '#9ccb70');
  r(x0 + 20, y0 + 20, 16, 12, '#e8d9b8');
  r(x0 + 18, y0 + 16, 20, 5, '#b8523a');
  r(x0 + 21, y0 + 16, 14, 2, '#cf6a50');
  r(x0 + 26, y0 + 25, 4, 7, '#7a4a2c');
  r(x0 + 4, y0 + 20, 3, 12, '#6a4a2c');
  r(x0 + 1, y0 + 12, 9, 10, '#4f8f3a');
  r(x0 + 3, y0 + 10, 5, 3, '#5fa046');
  r(x0 + 44, y0 + 22, 3, 10, '#6a4a2c');
  r(x0 + 41, y0 + 15, 9, 9, '#4f8f3a');
  r(x0, y0 + 38, w, 10, '#c7b58a');            // дорога
  // переплёт
  r(x0 + w / 2 - 1, y0, 2, h, PAL.woodDark);
  r(x0, y0 + h / 2 - 1, w, 2, PAL.woodDark);
  r(x0, y0, w, 1, 'rgba(0,0,0,0.3)');
  r(x0 + 3, y0 + 3, 6, 2, GLINT);
  r(x0 + 31, y0 + 3, 6, 2, GLINT);
  // подоконник
  r(0, 52, 64, 4, PAL.woodMid);
  r(0, 52, 64, 1, PAL.woodHi);
}

/* ─────────── Ящики с овощами и фруктами (64x32) ─────────── */
const PRODUCE_SETS = {
  a: [['#d6382c', '#ff8f84'], ['#f2d13c', '#fff08a']],
  b: [['#79b04e', '#c8ea9a'], ['#ee8a2b', '#ffc27a']],
  c: [['#7e4a9a', '#c79ae0'], ['#c93a3a', '#8fc85a']],
};

export function drawProduceStand(ctx, kind, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 64, 32, PAL.woodBack);
  r(0, 0, 64, 3, PAL.woodMid);
  r(0, 0, 64, 1, PAL.woodLight);
  const sets = PRODUCE_SETS[kind];
  for (let row = 0; row < 3; row++) {
    for (let x = 3 + (row % 2) * 3; x < 58; x += 6) {
      const [c, hi] = sets[(x < 32 ? 0 : 1)];
      fruit(r, x, 4 + row * 5, rnd() < 0.15 ? '#8fc85a' : c, hi);
    }
  }
  // лицевая стенка ящиков
  r(0, 22, 64, 10, PAL.woodMid);
  r(0, 22, 64, 1, PAL.woodLight);
  r(31, 23, 2, 8, PAL.woodDark);
  r(0, 26, 64, 1, PAL.woodDark);
  r(0, 31, 64, 1, PAL.woodDark);
  priceTag(r, 12, 27);
  priceTag(r, 44, 27);
  r(0, 0, 2, 32, PAL.woodLight);
  r(62, 0, 2, 32, PAL.woodMid);
}

/* ─────────── Центральные стеллажи-острова (128x48) ─────────── */
export function drawIsland(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 128, 48, PAL.woodBack);
  r(0, 0, 128, 5, PAL.woodLight);               // верхняя крышка
  r(0, 0, 128, 1, PAL.woodHi);
  r(0, 4, 128, 1, PAL.woodDark);
  r(0, 5, 4, 43, PAL.woodMid);
  r(124, 5, 4, 43, PAL.woodMid);
  r(62, 5, 4, 43, PAL.woodMid);                 // средняя стойка
  plank(r, 0, 21, 128, 4);
  jarRow(r, rnd, 5, 62, 21);
  jarRow(r, rnd, 67, 123, 21);
  jarRow(r, rnd, 5, 62, 38);
  jarRow(r, rnd, 67, 123, 38);
  plank(r, 0, 38, 128, 4);
  r(0, 42, 128, 6, PAL.woodMid);
  r(0, 42, 128, 1, PAL.woodLight);
  r(0, 47, 128, 1, PAL.woodDark);
  for (const x of [20, 84]) priceTag(r, x, 39);
  r(0, 0, 1, 48, PAL.woodHi);
}

/* ─────────── Ящики с бакалеей (64x32) ─────────── */
export function drawGoodsStand(ctx, kind, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 64, 32, PAL.woodBack);
  r(0, 0, 64, 3, PAL.woodMid);
  r(0, 0, 64, 1, PAL.woodLight);
  if (kind === 'a') {
    const cols = ['#c2492e', '#4f8f3a', '#d9a441', '#3b5b8c'];
    for (let row = 0; row < 2; row++) {
      for (let x = 4; x < 58; x += 8) {
        const c = cols[Math.floor(rnd() * cols.length)];
        const y = 4 + row * 9;
        r(x, y, 6, 8, c);
        r(x, y + 3, 6, 3, '#f1ead8');
        r(x, y, 6, 1, '#cfd6d4');
      }
    }
  } else {
    for (let x = 4; x < 58; x += 9) {
      const c = BOX_COLORS[Math.floor(rnd() * BOX_COLORS.length)];
      r(x, 4, 7, 16, c);
      r(x + 1, 8, 5, 5, '#f1ead8');
      r(x, 4, 1, 16, 'rgba(255,255,255,0.25)');
    }
  }
  r(0, 22, 64, 10, PAL.woodMid);
  r(0, 22, 64, 1, PAL.woodLight);
  r(31, 23, 2, 8, PAL.woodDark);
  r(0, 31, 64, 1, PAL.woodDark);
  priceTag(r, 14, 26);
  priceTag(r, 46, 26);
}

/* ─────────── Прилавок и вещи на нём ─────────── */
export function drawCounter(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 96, 40, PAL.woodMid);
  r(0, 0, 96, 14, '#e0b878');                     // столешница
  r(0, 0, 96, 2, '#f0d49c');
  r(0, 12, 96, 2, PAL.woodDark);
  for (let x = 6; x < 96; x += 24) r(x, 4, 14, 1, '#c99d5e');
  r(0, 14, 96, 26, PAL.woodMid);
  for (let x = 0; x < 96; x += 24) {
    r(x + 3, 18, 18, 18, PAL.wallBoard);
    r(x + 3, 18, 18, 1, PAL.woodLight);
    r(x + 3, 35, 18, 1, PAL.woodDark);
    r(x + 3, 18, 1, 18, PAL.woodDark);
    r(x + 20, 18, 1, 18, PAL.woodDark);
  }
  r(0, 39, 96, 1, PAL.woodDark);
}

export function drawRegister(ctx) {
  const r = rectPainter(ctx);
  r(0, 4, 20, 14, '#c9533a');
  r(0, 4, 20, 2, '#e07a5a');
  r(2, 0, 16, 8, '#2e4348');                       // экран
  r(3, 1, 14, 5, '#7fd0b0');
  r(4, 2, 5, 1, '#e8fff4');
  for (let x = 3; x < 17; x += 4) for (let y = 10; y < 15; y += 3) r(x, y, 3, 2, '#f1ead8');
  r(0, 17, 20, 1, 'rgba(0,0,0,0.3)');
}

export function drawBasket(ctx) {
  const r = rectPainter(ctx);
  r(0, 4, 16, 8, '#c98f52');
  r(0, 4, 16, 2, '#dba76a');
  for (let x = 1; x < 16; x += 3) r(x, 6, 1, 6, '#8a5b36');
  r(2, 0, 3, 5, '#c93a3a');
  r(6, 1, 3, 4, '#f2d13c');
  r(10, 0, 3, 5, '#79b04e');
  r(0, 11, 16, 1, 'rgba(0,0,0,0.3)');
}

export function drawBag(ctx) {
  const r = rectPainter(ctx);
  r(1, 3, 10, 11, '#e8dcc0');
  r(0, 5, 12, 9, '#e8dcc0');
  r(2, 0, 3, 4, '#e8dcc0');
  r(7, 0, 3, 4, '#e8dcc0');
  r(3, 7, 6, 4, '#c2492e');
  r(0, 13, 12, 1, 'rgba(0,0,0,0.25)');
}

/* ─────────── Ящики склада (32x40) ─────────── */
export function drawCrates(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  const stack = (x, y, w, h, c) => {
    r(x, y, w, h, c);
    r(x, y, w, 2, 'rgba(255,255,255,0.3)');
    r(x, y + h - 2, w, 2, 'rgba(0,0,0,0.25)');
    r(x + 2, y + 6, w - 4, 3, 'rgba(0,0,0,0.18)');
    r(x + w / 2 - 1, y, 2, h, 'rgba(0,0,0,0.2)');
  };
  stack(1, 22, 30, 18, '#a8743c');
  stack(3, 8, 26, 14, rnd() < 0.5 ? '#b98350' : '#9a6a38');
  r(8, 3, 12, 6, '#d9c9a0');
  r(10, 4, 8, 1, '#8a7a50');
}

/* ─────────── Растения (24x44) ─────────── */
function leaf(ctx, x0, y0, x1, y1, c) {
  ctx.fillStyle = c;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const wd = Math.max(1, Math.round(3 * Math.sin(Math.PI * t) + 1));
    ctx.fillRect(x - Math.floor(wd / 2), y, wd, 2);
  }
}

export function drawPlant(ctx, variant) {
  const r = rectPainter(ctx);
  const tall = variant === 'a';
  const leaves = tall
    ? [[12, 26, 12, 2], [12, 26, 4, 8], [12, 26, 20, 8], [12, 26, 6, 16], [12, 26, 18, 16], [12, 26, 9, 5], [12, 26, 15, 5]]
    : [[12, 26, 2, 14], [12, 26, 22, 14], [12, 26, 6, 8], [12, 26, 18, 8], [12, 26, 12, 6]];
  leaves.forEach(([x0, y0, x1, y1], i) => leaf(ctx, x0, y0, x1, y1, i % 2 ? PAL.leafHi : PAL.leaf));
  leaves.slice(0, 3).forEach(([x0, y0, x1, y1]) => leaf(ctx, x0, y0 + 1, x1, y1 + 2, PAL.leafMid));
  // горшок
  r(3, 28, 18, 4, PAL.terracottaHi);
  r(2, 28, 20, 2, PAL.terracotta);
  r(4, 32, 16, 12, PAL.terracotta);
  r(4, 32, 16, 1, PAL.terracottaDark);
  r(4, 43, 16, 1, PAL.terracottaDark);
  r(5, 33, 2, 9, PAL.terracottaHi);
}

/* ─────────── Ковёр (128x64, плоский) ─────────── */
export function drawRug(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 128, 64, '#8a3a34');
  r(3, 3, 122, 58, '#c4574a');
  r(6, 6, 116, 52, '#8a3a34');
  r(9, 9, 110, 46, '#f1e3be');
  for (let x = 12; x < 116; x += 12) {
    r(x, 14, 6, 6, '#c4574a');
    r(x, 44, 6, 6, '#c4574a');
  }
  r(12, 28, 104, 8, '#8a3a34');
  for (let x = 16; x < 112; x += 10) r(x, 30, 4, 4, '#f1e3be');
  for (let y = 0; y < 64; y += 4) { r(0, y, 1, 2, '#f1e3be'); r(127, y, 1, 2, '#f1e3be'); }
}
