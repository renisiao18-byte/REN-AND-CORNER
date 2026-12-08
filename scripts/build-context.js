// Склеивает правила и память проекта в один файл для вставки в обычный веб-чат.
// Запуск: npm run context   → создаёт context.md
import fs from 'node:fs';

const files = [
  'AGENTS.md',
  'PROJECT_MEMORY/PROJECT.md',
  'PROJECT_MEMORY/PROGRESS.md',
  'docs/ARCHITECTURE.md',
  'docs/STYLE.md',
  'docs/DECISIONS.md',
  'PROJECT_MEMORY/TASKS.md',
  'PROJECT_MEMORY/IDEAS.md',
];
const extra = process.argv.slice(2); // доп. файлы кода: npm run context -- src/entities/Player.js

const out = [...files, ...extra]
  .filter((f) => fs.existsSync(f))
  .map((f) => `\n\n===== ${f} =====\n\n${fs.readFileSync(f, 'utf8')}`)
  .join('');

fs.writeFileSync('context.md', out.trim() + '\n');
console.log(`context.md готов (${out.length} символов)`);
