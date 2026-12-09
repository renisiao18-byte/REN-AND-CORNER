// Проверка карты без запуска игры: node scripts/check-map.mjs   (или npm run check:map)
// Что проверяет: объекты внутри карты, объекты не пересекаются, Рен стоит не в стене и может дойти
// до каждой зоны действий и до каждого прохода между полками.
import { MAP_COLS, MAP_ROWS, PLAYER, TILE } from '../src/config/constants.js';
import { OBJECTS, WALLS, buildColliders, buildInteractions, spawnPoint } from '../src/data/shopMap.js';

let errors = 0;
const fail = (msg) => { errors++; console.error('ОШИБКА:', msg); };

// 1. Всё внутри карты
for (const o of OBJECTS) {
  if (o.col < 0 || o.row < 0 || o.col + o.w > MAP_COLS || o.row + o.h > MAP_ROWS) fail(`объект ${o.id} выходит за карту`);
}
for (const w of WALLS) {
  if (w.col < 0 || w.row < 0 || w.col + w.w > MAP_COLS || w.row + w.h > MAP_ROWS) fail(`стена выходит за карту: ${JSON.stringify(w)}`);
}

// 2. Твёрдые объекты не пересекаются друг с другом и со стенами
const solids = buildColliders();
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
for (let i = 0; i < solids.length; i++) {
  for (let j = i + 1; j < solids.length; j++) {
    if (solids[i].id === 'wall' && solids[j].id === 'wall') continue;
    if (overlap(solids[i], solids[j])) fail(`пересекаются ${solids[i].id} и ${solids[j].id}`);
  }
}

// 3. Достижимость: ищем путь телом Рена (BFS по сетке в 4 px)
const STEP = 4;
const W = (MAP_COLS * TILE) / STEP;
const H = (MAP_ROWS * TILE) / STEP;
const bw = PLAYER.BODY_W;
const bh = PLAYER.BODY_H;
const free = (gx, gy) => {
  const body = { x: gx * STEP - bw / 2, y: gy * STEP - bh, w: bw, h: bh }; // (gx,gy) — точка у ног
  if (body.x < 0 || body.y < 0 || body.x + bw > MAP_COLS * TILE || body.y + bh > MAP_ROWS * TILE) return false;
  return !solids.some((s) => overlap(body, s));
};
const sp = spawnPoint();
const start = [Math.round(sp.x / STEP), Math.round(sp.y / STEP)];
if (!free(...start)) fail('Рен появляется внутри твёрдого объекта');
const seen = new Uint8Array(W * H);
const queue = [start];
seen[start[1] * W + start[0]] = 1;
while (queue.length) {
  const [x, y] = queue.pop();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen[ny * W + nx] || !free(nx, ny)) continue;
    seen[ny * W + nx] = 1;
    queue.push([nx, ny]);
  }
}
for (const z of buildInteractions()) {
  let reachable = false;
  for (let gy = Math.ceil(z.y / STEP); gy <= (z.y + z.h) / STEP && !reachable; gy++) {
    for (let gx = Math.ceil(z.x / STEP); gx <= (z.x + z.w) / STEP; gx++) {
      if (seen[gy * W + gx]) { reachable = true; break; }
    }
  }
  if (!reachable) fail(`до зоны «${z.label}» (${z.id}) Рен не может дойти`);
}

// 4. Каждый тайл пола зала достижим хотя бы в одной точке (нет закрытых «карманов» больше тайла)
let pockets = 0;
for (let r = 3; r <= 12; r++) {
  for (let c = 1; c <= 18; c++) {
    const gx = Math.round((c + 0.5) * TILE / STEP), gy = Math.round((r + 0.9) * TILE / STEP);
    if (free(gx, gy) && !seen[gy * W + gx]) pockets++;
  }
}
if (pockets) fail(`есть недостижимые участки пола: ${pockets} тайлов`);

console.log(errors ? `Карта: найдено ошибок ${errors}` : 'Карта в порядке: объекты на месте, всё достижимо.');
process.exit(errors ? 1 : 0);
