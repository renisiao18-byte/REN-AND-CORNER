import { GAME_WIDTH as W, GAME_HEIGHT as H, ROOM, TEXTURES } from '../config/constants.js';
import { PAL } from '../config/palette.js';
import { createPixelTexture, rectPainter, makeRng, disc, line } from './canvasUtil.js';

/* ───────────── Фон: пол, стены, проём двери, свет из окна ───────────── */
function drawRoomBackground(ctx) {
  const r = rectPainter(ctx);
  const rnd = makeRng(7);
  const left = ROOM.WALL_SIDE;
  const right = W - ROOM.WALL_SIDE;
  const top = ROOM.WALL_TOP;
  const bottom = ROOM.FLOOR_BOTTOM;

  // Пол: горизонтальные доски по 8px
  const tones = [PAL.floorA, PAL.floorB, PAL.floorC];
  for (let y = top; y < bottom; y += 8) {
    let x = left - Math.floor(rnd() * 40);
    while (x < right) {
      const len = 32 + Math.floor(rnd() * 4) * 8;
      const x0 = Math.max(x, left);
      const x1 = Math.min(x + len, right);
      r(x0, y, x1 - x0, 8, tones[Math.floor(rnd() * tones.length)]);
      r(x0, y, x1 - x0, 1, PAL.floorHi);
      r(x0, y + 7, x1 - x0, 1, PAL.floorSeam);
      if (x + len < right && x + len - 1 >= left) r(x + len - 1, y, 1, 8, PAL.floorSeam);
      for (let g = 0; g < 2; g++) {
        const gx = x0 + 2 + Math.floor(rnd() * Math.max(1, x1 - x0 - 8));
        r(gx, y + 2 + Math.floor(rnd() * 4), 3 + Math.floor(rnd() * 4), 1, PAL.floorGrain);
      }
      x += len;
    }
  }

  // Задняя стена: балка сверху + вертикальные доски + плинтус
  r(0, 0, W, 14, PAL.woodDeep);
  r(0, 11, W, 1, PAL.wallBoard);
  r(0, 12, W, 2, PAL.wallBeam);
  for (let x = 0; x < W; x += 8) {
    r(x, 14, 8, top - 14, (x / 8) % 2 ? PAL.wallBoardAlt : PAL.wallBoard);
    r(x, 14, 1, top - 14, PAL.wallSeam);
  }
  r(0, 14, W, 1, PAL.woodDeep);
  r(0, top - 4, W, 4, PAL.woodMid);
  r(0, top - 4, W, 1, PAL.woodLight);

  // Боковые стены (верхняя грань тёмная, внутренняя кромка светлее)
  for (const [x0, inner] of [[0, left - 2], [right, right]]) {
    r(x0, 0, ROOM.WALL_SIDE, ROOM.FLOOR_BOTTOM + ROOM.WALL_SIDE, PAL.wallBeam);
    r(inner, 0, 2, ROOM.FLOOR_BOTTOM, PAL.wallBoard);
    r(x0, 0, ROOM.WALL_SIDE, top, PAL.woodDeep);
  }
  // Нижняя стена
  r(0, bottom, W, H - bottom, PAL.wallBeam);
  r(0, bottom, W, 1, PAL.wallBoard);
  r(0, H - 2, W, 2, PAL.woodDeep);

  // Дверной проём: каменный порог и светлая мостовая
  const dx = ROOM.DOOR_X;
  const dw = ROOM.DOOR_W;
  r(dx, bottom, dw, H - bottom, '#b9a98a');
  for (let i = 0; i < dw; i += 8) {
    r(dx + i, bottom + 4, 7, 1, '#9c8c6e');
    r(dx + i + 4, bottom + 10, 7, 1, '#9c8c6e');
  }
  r(dx - 3, bottom - 2, 3, H - bottom + 2, PAL.woodDeep);
  r(dx + dw, bottom - 2, 3, H - bottom + 2, PAL.woodDeep);
  r(dx, bottom - 1, dw, 1, '#8c7c60');

  // Тёплая полоса света у двери
  ctx.globalAlpha = 0.1;
  for (let y = bottom - 24; y < bottom; y += 2) {
    const k = (y - (bottom - 24)) / 24;
    r(dx - 6 - (1 - k) * 4, y, dw + 12 + (1 - k) * 8, 2, '#ffe9a8');
  }
  ctx.globalAlpha = 1;

  // Тени от стен на полу
  ctx.globalAlpha = 0.22;
  r(left, top, right - left, 3, '#000');
  r(left, top + 3, right - left, 2, '#000');
  r(left, top, 3, bottom - top, '#000');
  r(right - 3, top, 3, bottom - top, '#000');
  ctx.globalAlpha = 1;

  // Лучи света от окна (ступенчатые, чтобы остались «пиксельными»)
  ctx.globalAlpha = 0.07;
  for (let y = top; y < top + 120; y += 2) {
    const shift = Math.floor((y - top) * 0.55);
    r(294 + shift, y, 14, 2, '#fff3c0');
    r(316 + shift, y, 10, 2, '#fff3c0');
  }
  ctx.globalAlpha = 1;
}

/* ───────────── Каркас полки: возвращает Y досок, на которых стоят предметы ───────────── */
function shelfFrame(r, w, h, boards) {
  r(0, 0, w, h, PAL.woodBack);
  r(0, 0, w, 3, PAL.woodMid);
  r(0, 0, w, 1, PAL.woodLight);
  r(0, 0, 3, h, PAL.woodMid);
  r(w - 3, 0, 3, h, PAL.woodMid);
  r(0, 0, 1, h, PAL.woodLight);
  boards.forEach((by) => {
    r(0, by, w, 3, PAL.woodLight);
    r(0, by, w, 1, PAL.woodHi);
    r(0, by + 2, w, 1, PAL.woodDark);
  });
  const base = boards[boards.length - 1] + 3;
  r(0, base, w, h - base, PAL.woodMid);
  r(0, base, w, 1, PAL.woodLight);
  r(0, h - 1, w, 1, PAL.woodDark);
  for (let x = 16; x < w - 4; x += 16) r(x, base + 1, 1, h - base - 2, PAL.woodDark);
}

function fillJars(ctx, rnd, x0, x1, baseY) {
  const r = rectPainter(ctx);
  const colors = ['#d9a441', '#c2492e', '#6e8f3a', '#e8dcc0', '#8a4a8f', '#e07a3a', '#b3322a'];
  let x = x0;
  while (x < x1 - 4) {
    const w = rnd() < 0.4 ? 5 : 4;
    const h = 5 + Math.floor(rnd() * 3);
    const c = colors[Math.floor(rnd() * colors.length)];
    r(x, baseY - h, w, h, c);
    r(x, baseY - h, w, 1, PAL.woodDark);
    r(x + 1, baseY - h + 2, 1, h - 3, 'rgba(255,255,255,0.35)');
    r(x, baseY - 1, w, 1, 'rgba(0,0,0,0.25)');
    x += w + 1 + (rnd() < 0.25 ? 2 : 0);
  }
}

function drawJarShelf(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  shelfFrame(r, 64, 32, [12, 24]);
  fillJars(ctx, rnd, 4, 60, 12);
  fillJars(ctx, rnd, 4, 60, 24);
}

/* ───────────── Прилавок, касса, мелочь ───────────── */
function drawCounter(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 128, 14, PAL.woodLight);
  r(0, 0, 128, 1, PAL.woodHi);
  for (const x of [32, 64, 96]) r(x, 1, 1, 12, '#b07c46');
  r(0, 13, 128, 1, PAL.woodMid);
  r(0, 14, 128, 18, PAL.woodMid);
  r(0, 14, 128, 1, PAL.woodLight);
  for (let i = 0; i < 4; i++) {
    r(4 + i * 32, 17, 24, 10, '#6f4a2c');
    r(5 + i * 32, 18, 22, 8, '#7d5532');
    r(5 + i * 32, 18, 22, 1, '#96683c');
  }
  r(0, 29, 128, 3, PAL.woodDark);
  r(0, 14, 2, 18, '#a8723f');
  r(126, 14, 2, 18, PAL.woodDark);
}

function drawRegister(ctx) {
  const r = rectPainter(ctx);
  r(3, 0, 12, 6, '#2f3b3a');
  r(4, 1, 10, 3, '#7ae0a8');
  r(4, 1, 10, 1, '#b5f5d2');
  r(0, 6, 18, 8, '#cfd6d4');
  r(0, 6, 18, 1, '#ecf0ef');
  r(0, 12, 18, 2, '#9aa5a3');
  for (let i = 0; i < 5; i++) r(2 + i * 3, 8, 2, 2, '#7d8987');
  r(2, 11, 14, 1, '#7d8987');
}

function drawBasket(ctx) {
  const r = rectPainter(ctx);
  r(0, 4, 14, 6, '#c9a45c');
  for (let y = 5; y < 10; y += 2) r(0, y, 14, 1, '#a9823c');
  r(0, 4, 14, 1, '#e0c078');
  for (const [x, y, c] of [[1, 1, '#d6382c'], [5, 0, '#c93a3a'], [9, 1, '#d6382c'], [3, 2, '#e04a3a'], [7, 2, '#c93a3a']]) {
    r(x, y, 4, 3, c);
    r(x + 1, y, 1, 1, '#ff9a8a');
  }
}

function drawBag(ctx) {
  const r = rectPainter(ctx);
  r(0, 2, 9, 9, '#d8b98a');
  r(0, 2, 9, 1, '#ecd2a6');
  r(7, 2, 2, 9, '#bf9f70');
  r(1, 0, 3, 2, '#d8b98a');
  r(2, 6, 5, 3, '#c04a3a');
}

/* ───────────── Овощные и товарные стеллажи (32×16) ───────────── */
function crateBody(r) {
  r(0, 0, 32, 16, PAL.woodBack);
  r(0, 10, 32, 6, PAL.woodMid);
  r(0, 10, 32, 1, PAL.woodLight);
  r(0, 13, 32, 1, PAL.woodDark);
  r(0, 15, 32, 1, PAL.woodDark);
  r(0, 0, 2, 16, PAL.woodLight);
  r(30, 0, 2, 16, PAL.woodMid);
}

function produceDot(r, x, y, c, hi) {
  r(x + 1, y, 1, 3, c);
  r(x, y + 1, 3, 1, c);
  r(x + 1, y, 1, 1, hi);
}

const PRODUCE = {
  lemon: ['#f2d13c', '#fff08a'],
  orange: ['#ee8a2b', '#ffc27a'],
  tomato: ['#d6382c', '#ff8f84'],
  apple: ['#c93a3a', '#8fc85a'],
  cabbage: ['#79b04e', '#c8ea9a'],
  grapes: ['#7e4a9a', '#c79ae0'],
  pepper: ['#e6a82a', '#ffe08a'],
  pear: ['#b8c94a', '#eaf59a'],
};

function drawProduceStand(ctx, kind, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  const [c, hi] = PRODUCE[kind];
  crateBody(r);
  for (let row = 0; row < 3; row++) {
    for (let x = 3 + (row % 2) * 2; x < 28; x += 4) {
      const alt = kind === 'apple' && rnd() < 0.35;
      produceDot(r, x, row * 3 + (row ? 0 : 0), alt ? '#8fc85a' : c, hi);
    }
  }
}

function drawGoodsStand(ctx, kind, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  crateBody(r);
  if (kind === 'cans') {
    const cols = ['#c2492e', '#4f8f3a', '#d9a441', '#3b5b8c'];
    for (let x = 3; x < 28; x += 5) {
      const c = cols[Math.floor(rnd() * cols.length)];
      r(x, 3, 4, 7, c);
      r(x, 5, 4, 2, '#f1ead8');
      r(x, 3, 4, 1, '#cfd6d4');
    }
  } else if (kind === 'boxes') {
    const cols = ['#e07a3a', '#8a4a8f', '#3b8c7a', '#d9a441'];
    for (let x = 3; x < 27; x += 6) {
      const c = cols[Math.floor(rnd() * cols.length)];
      r(x, 1, 5, 9, c);
      r(x + 1, 3, 3, 3, '#f1ead8');
      r(x, 1, 1, 9, 'rgba(255,255,255,0.25)');
    }
  } else {
    for (let x = 3; x < 26; x += 8) {
      r(x, 4, 7, 5, '#d89a4a');
      r(x + 1, 3, 5, 1, '#d89a4a');
      r(x + 1, 4, 1, 2, '#f0c27a');
      r(x + 3, 5, 1, 3, '#b8742c');
      r(x + 5, 5, 1, 3, '#b8742c');
    }
  }
}

/* ───────────── Холодильник, пекарский шкаф, окно, доска ───────────── */
function drawFridge(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  r(0, 0, 32, 36, '#d8e0e3');
  r(0, 0, 32, 3, '#aab6bb');
  r(0, 0, 32, 1, '#eef3f5');
  for (const x of [2, 17]) {
    r(x, 5, 13, 26, '#3d566a');
    r(x, 5, 13, 3, '#5f8296');
    for (const sy of [14, 22]) r(x, sy, 13, 1, '#2b3f4f');
    for (const sy of [14, 22, 31]) {
      let bx = x + 1;
      while (bx < x + 11) {
        const cols = ['#d6382c', '#3b8c7a', '#e6a82a', '#f1ead8', '#4f8fd0'];
        const c = cols[Math.floor(rnd() * cols.length)];
        r(bx, sy - 6, 2, 6, c);
        r(bx, sy - 6, 2, 1, 'rgba(255,255,255,0.4)');
        bx += 3;
      }
    }
    r(x + 1, 6, 1, 8, 'rgba(255,255,255,0.18)');
  }
  r(14, 12, 1, 9, '#8a9aa2');
  r(17, 12, 1, 9, '#8a9aa2');
  r(0, 32, 32, 4, '#8a9aa2');
  for (let x = 2; x < 30; x += 3) r(x, 33, 2, 1, '#5d6b72');
}

function drawBakery(ctx) {
  const r = rectPainter(ctx);
  shelfFrame(r, 48, 32, [12, 24]);
  // Верх: багеты и булки
  for (let x = 5; x < 20; x += 4) {
    r(x, 3, 3, 9, '#d9a15a');
    r(x, 3, 1, 9, '#f0c27a');
    r(x + 1, 5, 1, 1, '#b8742c');
    r(x + 1, 8, 1, 1, '#b8742c');
  }
  for (let x = 24; x < 43; x += 7) {
    r(x, 7, 6, 5, '#d89a4a');
    r(x + 1, 6, 4, 1, '#d89a4a');
    r(x + 1, 7, 1, 2, '#f0c27a');
    r(x + 3, 8, 1, 3, '#b8742c');
  }
  // Низ: плетёные корзины
  for (let x = 5; x < 43; x += 13) {
    r(x, 17, 11, 7, '#c9a45c');
    r(x, 17, 11, 1, '#e0c078');
    r(x, 20, 11, 1, '#a9823c');
    for (let i = 1; i < 10; i += 3) r(x + i, 15, 3, 2, '#d89a4a');
  }
}

function drawWindow(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 48, 30, PAL.woodMid);
  r(0, 0, 48, 1, PAL.woodLight);
  const bands = ['#8fd0f5', '#a9defa', '#c4eafc', '#d8f1ff'];
  for (let i = 0; i < 4; i++) {
    r(3, 3 + i * 5, 19, 5, bands[i]);
    r(26, 3 + i * 5, 19, 5, bands[i]);
  }
  r(3, 3, 19, 1, '#eaf8ff');
  r(26, 3, 19, 1, '#eaf8ff');
  r(22, 3, 4, 22, PAL.woodMid);
  r(3, 13, 42, 2, PAL.woodMid);
  for (let i = 0; i < 4; i++) {
    r(6 + i, 6 + i * 2, 2, 1, 'rgba(255,255,255,0.7)');
    r(29 + i, 6 + i * 2, 2, 1, 'rgba(255,255,255,0.7)');
  }
  r(-1, 25, 50, 5, PAL.woodLight);
  r(-1, 25, 50, 1, PAL.woodHi);
  r(-1, 29, 50, 1, PAL.woodDark);
}

function drawBoard(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 30, 26, PAL.woodLight);
  r(0, 0, 30, 1, PAL.woodHi);
  r(2, 2, 26, 22, '#2f4a3a');
  r(2, 2, 26, 1, '#3d5e4a');
  const chalk = '#e8e4d0';
  r(5, 5, 14, 1, chalk);
  r(5, 9, 10, 1, chalk);
  r(5, 12, 12, 1, chalk);
  r(5, 15, 8, 1, chalk);
  r(21, 9, 4, 4, '#d6382c');
  r(22, 8, 1, 1, '#8fc85a');
  r(21, 17, 6, 1, '#f2d13c');
  r(6, 20, 16, 1, chalk);
}

/* ───────────── Растения, ковёр, стол ───────────── */
function pot(r, rim, body, hi) {
  r(3, 16, 10, 3, rim);
  r(3, 16, 10, 1, hi);
  r(4, 19, 8, 5, body);
  r(4, 23, 8, 1, 'rgba(0,0,0,0.25)');
  r(4, 15, 8, 1, '#3a2417');
}

function drawPlantBushy(ctx) {
  const r = rectPainter(ctx);
  pot(r, PAL.terracotta, PAL.terracottaDark, PAL.terracottaHi);
  disc(ctx, 8, 10, 5, PAL.leaf);
  disc(ctx, 4, 12, 3, PAL.leafMid);
  disc(ctx, 12, 12, 3, PAL.leafMid);
  disc(ctx, 8, 6, 3, '#5fa347');
  for (const [x, y] of [[6, 5], [10, 9], [3, 11], [8, 12]]) r(x, y, 1, 1, PAL.leafHi);
}

function drawPlantTall(ctx) {
  const r = rectPainter(ctx);
  pot(r, '#d9b36a', '#b8924a', '#f0d08a');
  const tips = [[2, 6], [4, 2], [8, 0], [12, 2], [14, 7], [3, 11], [13, 12]];
  tips.forEach(([x, y], i) => {
    line(ctx, 8, 15, x, y, i % 2 ? '#3f7f32' : '#4f8f3a', 2);
    line(ctx, 8, 15, x, y + 1, PAL.leafHi, 1);
  });
}

function drawRug(ctx) {
  const r = rectPainter(ctx);
  r(0, 0, 64, 32, '#3f3347');
  r(2, 2, 60, 28, '#5b4a66');
  r(4, 4, 56, 24, '#8b7897');
  r(5, 5, 54, 22, '#5b4a66');
  for (let x = 8; x < 56; x += 6) {
    r(x, 15, 3, 2, '#8b7897');
    r(x + 1, 13, 1, 1, '#8b7897');
    r(x + 1, 18, 1, 1, '#8b7897');
  }
  r(2, 2, 60, 1, '#6e5c7a');
}

function drawTable(ctx, seed) {
  const r = rectPainter(ctx);
  const rnd = makeRng(seed);
  // Товары сверху
  let x = 3;
  while (x < 56) {
    const t = Math.floor(rnd() * 3);
    if (t === 0) {
      r(x, 5, 8, 4, '#d89a4a');
      r(x + 1, 4, 6, 1, '#d89a4a');
      r(x + 2, 5, 1, 2, '#f0c27a');
      r(x + 4, 6, 1, 2, '#b8742c');
      x += 10;
    } else if (t === 1) {
      r(x, 3, 5, 6, '#c2492e');
      r(x, 3, 5, 1, PAL.woodDark);
      r(x + 1, 5, 1, 3, 'rgba(255,255,255,0.35)');
      x += 7;
    } else {
      r(x, 5, 9, 4, '#f6e3d8');
      r(x + 1, 3, 7, 2, '#f6a0b0');
      r(x + 4, 2, 1, 1, '#d6382c');
      x += 11;
    }
  }
  // Столешница в клетку
  for (let cx = 0; cx < 64; cx += 4) {
    for (let cy = 0; cy < 2; cy++) {
      r(cx, 9 + cy * 3.5 | 0, 4, cy ? 4 : 3, (cx / 4 + cy) % 2 ? '#f2e6d0' : '#c8483a');
    }
  }
  r(0, 16, 64, 6, PAL.woodMid);
  r(0, 16, 64, 1, PAL.woodLight);
  r(2, 22, 4, 2, PAL.woodDark);
  r(58, 22, 4, 2, PAL.woodDark);
}

/* ───────────── Эффекты ───────────── */
function createShadow(scene) {
  createPixelTexture(scene, TEXTURES.SHADOW, 12, 5, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (const [x, y, w] of [[3, 0, 6], [1, 1, 10], [0, 2, 12], [1, 3, 10], [3, 4, 6]]) ctx.fillRect(x, y, w, 1);
  }, { outline: null });
}

function createVignette(scene) {
  createPixelTexture(scene, TEXTURES.VIGNETTE, W, H, (ctx) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, 'rgba(20,8,0,0)');
    g.addColorStop(1, 'rgba(20,8,0,0.38)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }, { outline: null });
}

/** Генерирует все текстуры интерьера. Ключи: см. PROP_TEXTURES. */
export function createRoomTextures(scene) {
  createPixelTexture(scene, TEXTURES.ROOM_BG, W, H, drawRoomBackground, { outline: null });
  createShadow(scene);
  createVignette(scene);

  const make = (key, w, h, fn) => createPixelTexture(scene, key, w, h, fn);
  make('obj-shelf-a', 64, 32, (c) => drawJarShelf(c, 11));
  make('obj-shelf-b', 64, 32, (c) => drawJarShelf(c, 23));
  make('obj-shelf-c', 64, 32, (c) => drawJarShelf(c, 37));
  make('obj-fridge', 32, 36, (c) => drawFridge(c, 5));
  make('obj-bakery', 48, 32, drawBakery);
  make('obj-window', 48, 30, drawWindow);
  make('obj-board', 30, 26, drawBoard);
  make('obj-counter', 128, 32, drawCounter);
  make('obj-register', 18, 14, drawRegister);
  make('obj-basket', 14, 10, drawBasket);
  make('obj-bag', 9, 11, drawBag);
  make('obj-plant-bushy', 16, 24, drawPlantBushy);
  make('obj-plant-tall', 16, 24, drawPlantTall);
  make('obj-rug', 64, 32, drawRug);
  make('obj-table', 64, 24, (c) => drawTable(c, 9));
  Object.keys(PRODUCE).forEach((kind, i) => make(`obj-produce-${kind}`, 32, 16, (c) => drawProduceStand(c, kind, 100 + i)));
  ['cans', 'boxes', 'bread'].forEach((kind, i) => make(`obj-goods-${kind}`, 32, 16, (c) => drawGoodsStand(c, kind, 200 + i)));
}
