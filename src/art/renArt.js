import Phaser from 'phaser';
import { DIRECTIONS, PLAYER, TEXTURES } from '../config/constants.js';
import { PAL } from '../config/palette.js';
import { addOutline } from './canvasUtil.js';

const FW = PLAYER.FRAME_W; // 18
const FH = PLAYER.FRAME_H; // 27

// Покадровые смещения походки (кадры 0..3: стойка, шаг, стойка, шаг)
const SWING = [0, 1, 0, -1];
const BOB = [0, -1, 0, -1];

/** Рисует Рена в ячейку (ox, oy). Контент 16×24 лежит со сдвигом (+1, +2): поле под контур и подпрыгивание. */
function drawFrame(ctx, ox, oy, dir, f) {
  const r = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(ox + 1 + x, oy + 2 + y, w, h);
  };
  const s = SWING[f];
  const b = BOB[f];

  if (dir === 'down' || dir === 'up') {
    const back = dir === 'up';
    // Ноги
    r(5, 19 + s, 3, 2, PAL.pants);
    r(9, 19 - s, 3, 2, PAL.pants);
    r(4, 21 + s, 4, 2, PAL.boots);
    r(9, 21 - s, 4, 2, PAL.boots);
    r(4, 22 + s, 4, 1, PAL.bootsDark);
    r(9, 22 - s, 4, 1, PAL.bootsDark);
    // Подол фартука
    r(4, 17 + b, 8, 2, PAL.apron);
    // Торс
    r(4, 10 + b, 8, 7, PAL.shirt);
    r(4, 10 + b, 1, 7, PAL.shirtShade);
    if (!back) {
      r(5, 11 + b, 6, 6, PAL.apron);
      r(6, 12 + b, 4, 1, PAL.apronHi);
      r(6, 15 + b, 4, 2, PAL.apronHi);
      r(5, 10 + b, 1, 1, PAL.apron);
      r(10, 10 + b, 1, 1, PAL.apron);
    } else {
      r(5, 10 + b, 1, 7, PAL.apron);
      r(10, 10 + b, 1, 7, PAL.apron);
      r(5, 15 + b, 6, 1, PAL.apron);
      r(7, 14 + b, 2, 2, PAL.apronHi);
    }
    // Руки (рукава закатаны)
    r(2, 11 + b - s, 2, 3, PAL.shirt);
    r(2, 14 + b - s, 2, 3, PAL.skin);
    r(12, 11 + b + s, 2, 3, PAL.shirt);
    r(12, 14 + b + s, 2, 3, PAL.skin);
    r(2, 11 + b - s, 1, 3, PAL.shirtShade);
    // Голова
    if (!back) {
      r(4, 4 + b, 8, 6, PAL.skin);
      r(3, 7 + b, 1, 2, PAL.skinShade);
      r(12, 7 + b, 1, 2, PAL.skinShade);
      r(4, 1 + b, 8, 3, PAL.hair);
      r(3, 2 + b, 1, 4, PAL.hair);
      r(12, 2 + b, 1, 4, PAL.hair);
      r(5, 0 + b, 2, 1, PAL.hair);
      r(9, 0 + b, 2, 1, PAL.hairHi);
      r(6, 1 + b, 2, 1, PAL.hairHi);
      for (const hx of [4, 5, 7, 10, 11]) r(hx, 4 + b, 1, 1, PAL.hair);
      r(8, 4 + b, 1, 1, PAL.hairDark);
      r(5, 7 + b, 1, 2, PAL.eye);
      r(10, 7 + b, 1, 2, PAL.eye);
      r(4, 9 + b, 1, 1, PAL.blush);
      r(11, 9 + b, 1, 1, PAL.blush);
      r(7, 9 + b, 2, 1, '#b5654a');
    } else {
      r(4, 1 + b, 8, 9, PAL.hair);
      r(3, 2 + b, 1, 6, PAL.hair);
      r(12, 2 + b, 1, 6, PAL.hair);
      r(5, 0 + b, 2, 1, PAL.hair);
      r(9, 0 + b, 2, 1, PAL.hairHi);
      r(5, 2 + b, 3, 1, PAL.hairHi);
      r(7, 5 + b, 3, 1, PAL.hairDark);
      r(5, 8 + b, 6, 1, PAL.hairDark);
    }
    return;
  }

  // Вид сбоку (вправо). Влево получается зеркалом.
  const legA = 6 + (s * 2);
  const legB = 8 - (s * 2);
  r(legB, 19, 3, 2, PAL.pantsDark);
  r(legB - 1, 21, 5, 2, PAL.bootsDark);
  r(legA, 19, 3, 2, PAL.pants);
  r(legA - 1, 21, 5, 2, PAL.boots);
  r(legA - 1, 22, 5, 1, PAL.bootsDark);
  // Торс
  r(5, 10 + b, 6, 7, PAL.shirt);
  r(5, 10 + b, 1, 7, PAL.shirtShade);
  r(5, 17 + b, 6, 2, PAL.apron);
  r(7, 11 + b, 4, 6, PAL.apron);
  r(8, 12 + b, 2, 1, PAL.apronHi);
  r(7, 15 + b, 3, 2, PAL.apronHi);
  r(6, 10 + b, 1, 2, PAL.apron);
  // Рука (ближняя, качается)
  const arm = 6 + s * 2;
  r(arm, 11 + b, 2, 3, PAL.shirt);
  r(arm, 14 + b, 2, 3, PAL.skin);
  // Голова
  r(6, 4 + b, 6, 6, PAL.skin);
  r(12, 7 + b, 1, 1, PAL.skin);
  r(5, 7 + b, 1, 2, PAL.skinShade);
  r(3, 1 + b, 9, 3, PAL.hair);
  r(3, 3 + b, 3, 4, PAL.hair);
  r(2, 4 + b, 1, 3, PAL.hairDark);
  r(5, 0 + b, 2, 1, PAL.hair);
  r(9, 0 + b, 2, 1, PAL.hairHi);
  r(6, 1 + b, 2, 1, PAL.hairHi);
  r(6, 4 + b, 5, 1, PAL.hair);
  r(11, 4 + b, 1, 1, PAL.hair);
  r(10, 7 + b, 1, 2, PAL.eye);
  r(9, 9 + b, 1, 1, PAL.blush);
  r(10, 9 + b, 2, 1, '#b5654a');
}

/** Создаёт спрайт-лист 4×4 и регистрирует кадры "down-0".."up-3" и анимации ходьбы. */
export function createRenTexture(scene) {
  const tex = scene.textures.createCanvas(TEXTURES.REN, FW * 4, FH * DIRECTIONS.length);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;

  const tmp = document.createElement('canvas');
  tmp.width = FW;
  tmp.height = FH;
  const tctx = tmp.getContext('2d');

  DIRECTIONS.forEach((dir, row) => {
    for (let f = 0; f < 4; f++) {
      const x0 = f * FW;
      const y0 = row * FH;
      if (dir === 'left') {
        tctx.clearRect(0, 0, FW, FH);
        drawFrame(tctx, 0, 0, 'right', f);
        ctx.save();
        ctx.translate(x0 + FW, y0);
        ctx.scale(-1, 1);
        ctx.drawImage(tmp, 0, 0);
        ctx.restore();
      } else {
        drawFrame(ctx, x0, y0, dir, f);
      }
      tex.add(`${dir}-${f}`, 0, x0, y0, FW, FH);
    }
  });

  addOutline(ctx, FW * 4, FH * DIRECTIONS.length);
  tex.refresh();
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

  DIRECTIONS.forEach((dir) => {
    scene.anims.create({
      key: `ren-walk-${dir}`,
      frames: [0, 1, 2, 3].map((f) => ({ key: TEXTURES.REN, frame: `${dir}-${f}` })),
      frameRate: PLAYER.WALK_FPS,
      repeat: -1,
    });
  });
}
