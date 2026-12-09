import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/constants.js';

const FONT = '"Courier New", monospace';
// Кнопки главного меню. Текст рисует код, картинки кнопок пустые (spr-ui-btn-*).
const BUTTONS = [
  { label: 'Играть', action: 'play' },
  { label: 'Настройки', action: 'soon' },
  { label: 'Авторы', action: 'soon' },
  { label: 'Выход', action: 'soon' },
];

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#2b1a14').setRoundPixels(true);
    this.add.image(0, 0, 'spr-menu-scene').setOrigin(0, 0);
    this.add.image(GAME_WIDTH / 2, 8, 'spr-menu-logo').setOrigin(0.5, 0);
    this.add.image(14, GAME_HEIGHT - 6, 'spr-menu-ren-wave').setOrigin(0, 1);
    this.add.image(GAME_WIDTH - 14, GAME_HEIGHT - 6, 'spr-menu-crate-apples').setOrigin(1, 1);
    this.note = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 8, '', { fontFamily: FONT, fontSize: '8px', color: '#ffe9b8' })
      .setOrigin(0.5, 1);

    const gap = 8;
    const w = this.textures.get('spr-ui-btn-normal').getSourceImage().width;
    const total = BUTTONS.length * w + (BUTTONS.length - 1) * gap;
    BUTTONS.forEach((b, i) => this.makeButton(GAME_WIDTH / 2 - total / 2 + w / 2 + i * (w + gap), GAME_HEIGHT - 52, b));
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());
  }

  makeButton(x, y, b) {
    const img = this.add.image(x, y, 'spr-ui-btn-normal').setInteractive({ useHandCursor: true });
    this.add
      .text(x, y, b.label, { fontFamily: FONT, fontSize: '10px', fontStyle: 'bold', color: '#ffe9b8' })
      .setOrigin(0.5)
      .setResolution(2);
    img.on('pointerover', () => img.setTexture('spr-ui-btn-hover'));
    img.on('pointerout', () => img.setTexture('spr-ui-btn-normal'));
    img.on('pointerdown', () => img.setTexture('spr-ui-btn-pressed'));
    img.on('pointerup', () => {
      img.setTexture('spr-ui-btn-hover');
      if (b.action === 'play') this.startGame();
      else this.note.setText(`«${b.label}»: пока не сделано`);
    });
  }

  startGame() {
    this.scene.start('ShopScene');
  }
}
