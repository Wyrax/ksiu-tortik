// Нова версія сайту: перевірки → +0.1 → CHANGELOG → коміт у main. Пуш — окремо, можна за кілька версій одразу.
//
//   npm run ship -- "Що змінилося; можна кілька пунктів через крапку з комою"
//   npm run ship -- "…" --trailer "Co-Authored-By: Ім'я <пошта>"
//   npm run ship -- "…" --push      те саме й одразу опублікувати
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const at = args.indexOf('--trailer');
const trailer = at >= 0 ? args.splice(at, 2)[1] : null;
const push = args.includes('--push') && !!args.splice(args.indexOf('--push'), 1);
const note = args.join(' ').trim();
if (!note) { console.error('Опишіть зміни: npm run ship -- "Що змінилося"'); process.exit(1); }

const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
if (git('branch', '--show-current') !== 'main') { console.error('Версії випускаємо лише з гілки main.'); process.exit(1); }

const run = (name) => new Promise((ok, fail) => {
  const p = spawn(`npm run -s ${name}`, { shell: true });
  let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => (code ? fail(new Error(`«${name}» не пройшло:\n${out}`)) : ok()));
});
try { await run('test'); await run('build'); } catch (e) { console.error(e.message); process.exit(1); }

// 0.1.0 → 0.2.0 … 0.9.0 → 1.0.0
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const [major, minor] = pkg.version.split('.').map(Number);
const next = minor === 9 ? [major + 1, 0] : [major, minor + 1];
pkg.version = `${next.join('.')}.0`;
const label = `v.${next.join('.')}`;
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
lock.version = pkg.version; lock.packages[''].version = pkg.version;
writeFileSync('package-lock.json', JSON.stringify(lock, null, 2) + '\n');

const head = '# Історія змін\n\nКожна версія збільшує номер на 0.1: `v.0.1` → `v.0.2` … `v.0.9` → `v.1.0`.\n';
let log = head;
try { log = readFileSync('CHANGELOG.md', 'utf8'); } catch { /* перша версія */ }
const items = note.split(';').map((s) => `- ${s.trim()}`).join('\n');
writeFileSync('CHANGELOG.md', log.replace(head, `${head}\n## ${label}\n\n${items}\n`));

git('add', '-A');
git('commit', '-m', `${label}: ${note}`, ...(trailer ? ['-m', trailer] : []));
if (push) git('push', 'origin', 'main');
console.log(`${label} ${push ? 'опубліковано' : 'закомічено, ще не опубліковано'}: ${git('log', '-1', '--oneline')}`);
