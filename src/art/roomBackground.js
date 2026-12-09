// Фон магазина (пол, стены, проём двери, свет от окон) для карты 20x14 тайлов по 32 px.
// Размеры и места берутся из data/shopMap.js, цвета из config/palette.js.
import { GAME_HEIGHT as H, GAME_WIDTH as W, TILE } from '../config/constants.js';
import { PAL } from '../config/palette.js';
import { FRONT_DOOR, HALL, STORAGE, WALL_DECOR } from '../data/shopMap.js';
import { makeRng, rectPainter } from './canvasUtil.js';

const T = TILE;
const WALL_TOP_H = 3 * T;  // высота задней стены, 96 px

/** Пол из досок: доски по 16 px высотой, разной длины, со швами и зерном. */
function floorBoards(r, x0, y0, x1, y1, tones, rnd) {
  for (let y = y0; y < y1; y += 16) {
    let x = x0 - Math.floor(rnd() * 5) * 16;
    while (x < x1) {
      const len = 64 + Math.floor(rnd() * 4) * 16;
      const bx0 = Math.max(x, x0);
      const bx1 = Math.min(x + len, x1);
      const bh = Math.min(16, y1 - y);
      r(bx0, y, bx1 - bx0, bh, tones.base[Math.floor(rnd() * tones.base.length)]);
      r(bx0, y, bx1 - bx0, 1, tones.hi);
      r(bx0, y + bh - 1, bx1 - bx0, 1, tones.seam);
      if (x + len < x1 && x + len > x0) r(x + len - 1, y, 1, bh, tones.seam);
      for (let g = 0; g < 3; g++) {
        const gx = bx0 + 3 + Math.floor(rnd() * Math.max(1, bx1 - bx0 - 14));
        r(gx, y + 3 + Math.floor(rnd() * 8), 4 + Math.floor(rnd() * 8), 1, tones.grain);
      }
      x += len;
    }
  }
}

/** Задняя стена: балка сверху, вертикальные доски, плинтус. */
function backWall(r) {
  r(0, 0, W, WALL_TOP_H, PAL.wallBoard);
  for (let x = 0; x < W; x += 16) {
    r(x, 0, 16, WALL_TOP_H, (x / 16) % 2 ? PAL.wallBoardAlt : PAL.wallBoard);
    r(x, 0, 1, WALL_TOP_H, PAL.wallSeam);
    r(x + 3, 24, 1, 56, 'rgba(255,255,255,0.05)');
  }
  r(0, 0, W, 22, PAL.woodDeep);              // верхняя балка
  r(0, 16, W, 2, PAL.woodDark);
  r(0, 22, W, 2, PAL.wallBeam);
  for (let x = 40; x < W; x += 160) r(x, 0, 8, 22, PAL.woodDark); // балочные стыки
  r(0, WALL_TOP_H - 10, W, 10, PAL.woodMid); // плинтус
  r(0, WALL_TOP_H - 10, W, 2, PAL.woodLight);
  r(0, WALL_TOP_H - 2, W, 2, PAL.woodDark);
}

/** Боковые и нижняя стены: вид сверху, видна тёмная верхняя грань и светлая внутренняя кромка. */
function sideWalls(r) {
  r(0, 0, T, H, PAL.wallBeam);
  r(W - T, 0, T, H, PAL.wallBeam);
  r(T - 4, WALL_TOP_H, 4, H - WALL_TOP_H, PAL.wallBoard);
  r(W - T, WALL_TOP_H, 4, H - WALL_TOP_H, PAL.wallBoard);
  r(0, WALL_TOP_H, 3, H - WALL_TOP_H, PAL.woodDeep);
  r(W - 3, WALL_TOP_H, 3, H - WALL_TOP_H, PAL.woodDeep);
  const by = 13 * T;
  r(0, by, W, T, PAL.wallBeam);
  r(0, by, W, 4, PAL.wallBoard);
  r(0, H - 3, W, 3, PAL.woodDeep);
  for (let x = 8; x < W; x += 40) r(x, by + 14, 20, 1, PAL.wallSeam);
}

/** Проём входной двери: порог, светлая мостовая, косяки. */
function frontDoor(r, ctx) {
  const dx = FRONT_DOOR.col * T;
  const dw = FRONT_DOOR.cols * T;
  const by = FRONT_DOOR.row * T;
  r(dx, by, dw, T, '#b9a98a');
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i < dw; i += 16) {
      r(dx + i + (row % 2) * 8, by + 8 + row * 12, 14, 1, '#9c8c6e');
      r(dx + i + (row % 2) * 8, by + 4 + row * 12, 1, 8, '#9c8c6e');
    }
  }
  r(dx - 4, by - 3, 4, T + 3, PAL.woodDeep);
  r(dx + dw, by - 3, 4, T + 3, PAL.woodDeep);
  r(dx, by - 2, dw, 2, '#8c7c60');
  // тёплый свет от двери на пол
  ctx.globalAlpha = 0.1;
  for (let y = by - 48; y < by; y += 2) {
    const k = (y - (by - 48)) / 48;
    r(dx - 12 - (1 - k) * 10, y, dw + 24 + (1 - k) * 20, 2, '#ffe9a8');
  }
  ctx.globalAlpha = 1;
}

/** Склад: другой пол, стены-перегородки, проём. */
function storageRoom(r, ctx, rnd) {
  const x0 = STORAGE.col * T;
  const y0 = STORAGE.row * T;
  const x1 = x0 + STORAGE.cols * T;
  const y1 = y0 + STORAGE.rows * T;
  floorBoards(r, x0, y0, x1, y1, { base: ['#8d6a4a', '#85624a', '#94725a'], hi: '#a3815f', seam: '#5e422c', grain: '#74533b' }, rnd);
  // перегородка слева (вертикаль) и снизу (горизонталь с проёмом)
  const px0 = (STORAGE.col - 1) * T;
  r(px0, y0, T, STORAGE.rows * T + T, PAL.wallBeam);
  r(px0 + T - 4, y0, 4, STORAGE.rows * T, PAL.wallBoard);
  const hy = (STORAGE.row + STORAGE.rows) * T;
  r(px0, hy, (STORAGE.cols + 1) * T, T, PAL.wallBeam);
  r(px0, hy, (STORAGE.cols + 1) * T, 4, PAL.wallBoard);
  for (let x = px0 + 6; x < px0 + (STORAGE.cols + 1) * T; x += 28) r(x, hy + 14, 14, 1, PAL.wallSeam);
  // проём
  const dx = STORAGE.doorCol * T;
  r(dx, hy, T, T, '#8d6a4a');
  r(dx, hy, T, 1, '#5e422c');
  r(dx - 3, hy - 2, 3, T + 2, PAL.woodDeep);
  r(dx + T, hy - 2, 3, T + 2, PAL.woodDeep);
  r(dx - 3, hy - 4, T + 6, 4, PAL.woodDark); // притолока
  ctx.globalAlpha = 0.22;
  r(x0, y0, x1 - x0, 6, '#000');
  ctx.globalAlpha = 1;
}

/** Тёплые лучи света на полу под окнами. */
function windowLight(ctx) {
  const windows = WALL_DECOR.filter((d) => d.key === 'obj-window');
  for (const w of windows) {
    const x = w.col * T;
    ctx.fillStyle = 'rgba(255,233,168,0.10)';
    ctx.beginPath();
    ctx.moveTo(x + 4, WALL_TOP_H);
    ctx.lineTo(x + 60, WALL_TOP_H);
    ctx.lineTo(x + 120, WALL_TOP_H + 130);
    ctx.lineTo(x + 40, WALL_TOP_H + 130);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawRoomBackground(ctx) {
  const r = rectPainter(ctx);
  const rnd = makeRng(7);
  r(0, 0, W, H, PAL.void);

  // Зал
  const hx0 = HALL.col * T;
  const hy0 = HALL.row * T;
  const hx1 = hx0 + HALL.cols * T;
  const hy1 = hy0 + HALL.rows * T;
  floorBoards(r, hx0, hy0, hx1, hy1, { base: [PAL.floorA, PAL.floorB, PAL.floorC], hi: PAL.floorHi, seam: PAL.floorSeam, grain: PAL.floorGrain }, rnd);

  backWall(r);
  sideWalls(r);
  frontDoor(r, ctx);
  storageRoom(r, ctx, rnd);

  // Тени от стен на полу
  ctx.globalAlpha = 0.2;
  r(T, WALL_TOP_H, W - 2 * T, 4, '#000');
  r(T, WALL_TOP_H + 4, W - 2 * T, 4, '#000');
  r(T, hy0, 4, hy1 - hy0, '#000');
  r(hx1 - 4, hy0, 4, hy1 - hy0, '#000');
  ctx.globalAlpha = 1;
  windowLight(ctx);
}
