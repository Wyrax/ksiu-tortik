// Мініатюри для панелі «Усі дизайни»: node scripts/thumbs.mjs [дизайн …]. Потрібен запущений npm run dev.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { designs } from '../src/designs/registry.js';

const only = process.argv.slice(2);
const ids = designs.map((d) => d.id).filter((id) => !only.length || only.includes(id));
const browser = await chromium.launch({ channel: 'msedge' });
const shoot = async (id) => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 } });
  await page.goto(`${process.env.URL ?? 'http://localhost:5173'}/?design=${id}&lang=uk`);
  await page.locator('#design .ob').waitFor();
  await page.waitForTimeout(4000); // вступні анімації
  await sharp(await page.screenshot({ clip: { x: 0, y: 46, width: 1360, height: 804 } })).resize(544).webp({ quality: 74 }).toFile(`src/shell/thumbs/${id}.webp`);
  await page.close();
};
for (let i = 0; i < ids.length; i += 4) await Promise.all(ids.slice(i, i + 4).map(shoot));
await browser.close();
console.log(`мініатюр: ${ids.length}`);
