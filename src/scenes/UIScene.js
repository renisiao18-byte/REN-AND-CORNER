import Phaser from 'phaser';
import { DEPTH, GAME_HEIGHT, GAME_WIDTH, PLAYER, TEXTURES, TOAST } from '../config/constants.js';
import { EVENTS } from '../config/events.js';
import { PAL } from '../config/palette.js';

const FONT = '"Courier New", monospace';

export default class UIScene extends Phaser.Scene {
  constructor() {
    super('UIScene');
  }

  init(data) {
    this.economy = data.economy;
    this.timeSystem = data.timeSystem;
  }

  create() {
    this.cameras.main.setRoundPixels(true);
    this.hearts = [];
    this.buildHearts();
    this.buildMoney();
    this.buildClock();
    this.buildToast();

    const ev = this.game.events;
    const onMoney = ({ amount }) => this.setMoney(amount);
    const onTime = (t) => this.setTime(t);
    const onHealth = ({ hearts }) => this.setHearts(hearts);
    const onToast = ({ text }) => this.showToast(text);
    ev.on(EVENTS.MONEY_CHANGED, onMoney);
    ev.on(EVENTS.TIME_CHANGED, onTime);
    ev.on(EVENTS.HEALTH_CHANGED, onHealth);
    ev.on(EVENTS.TOAST, onToast);
    this.events.once('shutdown', () => {
      ev.off(EVENTS.MONEY_CHANGED, onMoney);
      ev.off(EVENTS.TIME_CHANGED, onTime);
      ev.off(EVENTS.HEALTH_CHANGED, onHealth);
      ev.off(EVENTS.TOAST, onToast);
    });

    this.setMoney(this.economy.money);
    this.setTime(this.timeSystem.snapshot());
    this.setHearts(PLAYER.START_HEARTS);
  }

  text(x, y, str, color) {
    return this.add.text(x, y, str, { fontFamily: FONT, fontSize: '8px', fontStyle: 'bold', color }).setDepth(DEPTH.UI + 1);
  }

  buildHearts() {
    for (let i = 0; i < PLAYER.MAX_HEARTS; i++) {
      this.hearts.push(this.add.image(8 + i * 12, 6, TEXTURES.UI_HEART).setOrigin(0, 0).setDepth(DEPTH.UI));
    }
  }

  setHearts(n) {
    this.hearts.forEach((h, i) => h.setTexture(i < n ? TEXTURES.UI_HEART : TEXTURES.UI_HEART_EMPTY));
  }

  buildMoney() {
    const x = GAME_WIDTH - 50 - 8 - 56;
    this.add.image(x, 5, TEXTURES.UI_PANEL_DARK).setOrigin(0, 0).setDepth(DEPTH.UI);
    this.add.image(x + 5, 8, TEXTURES.UI_COIN).setOrigin(0, 0).setDepth(DEPTH.UI + 1);
    this.moneyText = this.text(x + 19, 9, '', PAL.cream);
  }

  setMoney(amount) {
    this.moneyText.setText(amount.toLocaleString('en-US'));
  }

  buildClock() {
    const x = GAME_WIDTH - 46 - 4;
    this.add.image(x, 5, TEXTURES.UI_PANEL_CREAM).setOrigin(0, 0).setDepth(DEPTH.UI);
    this.dayText = this.text(x + 4, 9, '', PAL.text);
    this.add.image(x + 4, 18, TEXTURES.UI_SUN).setOrigin(0, 0).setDepth(DEPTH.UI + 1);
    this.clockText = this.text(x + 17, 18, '', PAL.text);
  }

  setTime(t) {
    this.dayText.setText(t.label);
    this.clockText.setText(t.clock);
  }

  buildToast() {
    this.toast = this.add
      .text(GAME_WIDTH / 2, GAME_HEIGHT - 10, '', {
        fontFamily: FONT,
        fontSize: '8px',
        fontStyle: 'bold',
        color: PAL.cream,
        backgroundColor: PAL.outline,
        padding: { x: 4, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.UI + 2)
      .setAlpha(0);
  }

  showToast(text) {
    this.tweens.killTweensOf(this.toast);
    this.toast.setText(text).setAlpha(1);
    this.tweens.add({ targets: this.toast, alpha: 0, delay: TOAST.DURATION_MS, duration: TOAST.FADE_MS });
  }
}
