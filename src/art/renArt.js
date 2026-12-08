import Phaser from 'phaser';
import { DIRECTIONS, PLAYER, TEXTURES } from '../config/constants.js';

// Спрайт-лист Рена: src/assets/ren.png (собирается tools/build_ren_sprite.py из art-source/).
// Сетка: 5 колонок x 4 строки (порядок строк = DIRECTIONS). Колонка 0 = стойка, 1..4 = шаги.
const FW = PLAYER.FRAME_W;
const FH = PLAYER.FRAME_H;

/** Регистрирует кадры "down-0".."up-4" в загруженной текстуре и создаёт анимации ходьбы. */
export function createRenTexture(scene) {
  const tex = scene.textures.get(TEXTURES.REN);
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

  DIRECTIONS.forEach((dir, row) => {
    for (let f = 0; f < 5; f++) {
      tex.add(`${dir}-${f}`, 0, f * FW, row * FH, FW, FH);
    }
    scene.anims.create({
      key: `ren-walk-${dir}`,
      frames: [1, 2, 3, 4].map((f) => ({ key: TEXTURES.REN, frame: `${dir}-${f}` })),
      frameRate: PLAYER.WALK_FPS,
      repeat: -1,
    });
  });
}
