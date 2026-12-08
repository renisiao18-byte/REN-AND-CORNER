// Все числа, ключи и названия — здесь. Магические числа в коде запрещены (см. AGENTS.md).

export const TILE = 16;
export const GAME_WIDTH = 480;   // 30 тайлов
export const GAME_HEIGHT = 272;  // 17 тайлов
export const COLS = GAME_WIDTH / TILE;
export const ROWS = GAME_HEIGHT / TILE;

// Прозрачное поле вокруг спрайта под автоматический тёмный контур
export const OUTLINE_PAD = 1;

// Границы комнаты (в пикселях)
export const ROOM = {
  WALL_TOP: 3 * TILE,          // нижняя граница задней стены (линия пола)
  WALL_SIDE: TILE,             // толщина боковых стен
  FLOOR_BOTTOM: 16 * TILE,     // верх нижней стены
  DOOR_X: 13 * TILE,           // дверной проём 4 тайла
  DOOR_W: 4 * TILE,
};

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
  FRAME_W: 24,        // ячейка кадра из src/assets/ren.png
  FRAME_H: 36,        // Рен ~32 px высотой, ноги в предпоследней строке
  SPEED: 70,          // px/сек
  ACCEL: 520,         // px/сек² разгон
  FRICTION: 640,      // px/сек² торможение
  BODY_W: 10,
  BODY_H: 6,
  WALK_FPS: 8,
  STOP_THRESHOLD: 6,  // ниже этой скорости считаем, что стоим
  SPAWN_X: 240,
  SPAWN_Y: 236,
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
