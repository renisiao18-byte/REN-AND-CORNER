import { GAME_HEIGHT as H, GAME_WIDTH as W, TEXTURES } from '../config/constants.js';
import { createPixelTexture } from './canvasUtil.js';
import {
  drawBag, drawBakery, drawBasket, drawCounter, drawCrates, drawDoormat, drawFridge, drawGoodsStand, drawIsland,
  drawJarShelf, drawPlant, drawProduceStand, drawRegister, drawWindow,
} from './props.js';
import { drawRoomBackground } from './roomBackground.js';

function createShadow(scene) {
  createPixelTexture(scene, TEXTURES.SHADOW, 24, 8, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (const [x, y, w] of [[7, 0, 10], [3, 1, 18], [1, 2, 22], [0, 3, 24], [0, 4, 24], [1, 5, 22], [3, 6, 18], [7, 7, 10]]) ctx.fillRect(x, y, w, 1);
  }, { outline: null });
}

function createVignette(scene) {
  createPixelTexture(scene, TEXTURES.VIGNETTE, W, H, (ctx) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.66);
    g.addColorStop(0, 'rgba(20,8,0,0)');
    g.addColorStop(1, 'rgba(20,8,0,0.34)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }, { outline: null });
}

/** Генерирует все текстуры интерьера. Ключи должны совпадать с data/shopMap.js. */
export function createRoomTextures(scene) {
  createPixelTexture(scene, TEXTURES.ROOM_BG, W, H, drawRoomBackground, { outline: null });
  createShadow(scene);
  createVignette(scene);

  const make = (key, w, h, fn, opts) => createPixelTexture(scene, key, w, h, fn, opts);
  make('obj-jar-shelf-a', 64, 64, (c) => drawJarShelf(c, 11));
  make('obj-jar-shelf-b', 64, 64, (c) => drawJarShelf(c, 29));
  make('obj-fridge-a', 32, 64, (c) => drawFridge(c, 5));
  make('obj-fridge-b', 32, 64, (c) => drawFridge(c, 17));
  make('obj-bakery', 64, 64, drawBakery);
  make('obj-window', 64, 56, drawWindow);
  ['a', 'b', 'c'].forEach((k, i) => make(`obj-produce-${k}`, 64, 32, (c) => drawProduceStand(c, k, 100 + i)));
  make('obj-island-a', 128, 48, (c) => drawIsland(c, 41));
  make('obj-island-b', 128, 48, (c) => drawIsland(c, 59));
  make('obj-goods-a', 64, 32, (c) => drawGoodsStand(c, 'a', 200));
  make('obj-goods-b', 64, 32, (c) => drawGoodsStand(c, 'b', 201));
  make('obj-counter', 96, 40, drawCounter);
  make('obj-register', 20, 18, drawRegister);
  make('obj-basket', 16, 12, drawBasket);
  make('obj-bag', 12, 14, drawBag);
  make('obj-crates-a', 32, 40, (c) => drawCrates(c, 3));
  make('obj-crates-b', 32, 40, (c) => drawCrates(c, 8));
  make('obj-plant-a', 24, 44, (c) => drawPlant(c, 'a'));
  make('obj-plant-b', 24, 44, (c) => drawPlant(c, 'b'));
  make('obj-doormat', 64, 32, drawDoormat, { outline: null });
}
