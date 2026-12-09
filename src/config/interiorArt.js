// Автозагрузка всех PNG из src/assets/art/interior и src/assets/art/items.
// Ключ текстуры = имя файла без .png (kebab-case), как в ART_PLAN.
// Vite 5+ (у тебя 8.x): query '?url'.
const interior = import.meta.glob('../assets/art/interior/*.png', { eager: true, query: '?url', import: 'default' });
const items = import.meta.glob('../assets/art/items/*.png', { eager: true, query: '?url', import: 'default' });

const toMap = (files) =>
  Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop().replace('.png', ''), url]));

export const INTERIOR_ART = toMap(interior);
export const ITEM_ART = toMap(items);

// Вызывать в BootScene.preload(): loadArt(this)
export function loadArt(scene) {
  for (const [key, url] of Object.entries({ ...INTERIOR_ART, ...ITEM_ART })) {
    scene.load.image(key, url);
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