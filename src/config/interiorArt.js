// Автозагрузка всех PNG из src/assets/art/interior и src/assets/art/items.
// Ключ текстуры = имя файла без .png (kebab-case), как в ART_PLAN.
// Vite 5+ (у тебя 8.x): query '?url'.
const interior = import.meta.glob('../assets/art/interior/*.png', { eager: true, query: '?url', import: 'default' });
const sprites = import.meta.glob('../assets/art/sprites/*.png', { eager: true, query: '?url', import: 'default' });
const chars = import.meta.glob('../assets/art/chars/*.png', { eager: true, query: '?url', import: 'default' });
const items = import.meta.glob('../assets/art/items/*.png', { eager: true, query: '?url', import: 'default' });

const toMap = (files) =>
  Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop().replace('.png', ''), url]));

export const INTERIOR_ART = toMap(interior);
export const ITEM_ART = toMap(items);
// Спрайты из листов ИИ (tools/build_from_sheets.py): ключи spr-*
export const SPRITE_ART = toMap(sprites);
// Листы ходьбы NPC (tools/make_walk.py): 5 колонок x 4 строки, кадр 36x52, порядок строк down,left,right,up. Колонка 0 = стойка.
// Ключ: char-customer-05 (x1) и char-customer-05-x2 (x2, 72x104). Анимации: `walk-<имя>-<направление>`, например walk-char-customer-05-down.
export const CHAR_ART = toMap(chars);

// Эффекты-анимации: полоска кадров в один ряд (tools/build_fx.py). w,h — кадр, frames — число кадров, fps — скорость
export const FX = {
  'spr-fx-coin-pop': { w: 16, h: 16, frames: 4, fps: 10 },
  'spr-fx-step-dust': { w: 16, h: 16, frames: 4, fps: 10 },
  'spr-fx-pickup': { w: 32, h: 32, frames: 4, fps: 12 },
  'spr-fx-levelup': { w: 64, h: 64, frames: 6, fps: 10 },
  'spr-fx-stars': { w: 16, h: 16, frames: 4, fps: 6, loop: true },
  'spr-fx-price-up': { w: 16, h: 16, frames: 1, fps: 1 },
  'spr-fx-price-down': { w: 16, h: 16, frames: 1, fps: 1 },
  'spr-fx-cash-ding': { w: 32, h: 16, frames: 3, fps: 8 },
  'spr-fx-delivery': { w: 32, h: 32, frames: 4, fps: 8 },
  'spr-fx-steam': { w: 16, h: 32, frames: 4, fps: 5, loop: true },
  'spr-fx-heart-pop': { w: 16, h: 16, frames: 4, fps: 8 },
  // Анимации из готовых спрайтов (tools/build_anims.py). Кот идёт влево: setFlipX(true) у walk-right
  'spr-anim-coin-spin': { w: 16, h: 16, frames: 6, fps: 10, loop: true },
  'spr-anim-heart-beat': { w: 16, h: 16, frames: 4, fps: 6, loop: true },
  'spr-anim-star-twinkle': { w: 16, h: 16, frames: 4, fps: 5, loop: true },
  'spr-anim-cat-blink': { w: 32, h: 32, frames: 4, fps: 8 },
  'spr-anim-cat-sleep': { w: 32, h: 32, frames: 4, fps: 2, loop: true },
  'spr-anim-cat-walk-front': { w: 32, h: 32, frames: 4, fps: 8, loop: true },
  'spr-anim-cat-walk-right': { w: 32, h: 32, frames: 4, fps: 8, loop: true },
  'spr-anim-cat-walk-back': { w: 32, h: 32, frames: 4, fps: 8, loop: true },
  'spr-anim-sign-to-closed': { w: 32, h: 30, frames: 5, fps: 12 },
  'spr-anim-sign-to-open': { w: 32, h: 30, frames: 5, fps: 12 },
  // Лист A2 (tools/build_a2.py): дверь с козырьком (отдельный объект, не замена obj-door-front-*), ящик кассы
  'spr-anim-door-open': { w: 36, h: 56, frames: 5, fps: 10 },
  'spr-anim-register-drawer': { w: 32, h: 40, frames: 4, fps: 10 },
};

// Создаёт анимации эффектов (вызывать в BootScene.create): scene.add.sprite(x, y, key).play(key)
export function createFxAnims(scene) {
  for (const [key, f] of Object.entries(FX)) {
    if (f.frames < 2 || scene.anims.exists(key)) continue;
    scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(key, { start: 0, end: f.frames - 1 }), frameRate: f.fps, repeat: f.loop ? -1 : 0 });
  }
}

export function loadChars(scene) {
  for (const [key, url] of Object.entries(CHAR_ART)) {
    const k = key.endsWith('-x2') ? 2 : 1;
    scene.load.spritesheet(key, url, { frameWidth: 36 * k, frameHeight: 52 * k });
  }
}

export function createCharAnims(scene) {
  for (const key of Object.keys(CHAR_ART)) {
    ['down', 'left', 'right', 'up'].forEach((dir, row) => {
      scene.anims.create({
        key: `walk-${key}-${dir}`,
        frames: scene.anims.generateFrameNumbers(key, { frames: [1, 2, 3, 4].map((f) => row * 5 + f) }),
        frameRate: 8,
        repeat: -1,
      });
    });
  }
}

// Вызывать в BootScene.preload(): loadArt(this)
export function loadArt(scene) {
  for (const [key, url] of Object.entries({ ...INTERIOR_ART, ...ITEM_ART, ...SPRITE_ART })) {
    if (FX[key]) scene.load.spritesheet(key, url, { frameWidth: FX[key].w, frameHeight: FX[key].h });
    else scene.load.image(key, url);
  }
}

// Старые ключи кода → новые PNG
const ALIASES = { 'obj-window': 'obj-window-day' };

// Вызывать в BootScene.preload() после loadArt(this)
export function loadAliases(scene) {
  for (const [alias, key] of Object.entries(ALIASES)) {
    if (INTERIOR_ART[key]) scene.load.image(alias, INTERIOR_ART[key]);
  }
}