// Все числа, ключи и названия — здесь. Магические числа в коде запрещены (см. AGENTS.md).

// Сетка: тайл 32x32 (решение владельца, GAME_DESIGN.md §11). Первая карта 20x14 тайлов.
export const TILE = 32;
export const MAP_COLS = 20;
export const MAP_ROWS = 14;
export const GAME_WIDTH = MAP_COLS * TILE;   // 640
export const GAME_HEIGHT = MAP_ROWS * TILE;  // 448

// Прозрачное поле вокруг спрайта под автоматический тёмный контур
export const OUTLINE_PAD = 1;

// Порядок отрисовки. Объекты и персонажи сортируются по Y (depth = y основания).
export const DEPTH = {
  BG: -100,
  FLOOR_DECOR: -50,
  WALL_DECOR: -20,
  OVERLAY: 900,
  PROMPT: 950,
  UI: 1000,
};

export const TEXTURES = {
  ROOM_BG: 'tile-room-bg',
  REN: 'char-ren',
  SHADOW: 'fx-shadow',
  VIGNETTE: 'fx-vignette',
  UI_HEART: 'ui-heart',
  UI_HEART_EMPTY: 'ui-heart-empty',
  UI_COIN: 'ui-coin',
  UI_SUN: 'ui-sun',
  UI_PANEL_DARK: 'ui-panel-dark',
  UI_PANEL_CREAM: 'ui-panel-cream',
};

export const DIRECTIONS = ['down', 'left', 'right', 'up'];

export const ANIMS = {
  walk: (dir) => `ren-walk-${dir}`,
};

export const PLAYER = {
  FRAME_W: 36,        // ячейка кадра из src/assets/ren.png
  FRAME_H: 52,        // Рен ~48 px высотой (1,5 тайла), ноги в предпоследней строке
  SPEED: 112,         // px/сек (~3 тайла в секунду)
  ACCEL: 780,         // px/сек² разгон
  FRICTION: 960,      // px/сек² торможение
  BODY_W: 14,
  BODY_H: 8,
  WALK_FPS: 8,
  STOP_THRESHOLD: 8,  // ниже этой скорости считаем, что стоим
  START_FACING: 'up',
  MAX_HEARTS: 4,
  START_HEARTS: 4,
};

export const TIME = {
  START_DAY: 1,
  START_MINUTES: 9 * 60 + 20,       // 09:20
  REAL_MS_PER_GAME_MINUTE: 800,
  WEEKDAYS: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

export const ECONOMY = {
  START_MONEY: 1250,
};

export const TOAST = {
  DURATION_MS: 1600,
  FADE_MS: 400,
};
