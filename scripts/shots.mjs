// Знімки дизайну для перегляду: node scripts/shots.mjs <дизайн> <папка> [ширина] [висота] [мова]
// Потрібен запущений npm run dev. Сторінка ріжеться на екрани й складається в один аркуш.
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [design, dir, w = '1440', h = '900', lang = 'uk', from = '0', count = '12'] = process.argv.slice(2);
const width = Number(w), height = Number(h);
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width, height } });
page.on('console', (m) => { if (m.type() === 'error') console.log('console:', m.text()); });
page.on('pageerror', (e) => console.log('pageerror:', e.message));
await page.goto(`${process.env.BASE ?? 'http://localhost:5173/'}?design=${design}&lang=${lang}`);
await page.locator('#design .ob').waitFor();
await page.waitForTimeout(1600);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
const step = height - 46;
const shots = [];
for (let i = Number(from); i < Number(from) + Number(count) && i * step < total - 60; i++) {
  await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), i * step);
  await page.waitForTimeout(420);
  shots.push(await page.screenshot());
}
if (process.env.ORDER) {
  // Заповнений конструктор: вибір начинки й готовий підсумок.
  shots.length = 0;
  const pick = async (v) => { await page.locator(`.ob .ob-opt[data-value="${v}"]`).click(); await page.waitForTimeout(350); };
  const snap = async (sel) => { await page.locator(sel).evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' })); await page.waitForTimeout(700); shots.push(await page.screenshot()); };
  await pick('cake'); await pick('biscuit'); await snap('.ob');
  await pick('tiramisu'); await pick('2'); await snap('.ob'); await pick('berries');
  await page.locator('.ob input[type=text]').fill('З днем народження, Марто!'); await page.locator('.ob-next').click(); await page.waitForTimeout(300);
  await pick('pickup'); await page.locator('.ob-options--dates .ob-opt').nth(2).click(); await page.locator('.ob-options--times .ob-opt').nth(3).click(); await snap('.ob');
  if (width < 800) await snap('.ob-summary');
}
await browser.close();
const cols = width > 800 ? 2 : 6;
const cw = width > 800 ? 900 : 300;
const ch = Math.round((cw / width) * height);
const rows = Math.ceil(shots.length / cols);
const parts = await Promise.all(shots.map(async (s, i) => ({ input: await sharp(s).resize(cw, ch).toBuffer(), left: (i % cols) * (cw + 8), top: Math.floor(i / cols) * (ch + 8) })));
const file = `${dir}/${design}-${width}-${process.env.ORDER ? 'order' : from}.png`;
await sharp({ create: { width: cols * (cw + 8), height: rows * (ch + 8), channels: 3, background: '#888' } }).composite(parts).png().toFile(file);
console.log(file, `сторінка ${total}px, знімків ${shots.length}`);
