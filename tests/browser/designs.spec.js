import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { designs } from '../../src/designs/registry.js';

const SIZES = [[360, 740], [768, 1024], [1440, 900]];

async function open(page, design, lang = 'uk') {
  const problems = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
  await page.goto(`?design=${design}&lang=${lang}`);
  await page.locator('#design .ob').waitFor();
  return problems;
}
// Прокручуємо сторінку, щоб спрацювали появи й підвантажились фото.
const scrollThrough = (page) => page.evaluate(async () => {
  for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
  scrollTo(0, 0);
});
// Елементи з текстом і кнопки, які вилазять за край екрана (крім стрічок, що гортаються, і торта, що крутиться).
const overflowing = (page) => page.evaluate(() => {
  const inScroller = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { if (p.id === 'design') return false; if (p.dataset.pan !== undefined) return true; const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  const out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`сторінка ${document.documentElement.scrollWidth} > ${innerWidth}`);
  for (const el of document.querySelectorAll('#design :is(h1,h2,h3,h4,p,a,button,label,input,dd,dt,li)')) {
    if (el.closest('[aria-hidden=true],.vh,[inert]') || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width && (r.right > innerWidth + 2 || r.left < -2) && !inScroller(el)) out.push(`${el.tagName}.${el.className} «${el.textContent.slice(0, 40)}» ${Math.round(r.left)}…${Math.round(r.right)}`);
  }
  return out.slice(0, 8);
});

// Самі літери заголовків, разом із намальованими окремо: рамка заголовка може влазити, а текст ні.
const cutHeadings = (page) => page.evaluate(() => {
  const out = [];
  for (const h of document.querySelectorAll('#design :is(h1,h2,h3)')) {
    if (h.closest('.vh') || !h.checkVisibility()) continue;
    const walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let left = Infinity; let right = -Infinity;
    while (walk.nextNode()) { if (!walk.currentNode.data.trim() || walk.currentNode.parentElement.closest('.vh')) continue; const range = document.createRange(); range.selectNodeContents(walk.currentNode); for (const r of range.getClientRects()) { left = Math.min(left, r.left); right = Math.max(right, r.right); } }
    if (right > innerWidth + 2 || left < -2) out.push(`${h.tagName} «${(h.getAttribute('aria-label') ?? h.textContent).slice(0, 30)}» ${Math.round(left)}…${Math.round(right)} із ${innerWidth}`);
  }
  return out;
});

// Перші шрифти в усіх видимих написах макета.
const usedFonts = (page) => page.evaluate(() => {
  const used = new Set(); const walk = document.createTreeWalker(document.querySelector('#design'), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const el = walk.currentNode.parentElement; if (walk.currentNode.data.trim() && !el.closest('.vh,.font-note,style,title')) used.add(getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').replace(/ Variable$/, '')); }
  return [...used].sort();
});

for (const { id, fonts } of designs) {
  test(`${id}: під версією названо саме ті шрифти, що на сторінці`, async ({ page }) => {
    await open(page, id);
    expect(await usedFonts(page)).toEqual(Object.keys(fonts).sort());
    await expect(page.locator('#design .font-note b')).toHaveText(Object.keys(fonts));
  });

  test(`${id}: кнопку замовлення видно без прокручування`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 680 });
    await open(page, id);
    await expect(page.locator('#design a[href="#order"]').first()).toBeInViewport({ ratio: 0.95 }); // у «Паперових вирізках» краї кнопки зрізані
  });

  test(`${id}: заголовки влазять трьома мовами`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' }); // без анімацій, щоб міряти кінцевий вигляд
    const cut = [];
    for (const lang of ['uk', 'en', 'sq']) {
      await open(page, id, lang);
      await page.evaluate(() => document.fonts.ready);
      for (const width of [360, 600, 768, 1024, 1440, 1920]) {
        await page.setViewportSize({ width, height: 860 });
        let found; // сторінка перебудовується не миттєво, тож вада рахується, лише якщо тримається
        for (let i = 0; i < 10; i++) { await page.waitForTimeout(100); found = await cutHeadings(page); if (!found.length) break; }
        cut.push(...found.map((c) => `${id} ${lang} ${width}: ${c}`));
      }
    }
    expect(cut).toEqual([]);
  });

  for (const [width, height] of SIZES) {
    test(`${id} ${width}px: без помилок і вилазів за край`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const problems = await open(page, id, width === 768 ? 'sq' : width === 360 ? 'uk' : 'en');
      await scrollThrough(page);
      expect(await overflowing(page)).toEqual([]);
      expect(problems).toEqual([]);
    });
  }

  test(`${id}: замовлення з конструктора до посилання`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, id);
    const pick = (v) => page.locator(`.ob .ob-opt[data-value="${v}"]`).click();
    const step = (s) => expect(page.locator('.ob')).toHaveAttribute('data-step', s);
    await pick('cake'); await step('variant');
    await pick('medovik'); await step('size');
    await pick('2'); await step('decor');
    await pick('flowers'); await step('inscription');
    await page.locator('.ob input[type=text]').fill('Марті 5');
    await page.locator('.ob-next').click(); await step('receive');
    await pick('delivery'); await step('when');
    await page.locator('.ob-options--dates .ob-opt').nth(2).click();
    await page.locator('.ob-options--times .ob-opt').nth(3).click();
    await page.locator('.ob-next').click(); await step('comment');
    await page.locator('.ob textarea').fill('Без горіхів');
    const href = await page.locator('.ob-send-main').first().getAttribute('href');
    const text = new URL(href).searchParams.get('text');
    for (const part of ['Торт', 'Медовик', '2 кг', 'Квіти', '«Марті 5»', 'Доставка по Дурресу', '11:00–12:00', 'Без горіхів', '4 600 ALL']) expect(text).toContain(part);
    await expect(page.locator('.ob-send-main').nth(1)).toHaveAttribute('href', /wa\.me\/380631360125/);
    await page.locator('.ob-copy').click();
    expect((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, '')).toBe(text);
  });

  test(`${id}: з каталогу начинок до конструктора`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, id);
    // Кожен дизайн позначає кнопку начинки data-filling, а кнопку замовлення — data-order.
    const filling = page.locator('[data-filling="tiramisu"]').first();
    await filling.scrollIntoViewIfNeeded();
    await filling.click();
    await page.locator('[data-order="tiramisu"]').first().click();
    await expect(page.locator('.ob-summary [data-line="filling"] dd')).toHaveText('Тірамісу');
    await expect(page.locator('.ob')).toHaveAttribute('data-step', 'size');
  });

  test(`${id}: доступність`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, id);
    await scrollThrough(page);
    const { violations } = await new AxeBuilder({ page }).include('#design').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 6).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`)).toEqual([]);
  });
}

// «Чорне золото»: шість варіантів блока начинок, доки не обрано один.
for (const block of [1, 2, 3, 4, 5, 6]) {
  test(`gold, блок начинок ${block}: розміри, мови, доступність`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, height, lang] of [[360, 740, 'uk'], [768, 1024, 'sq'], [1120, 800, 'uk'], [1440, 900, 'en']]) {
      await page.setViewportSize({ width, height });
      const problems = await open(page, `gold&block=${block}`, lang);
      await expect(page.locator(`.gd-fl--${block} [data-filling]`)).toHaveCount(48);
      await scrollThrough(page);
      expect([...await overflowing(page), ...await cutHeadings(page), ...problems], `${width} ${lang}`).toEqual([]);
    }
    const { violations } = await new AxeBuilder({ page }).include('#fillings').withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 6).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`)).toEqual([]);
  });

  test(`gold, блок начинок ${block}: фільтр, пошук і замовлення`, async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      await open(page, `gold&block=${block}`);
      const all = page.locator('#fillings [data-filling]');
      await page.locator('#fillings [data-tag="citrus"]').first().click();
      expect(await all.count()).toBeLessThan(48);
      await page.locator('#fillings [data-tag="all"]').click();
      await page.locator('#fillings input[type=search]').fill('немає такої');
      await expect(all).toHaveCount(0);
      await page.locator('.gd-none button').click();
      await expect(all).toHaveCount(48);
      // На торті, що крутиться, видно не всі шматки, тож потрібний спершу шукаємо.
      if (block === 4) await page.locator('#fillings input[type=search]').fill('тірамісу');
      await page.locator('[data-filling="tiramisu"]').click();
      await page.locator('#fillings [data-order="tiramisu"]').click();
      await expect(page.locator('.ob-summary [data-line="filling"] dd')).toHaveText('Тірамісу');
    }
  });
}

test('gold, торт, що крутиться: стрілки, клавіатура й вибір навмання', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'gold&block=4');
  const name = page.locator('.gw-text h3'); const picked = page.locator('.gw-ring [aria-pressed="true"]');
  await expect(name).toHaveText('Апельсинка в чорниці');
  await page.getByRole('button', { name: 'Наступний шматок' }).click();
  await expect(name).toHaveText('Банан полуниця');
  await picked.focus();
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  await expect(name).toHaveText('Апельсин чорниця');
  await expect(picked).toBeFocused();
  await page.getByRole('button', { name: 'Хай вирішить торт' }).click();
  await expect(name).not.toHaveText('Апельсин чорниця');
});

test('gold, шампанське: бульбашки не налазять одна на одну й на текст', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [390, 1120, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, 'gold&block=5');
    for (const act of [null, '[data-filling="truffle"]', '[data-tag="citrus"]']) {
      if (act) await page.locator(`#fillings ${act}`).click();
      const worst = () => page.evaluate(() => {
        const b = [...document.querySelectorAll('.gp-field li:not(.is-gone)')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, r.width / 2]; });
        const text = Math.max(0, ...(innerWidth > 1100 ? [...document.querySelectorAll('.gp-text, .gd-fl--5 .gd-filter')].map((e) => e.getBoundingClientRect().right) : []));
        return Math.max(...b.flatMap((p, i) => [text - (p[0] - p[2]), ...b.slice(i + 1).map((q) => p[2] + q[2] - Math.hypot(p[0] - q[0], p[1] - q[1]))]));
      });
      await expect.poll(worst, { message: `${width} ${act}` }).toBeLessThan(3);
    }
  }
});

test('панель «Усі дизайни» показує мініатюру кожного й відкриває вибраний', async ({ page }) => {
  await open(page, designs[0].id);
  await page.getByRole('button', { name: 'Усі дизайни' }).click();
  const dialog = page.getByRole('dialog', { name: 'Усі дизайни' });
  await expect(dialog.locator('li')).toHaveCount(designs.length);
  await expect.poll(() => dialog.locator('img').evaluateAll((all) => all.filter((i) => !i.naturalWidth).length)).toBe(0);
  const last = designs.at(-1).id;
  await dialog.locator('li button').last().click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(`#design[data-design="${last}"]`)).toBeVisible();
  expect(page.url()).toContain(`design=${last}`);
});
