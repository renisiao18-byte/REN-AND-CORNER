import Phaser from 'phaser';
import { createRoomTextures } from '../art/roomArt.js';
import { createRenTexture } from '../art/renArt.js';
import { createUiTextures } from '../art/uiArt.js';

// Пока все ассеты рисуются кодом. Позже их можно заменить PNG с теми же ключами.
export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  create() {
    createRoomTextures(this);
    createRenTexture(this);
    createUiTextures(this);
    this.scene.start('ShopScene');
  }
}
