// Скриншот карты без Phaser: node tools/preview/shot.mjs <файл.png> [параметры страницы, напр. colliders&zones&x=300&y=300&dir=down]
// Нужны Playwright и браузер Chromium. Сервер поднимается сам.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // Playwright ставится глобально

const root = new URL('../../', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  try {
    const path = normalize(join(root, decodeURIComponent(req.url.split('?')[0])));
    if (!path.startsWith(root)) throw new Error('outside');
    res.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream');
    res.end(await readFile(path));
  } catch { res.statusCode = 404; res.end('not found'); }
});
await new Promise((ok) => server.listen(0, ok));
const port = server.address().port;
const [out = 'preview.png', query = ''] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 448 }, deviceScaleFactor: 2 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://localhost:${port}/tools/preview/index.html?${query}`);
await page.waitForFunction(() => document.title === 'ready', null, { timeout: 8000 }).catch(() => {});
await page.locator('#c').screenshot({ path: out });
await browser.close(); server.close();
if (errors.length) { console.error('Ошибки страницы:\n' + errors.join('\n')); process.exit(1); }
console.log('Снимок сохранён:', out);
