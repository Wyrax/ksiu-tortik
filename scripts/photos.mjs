// Фото начинок для сайту: обрізає напис угорі картки, робить WebP у двох розмірах
// і визначає кольори шарів торта. Оригінали не змінює.
//
//   npm run photos                — папка за замовчуванням
//   npm run photos -- <папка>     — інша папка
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import sharp from 'sharp';

const source = process.argv[2] ?? 'D:/_CODING/Ksy/_assets/cakes';
const out = new URL('../public/photos/', import.meta.url);
mkdirSync(out, { recursive: true });

// Де автоматика помиляється: частка висоти, з якої починається фото.
const CROP_TOP = { white_snickers: 0.245, choco_condensed: 0.215, orbit: 0.205, raffaello: 0.315 };
const N = 200;

async function findTop(file) {
  const { data } = await sharp(file).resize(N, N, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => [0, 1, 2].map((c) => data[(y * N + x) * 3 + c]);
  const corners = [2, 3, 196, 197].map((x) => px(x, 2));
  const bg = [0, 1, 2].map((c) => corners.reduce((s, p) => s + p[c], 0) / corners.length);
  const share = Array.from({ length: N }, (_, y) => {
    let n = 0;
    for (let x = 0; x < N; x++) if (px(x, y).some((v, c) => Math.abs(v - bg[c]) > 28)) n++;
    return n / N;
  });
  for (let y = 24; y < N - 8; y++) if (share.slice(y, y + 6).every((s) => s > 0.45)) return (y + 1) / N;
  return 0.23;
}

// k-середніх по центру фото; кольори повертаємо згори вниз, як ідуть шари.
function palette(data, w, h, k = 5) {
  const pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 3;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    pts.push([r, g, b, y / h, 0.35 + sat / 160]);
  }
  let centers = Array.from({ length: k }, (_, i) => pts[Math.floor(((i + 0.5) / k) * pts.length)].slice(0, 3));
  let groups = [];
  for (let iter = 0; iter < 14; iter++) {
    groups = centers.map(() => [0, 0, 0, 0, 0]);
    for (const p of pts) {
      let best = 0, min = Infinity;
      centers.forEach((c, i) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < min) { min = d; best = i; }
      });
      const g = groups[best];
      for (let c = 0; c < 4; c++) g[c] += p[c] * p[4];
      g[4] += p[4];
    }
    centers = centers.map((c, i) => (groups[i][4] ? groups[i].slice(0, 3).map((v) => v / groups[i][4]) : c));
  }
  return centers
    .map((c, i) => ({ c, y: groups[i][4] ? groups[i][3] / groups[i][4] : 1, n: groups[i][4] }))
    .filter((g) => g.n > 0)
    .sort((a, b) => a.y - b.y)
    .map(({ c }) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join(''));
}

const files = readdirSync(source).filter((f) => f.endsWith('.jpg')).sort();
const result = {};
await Promise.all(files.map(async (f) => {
  const id = basename(f, '.jpg');
  const path = join(source, f);
  const { width, height } = await sharp(path).metadata();
  const top = Math.round((CROP_TOP[id] ?? await findTop(path)) * height);
  const box = { left: 0, top, width, height: height - top };
  const cropped = await sharp(path).extract(box).toBuffer();
  await Promise.all([
    sharp(cropped).resize({ width: 480 }).webp({ quality: 74 }).toFile(new URL(`${id}-480.webp`, out).pathname.slice(1)),
    sharp(cropped).webp({ quality: 80 }).toFile(new URL(`${id}-940.webp`, out).pathname.slice(1)),
  ]);
  const { data, info } = await sharp(cropped)
    .extract({ left: Math.round(width * 0.2), top: Math.round(box.height * 0.12), width: Math.round(width * 0.6), height: Math.round(box.height * 0.74) })
    .resize(60, 60, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  result[id] = { w: box.width, h: box.height, colors: palette(data, info.width, info.height) };
}));

const sorted = Object.fromEntries(Object.keys(result).sort().map((k) => [k, result[k]]));
writeFileSync(new URL('../src/data/photos.json', import.meta.url), JSON.stringify(sorted, null, 1) + '\n');
console.log(`Оброблено фото: ${files.length}`);
