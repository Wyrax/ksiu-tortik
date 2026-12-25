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
  await page.evaluate(() => document.fonts.ready);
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

// «Чорне золото»: дванадцять варіантів блока начинок, доки не обрано один.
for (const block of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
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
      // На торті, дискокулі та стіні видно не всі начинки, тож потрібну спершу шукаємо.
      if ([4, 8, 12].includes(block)) await page.locator('#fillings input[type=search]').fill('тірамісу');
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

test('gold, глянець: гортання куточками й зі змісту', async ({ page }) => {
  await open(page, 'gold&block=7');
  const name = page.locator('.gm-mag > .gm-story h3');
  await page.getByRole('button', { name: 'Гортати далі' }).click();
  await expect(name).toHaveText('Банан полуниця');
  await page.getByRole('button', { name: 'Гортати назад' }).click();
  await expect(name).toHaveText('Апельсинка в чорниці');
  await page.locator('.gm-list [data-filling="snickers"]').click();
  await expect(name).toHaveText('Снікерс');
  await expect(page.locator('.gm-leaf')).toHaveCount(0);
  await expect(page.locator('.gm-mag')).toBeInViewport({ ratio: 0.5 });
});

test('gold, дискокуля: крутиться мишею, а Tab повертає дзеркальце до людини', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'gold&block=8');
  const stage = page.locator('.gk-stage'); await stage.scrollIntoViewIfNeeded();
  const turn = () => page.locator('.gk-ball').getAttribute('style'); const before = await turn();
  const r = await stage.boundingBox(); const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 240, y, { steps: 8 }); await page.mouse.up();
  expect(await turn()).not.toBe(before);
  await expect(page.locator('.gk-text h3')).toHaveText('Апельсинка в чорниці');
  // Під будь-яким кутом курсор влучає в кожне дзеркальце, що дивиться на глядача.
  const missed = () => page.evaluate(() => [...document.querySelectorAll('.gk-ball li:has(button)')].filter((li) => { const m = new DOMMatrix(getComputedStyle(li).transform); if (m.m33 < 0.75) return false; const q = li.getBoundingClientRect(); const hit = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2); return hit && !li.contains(hit); }).length);
  for (const [rx, ry] of [[-46, -90], [0, 0], [46, 90], [-46, 180], [20, 270], [0, 35]]) {
    await page.locator('.gk-ball').evaluate((e, [a, b]) => { e.style.setProperty('--rx', `${a}deg`); e.style.setProperty('--ry', `${b}deg`); }, [rx, ry]);
    await expect.poll(missed, { message: `${rx} ${ry}` }).toBe(0);
  }
  await page.locator('.gk-ball [data-filling]').first().focus();
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    const seen = () => page.evaluate(() => { const b = document.activeElement; const q = b.getBoundingClientRect(); return document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2)?.closest('button') === b; });
    await expect.poll(seen, { message: `дзеркальце ${i}` }).toBe(true);
  }
});

test('gold, пасьянс: кожну карту видно й можна натиснути, навмання дає іншу', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [390, 1120, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, 'gold&block=9');
    await expect(page.locator('.gs-pile')).toHaveCount(6);
    const hidden = await page.locator('.gs-pile [data-filling]').evaluateAll((all) => all.filter((b) => { b.scrollIntoView({ block: 'center' }); const q = b.getBoundingClientRect(); return document.elementFromPoint(q.x + q.width / 2, q.y + 20) !== b; }).map((b) => b.dataset.filling));
    expect(hidden, `${width}`).toEqual([]);
  }
  await page.getByRole('button', { name: 'Витягнути навмання' }).click();
  await expect(page.locator('.gs-text h3')).not.toHaveText('Апельсинка в чорниці');
});

test('gold, поцілунки: обрані губи розкриваються там, де їх торкнулися', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 'gold&block=10');
  for (const id of ['tiramisu', 'peach', 'apricot']) {
    await page.locator(`.gz [data-filling="${id}"]`).click();
    await expect(page.locator(`.gz .is-open [data-filling="${id}"]`)).toBeInViewport({ ratio: 0.9 });
  }
});

test('gold, від А до Я: слова за абеткою обраної мови', async ({ page }) => {
  for (const [lang, first, last] of [['uk', 'Абрикоска', 'Ягода лимон'], ['en', null, null], ['sq', null, null]]) {
    await open(page, 'gold&block=11', lang);
    const all = await page.locator('.gt-words button').allTextContents();
    const bare = (s) => s.replace(/['’]/g, '');
    expect(all).toEqual([...all].sort((a, b) => new Intl.Collator(lang).compare(bare(a), bare(b))));
    if (first) expect([all[0], all.at(-1)]).toEqual([first, last]);
  }
});

test('gold, безкрая стіна: у рамці завжди обрана начинка', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const problems = await open(page, 'gold&block=12');
  const stage = page.locator('.gv-stage'); const toStage = () => stage.evaluate((e) => e.scrollIntoView({ block: 'center' }));
  const framed = () => page.evaluate(() => { const q = document.querySelector('.gv-frame').getBoundingClientRect(); const b = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2).closest('button'); return [b.dataset.filling, b.getAttribute('aria-pressed')]; });
  for (const tag of ['all', 'coffee', 'berry']) {
    await page.locator(`#fillings [data-tag="${tag}"]`).click(); await toStage();
    // Рамка тримає обране; зсув стіни доходить до екрана на наступному кадрі, тому чекаємо.
    const held = (message) => expect.poll(async () => (await framed())[1], { message }).toBe('true');
    const r = await stage.boundingBox(); await held(tag); const [was] = await framed();
    await page.mouse.move(r.x + 800, r.y + 300); await page.mouse.down(); await page.mouse.move(r.x + 400, r.y + 480, { steps: 8 }); await page.mouse.up();
    await expect.poll(async () => (await framed())[0]).not.toBe(was); await held(`${tag}: потягнули`);
    await page.locator('.gv-stage [tabindex="0"]').focus();
    for (const key of ['ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
      const [from] = await framed(); await page.keyboard.press(key);
      await expect.poll(async () => (await framed())[0], { message: `${tag}: ${key}` }).not.toBe(from); await held(`${tag}: ${key}`);
      await expect(page.locator(`.gv-stage [data-filling="${(await framed())[0]}"]`)).toBeFocused();
    }
  }
  expect(problems).toEqual([]);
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
