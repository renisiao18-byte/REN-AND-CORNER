import Phaser from 'phaser';
import { createRoomTextures } from '../art/roomArt.js';
import { createRenTexture } from '../art/renArt.js';
import { createUiTextures } from '../art/uiArt.js';
import { TEXTURES } from '../config/constants.js';
import { loadArt, loadAliases, createFxAnims, loadChars, createCharAnims } from '../config/interiorArt.js';
import renSheetUrl from '../assets/ren.png';

// Интерьер и UI рисуются кодом, Рен загружается из PNG (src/assets/ren.png). Остальное можно заменить PNG с теми же ключами.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.load.image(TEXTURES.REN, renSheetUrl);
    loadArt(this); // все PNG из assets/art/interior и assets/art/items
    loadChars(this); // листы ходьбы NPC
    loadAliases(this); // obj-window → obj-window-day
  }

  create() {
    createRoomTextures(this);
    createRenTexture(this);
    createUiTextures(this);
    createFxAnims(this);
    createCharAnims(this);
    this.scene.start('MenuScene');
  }
}
