import { DEPTH, OUTLINE_PAD, TEXTURES, TILE } from '../config/constants.js';
import {
  FRONT_DOOR, HALL, OBJECTS, STORAGE, WALL_DECOR, WALLS, buildColliders, buildInteractions,
} from '../data/shopMap.js';

const CREAM_WALLS = true;  // кремовые стены из PNG поверх старой картинки; false — вернуть старые тёмные
const WINDOW_LIGHT = true; // свет под окнами из fx-window-light.png; false — выключить
const LIGHT_DEPTH = -40;   // между FLOOR_DECOR (-50) и WALL_DECOR (-20)

/**
 * Мир магазина: строит комнату по данным из data/shopMap.js.
 * Даёт сцене: world.walls (твёрдые зоны для физики) и world.interactions (зоны для клавиши E).
 */
export default class World {
  constructor(scene) {
    this.scene = scene;
    this.interactions = buildInteractions();
    this.buildBackground();
    this.buildFloor();
    if (CREAM_WALLS) this.buildWalls();
    this.buildDecor();
    this.buildObjects();
    this.buildColliders();
  }

  /** Отступ под контур есть только у текстур, нарисованных кодом (canvas). У PNG его нет. */
  padFor(key) {
    const src = this.scene.textures.get(key).getSourceImage();
    return src instanceof HTMLCanvasElement ? OUTLINE_PAD : 0;
  }

  buildBackground() {
    // Старая картинка остаётся под полом: на ней стены, двери и всё, что ещё не заменено PNG.
    this.scene.add.image(0, 0, TEXTURES.ROOM_BG).setOrigin(0, 0).setDepth(DEPTH.BG);
  }

  /** Пол из PNG-тайлов поверх старой картинки. Если PNG нет, тайл просто пропускается. */
  buildFloor() {
    const tile = (col, row, key) => {
      if (!this.scene.textures.exists(key)) return;
      this.scene.add.image(col * TILE, row * TILE, key).setOrigin(0, 0).setDepth(DEPTH.BG + 1);
    };
    const woodKeys = ['tile-floor-wood-a', 'tile-floor-wood-b', 'tile-floor-wood-c'];
    const storageKeys = ['tile-floor-storage-a', 'tile-floor-storage-b'];

    const blockLeft = STORAGE.col - 1;                       // перегородка склада
    const blockRight = STORAGE.col + STORAGE.cols - 1;
    const blockBottom = STORAGE.doorRow;

    for (let r = HALL.row; r < HALL.row + HALL.rows; r++) {
      for (let c = HALL.col; c < HALL.col + HALL.cols; c++) {
        const inStorageBlock = c >= blockLeft && c <= blockRight && r >= STORAGE.row && r <= blockBottom;
        if (!inStorageBlock) {
          // Весь пол из wood-c: он единственный стыкуется без швов. wood-a и wood-b дают заплатки с вертикальными досками.
          tile(c, r, woodKeys[2]);
          continue;
        }
        const insideStorage = c >= STORAGE.col && r < STORAGE.doorRow;
        if (insideStorage) tile(c, r, storageKeys[0]); // только storage-a: storage-b вертикальный и даёт заплатки
        else if (c === STORAGE.doorCol && r === STORAGE.doorRow) tile(c, r, 'tile-floor-door-stone');
        // остальное в этом блоке перегородки (стены), пола там нет
      }
    }

    // Порог у входной двери
    for (let c = FRONT_DOOR.col; c < FRONT_DOOR.col + FRONT_DOOR.cols; c++) {
      tile(c, FRONT_DOOR.row, 'tile-floor-door-stone');
    }
  }

  /** Стены из PNG-тайлов. Раскладка берётся из WALLS в shopMap.js, поэтому карту менять не нужно. */
  buildWalls() {
    const has = (k) => this.scene.textures.exists(k);
    const put = (col, row, key) => {
      if (!has(key)) return;
      this.scene.add.image(col * TILE, row * TILE, key).setOrigin(0, 0).setDepth(DEPTH.BG + 2);
    };
    const MAP_COLS = 20;
    const MAP_LAST_ROW = 13;

    // Задняя стена: 3 ряда высотой, плитки 32x96 чередуются
    for (let c = 0; c < MAP_COLS; c++) put(c, 0, c % 2 === 0 ? 'tile-wall-back-a' : 'tile-wall-back-b');

    for (const w of WALLS) {
      if (w.row === 0) continue; // задняя стена уже положена
      for (let r = w.row; r < w.row + w.h; r++) {
        for (let c = w.col; c < w.col + w.w; c++) {
          put(c, r, this.wallKeyAt(w, c, r, MAP_COLS, MAP_LAST_ROW));
        }
      }
    }
  }

  /** Какой тайл стены стоит в клетке (c, r). */
  wallKeyAt(w, c, r, mapCols, lastRow) {
    // внешняя левая и правая стены
    if (c === 0 && r === lastRow) return 'tile-wall-bottom-corner-l';
    if (c === mapCols - 1 && r === lastRow) return 'tile-wall-bottom-corner-r';
    if (c === 0) return 'tile-wall-side-l';
    if (c === mapCols - 1) return 'tile-wall-side-r';
    // нижняя стена
    if (r === lastRow) return c % 2 === 0 ? 'tile-wall-bottom-a' : 'tile-wall-bottom-b';
    // перегородки склада
    if (w.w === 1 && w.h > 1) return 'tile-wall-part-v';
    if (c === STORAGE.col - 1 && r === STORAGE.doorRow) return 'tile-wall-part-corner';
    return 'tile-wall-part-h';
  }

  buildDecor() {
    for (const d of WALL_DECOR) {
      if (d.skip) continue;
      const pad = this.padFor(d.key);
      const img = this.scene.add
        .image(d.col * TILE - pad, d.row * TILE - pad, d.key)
        .setOrigin(0, 0)
        .setDepth(DEPTH.WALL_DECOR);

      // Свет из окна на пол (только для окон, которые заменены PNG)
      if (WINDOW_LIGHT && d.key === 'obj-window' && this.scene.textures.exists('fx-window-light')) {
        const lightW = 96;
        this.scene.add
          .image(img.x + img.width / 2 - lightW / 2, img.y + img.height, 'fx-window-light')
          .setOrigin(0, 0)
          .setDepth(LIGHT_DEPTH);
      }
    }
  }

  buildObjects() {
    for (const o of OBJECTS) {
      const pad = this.padFor(o.key);
      const baseY = (o.row + o.h) * TILE - (o.lift ?? 0);
      let depth = baseY;
      if (o.depth === 'floor') depth = DEPTH.FLOOR_DECOR;
      else if (o.depth === 'counter-top') depth = (o.row + o.h) * TILE + 0.5; // поверх прилавка
      // Спрайты spr-* (из листов ИИ) центрируем по месту объекта на полу
      let x = o.col * TILE + (o.dx ?? 0) - pad;
      if (o.key.startsWith('spr-')) {
        const w = this.scene.textures.get(o.key).getSourceImage().width;
        x = o.col * TILE + (o.w * TILE - w) / 2 + (o.dx ?? 0);
      }
      this.scene.add.image(x, baseY + pad, o.key).setOrigin(0, 1).setDepth(depth);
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
