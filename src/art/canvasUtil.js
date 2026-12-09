import Phaser from 'phaser';
import { OUTLINE_PAD } from '../config/constants.js';
import { PAL } from '../config/palette.js';

/** Детерминированный генератор (mulberry32): картинка всегда одинаковая. */
export function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** r(x, y, w, h, color) — быстрая заливка прямоугольника. */
export function rectPainter(ctx) {
  return (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
}

/** Рисует по карте символов: '.' — пусто, остальные — цвета из словаря. */
export function drawMap(ctx, rows, colors, ox = 0, oy = 0) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = colors[row[x]];
      if (row[x] !== '.' && c) {
        ctx.fillStyle = c;
        ctx.fillRect(ox + x, oy + y, 1, 1);
      }
    }
  });
}

/** Пиксельный круг (для листвы). */
export function disc(ctx, cx, cy, rad, color) {
  ctx.fillStyle = color;
  for (let dy = -rad; dy <= rad; dy++) {
    const hw = Math.round(Math.sqrt(Math.max(0, rad * rad + rad * 0.5 - dy * dy)));
    ctx.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
  }
}

/** Линия «толстыми» пикселями (для листьев). */
export function line(ctx, x0, y0, x1, y1, color, size = 1) {
  ctx.fillStyle = color;
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    ctx.fillRect(x, y, size, size);
  }
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Добавляет 1px тёмный контур вокруг непрозрачных пикселей. */
export function addOutline(ctx, w, h, color = PAL.outline) {
  const img = ctx.getImageData(0, 0, w, h);
  const src = img.data;
  const out = new Uint8ClampedArray(src);
  const [cr, cg, cb] = hexToRgb(color);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] >= 128;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] >= 128) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
        out[i] = cr; out[i + 1] = cg; out[i + 2] = cb; out[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(new ImageData(out, w, h), 0, 0);
}

/**
 * Создаёт canvas-текстуру. Контент рисуется в координатах (0..cw, 0..ch),
 * вокруг автоматически остаётся поле OUTLINE_PAD под контур.
 * Если текстура с таким ключом уже есть (загружена из PNG), рисовать не нужно: PNG побеждает код.
 */
export function createPixelTexture(scene, key, cw, ch, draw, { outline = PAL.outline, pad = OUTLINE_PAD } = {}) {
  if (scene.textures.exists(key)) return scene.textures.get(key);
  const usePad = outline ? pad : 0;
  const w = cw + usePad * 2;
  const h = ch + usePad * 2;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(usePad, usePad);
  draw(ctx, cw, ch);
  ctx.restore();
  if (outline) addOutline(ctx, w, h, outline);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return tex;
}
