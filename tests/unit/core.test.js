import { existsSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { business, cakeFillings, categories, decorStyles, filterFillings, getCategory, priceFrom, tagOrder } from '../../src/core/catalog.js';
import { availableDates, formatDate, todayIn } from '../../src/core/dates.js';
import { orderMessage, telegramLink, whatsappLink } from '../../src/core/message.js';
import { emptyOrder, estimate, fillingsFor, isComplete, missingSteps, sizesFor, stepsFor, update } from '../../src/core/order.js';
import { formatMoney, strings } from '../../src/core/strings.js';

const make = (...patches) => patches.reduce(update, emptyOrder);
const when = { receive: 'pickup', date: '2026-12-28', time: '10:00–11:00' };

describe('каталог', () => {
  test('48 начинок, у кожної є фото, група смаку й тексти трьома мовами', () => {
    expect(cakeFillings).toHaveLength(48);
    for (const f of cakeFillings) {
      expect(existsSync(`public/photos/${f.photo}-480.webp`), f.id).toBe(true);
      expect(existsSync(`public/photos/${f.photo}-940.webp`), f.id).toBe(true);
      expect(f.colors.length, f.id).toBeGreaterThanOrEqual(4);
      expect(f.tags.length, f.id).toBeGreaterThan(0);
      expect(f.tags.every((t) => tagOrder.includes(t)), f.id).toBe(true);
    }
  });
  test('усі назви й описи перекладено', () => {
    const texts = [];
    const visit = (o) => {
      if (!o || typeof o !== 'object') return;
      if (typeof o.uk === 'string') texts.push(o); else Object.values(o).forEach(visit);
    };
    visit([categories, decorStyles, business]);
    expect(texts.length).toBeGreaterThan(130);
    for (const x of texts) for (const l of ['uk', 'en', 'sq']) expect(x[l], `${l}: ${x.uk}`).toBeTruthy();
  });
  test('у словниках однакові ключі й підстановки', () => {
    const slots = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const l of ['en', 'sq']) {
      expect(Object.keys(strings[l]).sort()).toEqual(Object.keys(strings.uk).sort());
      for (const k of Object.keys(strings.uk)) expect(slots(strings[l][k]), `${l} ${k}`).toBe(slots(strings.uk[k]));
    }
  });
  test('пошук і фільтр', () => {
    expect(filterFillings(cakeFillings, { query: 'фісташ', lang: 'uk' }).map((f) => f.id)).toContain('pistachio_rasp');
    expect(filterFillings(cakeFillings, { query: 'nutella', lang: 'en' })).toEqual([]);
    for (const tag of tagOrder) expect(filterFillings(cakeFillings, { tag }).length).toBeGreaterThan(3);
  });
});

describe('ціни: лише підтверджені', () => {
  test('медовик, наполеон, бенто, сет', () => {
    expect(estimate(make({ category: 'cake' }, { variant: 'medovik' }, { size: 2 }))).toBe(4600);
    expect(estimate(make({ category: 'cake' }, { variant: 'napoleon' }, { size: 1.7 }))).toBe(3910);
    expect(estimate(make({ category: 'bento' }, { filling: 'snickers' }, { size: 0.6 }))).toBe(2200);
    expect(estimate(make({ category: 'bento' }, { size: 1 }))).toBe(3200);
    expect(estimate(make({ category: 'set' }))).toBe(3800);
  });
  test('для решти ціни немає, навіть якщо вона є в каталозі бота', () => {
    expect(estimate(make({ category: 'cake' }, { variant: 'biscuit' }, { filling: 'snickers' }, { size: 2 }))).toBeNull();
    expect(estimate(make({ category: 'cupcakes' }, { filling: 'red_velvet' }, { size: 6 }))).toBeNull();
    expect(estimate(make({ category: 'mousse' }, { variant: 'cube' }, { size: 8 }))).toBeNull();
    expect(priceFrom(getCategory('cake'))).toBeNull();
    expect(JSON.stringify(categories)).not.toMatch(/3303|3503|4003|1001|2002/);
  });
  test('запис суми', () => {
    expect(formatMoney(2300, 'uk')).toBe('2\u00a0300\u00a0ALL');
    expect(formatMoney(12500, 'en')).toBe('12,500\u00a0ALL');
  });
});

describe('правила замовлення', () => {
  test('найменша вага за видом', () => {
    const cake = getCategory('cake');
    expect(sizesFor(cake, 'biscuit').map((s) => s.value)).toEqual([2, 2.5, 3, 4, 5]);
    expect(sizesFor(cake, 'medovik')[0].value).toBe(1.5);
    expect(sizesFor(cake, 'napoleon')[0].value).toBe(1.7);
  });
  test('медовик і наполеон без кроку начинки', () => {
    expect(stepsFor(make({ category: 'cake', variant: 'medovik' }))).not.toContain('filling');
    expect(stepsFor(make({ category: 'cake', variant: 'biscuit' }))).toContain('filling');
  });
  test('зміна виду скидає несумісне', () => {
    const o = make({ category: 'cake', variant: 'biscuit' }, { filling: 'oreo' }, { size: 2 });
    expect(update(o, { variant: 'medovik' })).toMatchObject({ filling: null, size: 2 });
    const small = make({ category: 'cake', variant: 'medovik' }, { size: 1.5 });
    expect(update(small, { variant: 'biscuit' }).size).toBeNull();
    const cube = make({ category: 'mousse', variant: 'cube' }, { filling: 'cherry_choco' });
    expect(update(cube, { variant: 'heart' }).filling).toBeNull();
    expect(fillingsFor(getCategory('mousse'), 'heart').map((f) => f.id)).toEqual(['mango_passion', 'three_choco', 'pistachio_rasp']);
  });
  test('сет: спершу начинка, тоді смак капкейків, без кроку розміру', () => {
    expect(stepsFor(make({ category: 'set' })).slice(0, 4)).toEqual(['category', 'filling', 'variant', 'decor']);
  });
  test('фотодрук вимагає відповіді, з яким героєм', () => {
    const o = make({ category: 'bento' }, { filling: 'snickers' }, { size: 1 }, { decor: 'photo_print' }, when);
    expect(missingSteps(o)).toEqual(['decor']);
    expect(isComplete(update(o, { decorNote: 'Ельза' }))).toBe(true);
  });
  test('нова категорія скидає виріб, але лишає дату й спосіб отримання', () => {
    const o = make({ category: 'bento' }, { filling: 'snickers' }, when);
    expect(update(o, { category: 'cupcakes' })).toMatchObject({ filling: null, date: when.date, receive: 'pickup' });
  });
});

describe('дати', () => {
  test('від завтра до +30 днів за часом Тірани', () => {
    const now = new Date('2026-12-24T23:30:00Z'); // у Тірані вже 25-те
    expect(todayIn('Europe/Tirane', now)).toBe('2026-12-25');
    const list = availableDates(business, now);
    expect([list[0], list.at(-1), list.length]).toEqual(['2026-12-26', '2027-01-24', 30]);
  });
  test('запис дати', () => {
    expect(formatDate('2026-12-28', 'uk')).toBe('28 грудня (пн)');
    expect(formatDate('2026-12-28', 'en')).toBe('28 December (Mon)');
  });
});

describe('текст замовлення', () => {
  const o = make({ category: 'cake', variant: 'biscuit' }, { filling: 'pistachio_rasp' }, { size: 2.5 }, { decor: 'flowers' }, { inscription: 'Марті 5 & 1/2' }, when);
  test('українською', () => {
    expect(orderMessage(o, 'uk')).toBe([
      'Вітаю! Хочу замовити в «Ксютортик»:', '',
      '• Виріб: Торт', '• Вид: Бісквітний', '• Начинка: Фісташка малина', '• Вага: 2,5 кг', '• Декор: Квіти (за додаткову плату)',
      '• Напис: «Марті 5 & 1/2»', '• Отримання: Самовивіз', '• Дата й час: 28 грудня (пн), 10:00–11:00', '',
      'Орієнтовно: ціну уточнюйте',
    ].join('\n'));
  });
  test('іншою мовою назви дублюються українською', () => {
    const en = orderMessage(o, 'en');
    expect(en).toContain('• Filling: Pistachio Raspberry [Фісташка малина]');
    expect(en).toContain('Мова клієнта: англійська');
    expect(orderMessage(o, 'sq')).toContain('Fëstëk mjedër [Фісташка малина]');
  });
  test('посилання зберігають увесь текст', () => {
    const text = orderMessage(o, 'uk');
    for (const link of [telegramLink(text), whatsappLink(text)]) expect(new URL(link).searchParams.get('text')).toBe(text);
    expect(telegramLink(text)).toMatch(/^https:\/\/t\.me\/KsySom\?text=/);
    expect(whatsappLink(text)).toMatch(/^https:\/\/wa\.me\/380631360125\?text=/);
  });
});
