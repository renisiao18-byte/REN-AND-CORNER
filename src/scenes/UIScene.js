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
      this.hearts.push(this.add.image(6 + i * 18, 6, 'spr-ui-heart').setOrigin(0, 0).setDepth(DEPTH.UI));
    }
  }

  setHearts(n) {
    this.hearts.forEach((h, i) => h.setTexture(i < n ? 'spr-ui-heart' : 'spr-ui-heart-empty'));
  }

  // Панели из PNG (spr-ui-*): картинка пустая справа, текст пишет код
  buildMoney() {
    const clockW = this.textures.get('spr-ui-clock-panel').getSourceImage().width;
    const w = this.textures.get('spr-ui-coin-panel').getSourceImage().width;
    const x = GAME_WIDTH - 6 - clockW - 4 - w;
    this.add.image(x, 5, 'spr-ui-coin-panel').setOrigin(0, 0).setDepth(DEPTH.UI);
    this.moneyText = this.text(x + 26, 12, '', PAL.text);
    this.coinPop = this.add.sprite(x + 12, 17, 'spr-fx-coin-pop').setDepth(DEPTH.UI + 2).setAlpha(0);
    this.lastMoney = null;
  }

  setMoney(amount) {
    this.moneyText.setText(amount.toLocaleString('en-US'));
    if (this.lastMoney !== null && amount > this.lastMoney) this.coinPop.setAlpha(1).play('spr-fx-coin-pop').once('animationcomplete', () => this.coinPop.setAlpha(0));
    this.lastMoney = amount;
  }

  buildClock() {
    const w = this.textures.get('spr-ui-clock-panel').getSourceImage().width;
    const x = GAME_WIDTH - 6 - w;
    this.add.image(x, 5, 'spr-ui-clock-panel').setOrigin(0, 0).setDepth(DEPTH.UI);
    this.dayText = this.text(x + 26, 8, '', PAL.text);
    this.clockText = this.text(x + 26, 18, '', PAL.text);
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
