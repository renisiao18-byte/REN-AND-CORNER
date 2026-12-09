import { DEPTH, OUTLINE_PAD, TEXTURES, TILE } from '../config/constants.js';
import { OBJECTS, WALL_DECOR, buildColliders, buildInteractions } from '../data/shopMap.js';

/**
 * Мир магазина: строит комнату по данным из data/shopMap.js.
 * Даёт сцене: world.walls (твёрдые зоны для физики) и world.interactions (зоны для клавиши E).
 */
export default class World {
  constructor(scene) {
    this.scene = scene;
    this.interactions = buildInteractions();
    this.buildBackground();
    this.buildDecor();
    this.buildObjects();
    this.buildColliders();
  }

  buildBackground() {
    this.scene.add.image(0, 0, TEXTURES.ROOM_BG).setOrigin(0, 0).setDepth(DEPTH.BG);
  }

  buildDecor() {
    for (const d of WALL_DECOR) {
      if (d.skip) continue;
      this.scene.add
        .image(d.col * TILE - OUTLINE_PAD, d.row * TILE - OUTLINE_PAD, d.key)
        .setOrigin(0, 0)
        .setDepth(DEPTH.WALL_DECOR);
    }
  }

  buildObjects() {
    for (const o of OBJECTS) {
      const baseY = (o.row + o.h) * TILE - (o.lift ?? 0);
      let depth = baseY;
      if (o.depth === 'floor') depth = DEPTH.FLOOR_DECOR;
      else if (o.depth === 'counter-top') depth = (o.row + o.h) * TILE + 0.5; // поверх прилавка
      this.scene.add
        .image(o.col * TILE + (o.dx ?? 0) - OUTLINE_PAD, baseY + OUTLINE_PAD, o.key)
        .setOrigin(0, 1)
        .setDepth(depth);
    }
  }

  buildColliders() {
    this.walls = this.scene.physics.add.staticGroup();
    for (const c of buildColliders()) {
      const zone = this.scene.add.zone(c.x + c.w / 2, c.y + c.h / 2, c.w, c.h);
      this.scene.physics.add.existing(zone, true);
      this.walls.add(zone);
    }
  }
}
