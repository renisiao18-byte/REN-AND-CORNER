import { TEXTURES } from '../config/constants.js';
import { PAL } from '../config/palette.js';
import { createPixelTexture, drawMap, rectPainter } from './canvasUtil.js';

const HEART = [
  '.HHX.XXX.',
  'HXXXXXXXD',
  'XXXXXXXXD',
  'XXXXXXXDD',
  '.XXXXXXD.',
  '..XXXXD..',
  '...XXD...',
  '....D....',
];

const COIN = [
  '..GGGG..',
  '.GHYYYG.',
  'GHYYYYYG',
  'GYYYGYYG',
  'GYYYGYYG',
  'GYYYYYYG',
  '.GYYYYG.',
  '..GGGG..',
];

const SUN = [
  '....Y....',
  '.Y..Y..Y.',
  '..YYYYY..',
  '..YYYYO..',
  'YYYYYYYYY',
  '..YYYOO..',
  '..YOOOO..',
  '.Y..Y..Y.',
  '....Y....',
];

function drawPanel(ctx, w, h, fill, border, hi) {
  const r = rectPainter(ctx);
  r(1, 0, w - 2, h, border);
  r(0, 1, w, h - 2, border);
  r(2, 1, w - 4, h - 2, fill);
  r(1, 2, w - 2, h - 4, fill);
  r(2, 1, w - 4, 1, hi);
}

export function createUiTextures(scene) {
  createPixelTexture(scene, TEXTURES.UI_HEART, 9, 8, (ctx) =>
    drawMap(ctx, HEART, { X: PAL.heart, H: PAL.heartHi, D: PAL.heartDark }));
  createPixelTexture(scene, TEXTURES.UI_HEART_EMPTY, 9, 8, (ctx) =>
    drawMap(ctx, HEART, { X: '#4e3f47', H: '#7a6a72', D: '#3a2e35' }));
  createPixelTexture(scene, TEXTURES.UI_COIN, 8, 8, (ctx) =>
    drawMap(ctx, COIN, { G: PAL.goldDark, Y: PAL.gold, H: PAL.goldHi }));
  createPixelTexture(scene, TEXTURES.UI_SUN, 9, 9, (ctx) =>
    drawMap(ctx, SUN, { Y: '#f6c21c', O: '#e28a1c' }));
  createPixelTexture(scene, TEXTURES.UI_PANEL_DARK, 56, 14, (ctx) =>
    drawPanel(ctx, 56, 14, PAL.uiDark, PAL.gold, PAL.uiDarkHi));
  createPixelTexture(scene, TEXTURES.UI_PANEL_CREAM, 46, 24, (ctx) =>
    drawPanel(ctx, 46, 24, PAL.creamPanel, PAL.woodLight, '#fff4d6'));
}
