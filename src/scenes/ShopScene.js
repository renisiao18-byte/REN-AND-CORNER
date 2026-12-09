import Phaser from 'phaser';
import { DEPTH, TEXTURES } from '../config/constants.js';
import { EVENTS } from '../config/events.js';
import { PAL } from '../config/palette.js';
import { spawnPoint } from '../data/shopMap.js';
import Player from '../entities/Player.js';
import EconomySystem from '../systems/EconomySystem.js';
import TimeSystem from '../systems/TimeSystem.js';
import World from '../systems/World.js';

export default class ShopScene extends Phaser.Scene {
  constructor() {
    super('ShopScene');
  }

  create() {
    this.cameras.main.setBackgroundColor(PAL.void);

    this.world = new World(this);

    const spawn = spawnPoint();
    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player, this.world.walls);

    this.add.image(0, 0, TEXTURES.VIGNETTE).setOrigin(0, 0).setDepth(DEPTH.OVERLAY);

    // Системы
    this.economy = new EconomySystem(this.game);
    this.timeSystem = new TimeSystem(this.game);

    // Взаимодействие
    this.interactKeys = this.input.keyboard.addKeys({ e: 'E', space: 'SPACE' });
    this.prompt = this.add
      .text(0, 0, '', {
        fontFamily: '"Courier New", monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: PAL.cream,
        backgroundColor: PAL.outline,
        padding: { x: 4, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(DEPTH.PROMPT)
      .setVisible(false);
    this.activeInteract = null;

    // F2 — показать физические коллайдеры (отладка)
    this.input.keyboard.on('keydown-F2', () => this.toggleDebug());

    this.scene.launch('UIScene', { economy: this.economy, timeSystem: this.timeSystem });
  }

  update(time, delta) {
    this.player.update(delta / 1000);
    this.timeSystem.update(delta);
    this.updateInteraction();
  }

  updateInteraction() {
    const { x, y } = this.player;
    const hit = this.world.interactions.find((i) => x >= i.x && x <= i.x + i.w && y >= i.y && y <= i.y + i.h) ?? null;
    this.activeInteract = hit;

    if (hit) {
      this.prompt.setText(`[E] ${hit.label}`).setPosition(Math.round(x), Math.round(y - 58)).setVisible(true);
      const pressed =
        Phaser.Input.Keyboard.JustDown(this.interactKeys.e) || Phaser.Input.Keyboard.JustDown(this.interactKeys.space);
      if (pressed) {
        this.game.events.emit(EVENTS.INTERACT, { id: hit.id });
        this.game.events.emit(EVENTS.TOAST, { text: hit.message });
      }
    } else {
      this.prompt.setVisible(false);
    }
  }

  toggleDebug() {
    const world = this.physics.world;
    if (!world.debugGraphic) world.createDebugGraphic();
    world.drawDebug = !world.drawDebug;
    world.debugGraphic.setVisible(world.drawDebug).setDepth(DEPTH.UI);
    if (!world.drawDebug) world.debugGraphic.clear();
  }
}
