// План міста: шість вулиць, на кожній будинки зі спільним смаком.
import { cakeFillings, tagOrder } from '../../core/catalog.js';
import { P } from './Town.jsx';

export const STREETS = {
  choco: { uk: 'вулиця Шоколадна', en: 'Chocolate Street', sq: 'Rruga e Çokollatës' }, berry: { uk: 'вулиця Ягідна', en: 'Berry Street', sq: 'Rruga e Manave' }, fruit: { uk: 'вулиця Фруктова', en: 'Fruit Street', sq: 'Rruga e Frutave' },
  citrus: { uk: 'вулиця Цитрусова', en: 'Citrus Street', sq: 'Rruga e Agrumeve' }, nuts: { uk: 'вулиця Горіхова', en: 'Nut Street', sq: 'Rruga e Arrave' }, coffee: { uk: 'вулиця Кавова', en: 'Coffee Street', sq: 'Rruga e Kafesë' },
};
const STEP = 88, SIDE = 122, BLOCK = 236, TAIL = 350;
const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

/** Адреси: непарні номери з одного боку, парні з іншого. */
export const streets = tagOrder.filter((tag) => STREETS[tag]).map((tag, j) => ({ tag, j, homes: cakeFillings.filter((f) => f.tags[0] === tag).map((f, i) => ({ f, n: i + 1, x: (i >> 1) * STEP, y: j * BLOCK + (i % 2) * SIDE })) }));
export const homes = streets.flatMap((s) => s.homes.map((h) => ({ ...h, tag: s.tag })));
const cols = Math.max(...streets.map((s) => Math.ceil(s.homes.length / 2)));
const house = ({ f, x, y, tag }) => { const h = hash(f.id); return { t: 'house', key: f.id, x, y, tag, colors: f.colors, seed: h % 9, round: h % 3 === 1, fh: 12.5 + (h % 5) * 1.7 }; };
export const mapItems = [...homes.map(house),
  ...streets.flatMap(({ homes: list, j }) => Array.from({ length: cols * 2 - list.length }, (_, k) => { const i = list.length + k; return { t: 'tree', x: (i >> 1) * STEP + 30, y: j * BLOCK + (i % 2) * SIDE + 30, k: i * 3 + j }; })),
  ...streets.flatMap(({ j }) => Array.from({ length: cols + 1 }, (_, i) => ({ t: 'tree', x: i * STEP - 14, y: j * BLOCK + SIDE + 88, k: i * 5 + j * 2 }))),
  { t: 'van', x: -40, y: BLOCK + 78, to: cols * STEP + TAIL - 50, dur: 15 }, { t: 'van', x: -40, y: BLOCK * 4 + 78, to: cols * STEP + TAIL - 50, dur: 19 }];
export const mapRoads = (x) => [{ x0: -118, x1: -72, y0: -40, y1: BLOCK * 6 - 40 }, ...streets.map(({ tag, j }) => ({ x0: -96, x1: cols * STEP + TAIL, y0: j * BLOCK + 68, y1: j * BLOCK + 112, at: cols * STEP + 118, name: x(STREETS[tag]).toUpperCase() }))];
export const mapView = (() => { const [l] = P(-118, BLOCK * 6 - 40), [r] = P(cols * STEP + TAIL, 68), [, b] = P(cols * STEP + TAIL, BLOCK * 6 - 100); return `${l - 30} -120 ${r - l + 60} ${b + 150}`; })();

/** Місто на головному екрані: заповнює весь простір під літерами. */
export const heroItems = (() => {
  const out = [];
  for (let j = -7; j < 8; j++) for (let i = -14; i < 32; i++) for (const side of [0, 1]) {
    const x = i * STEP, y = j * BLOCK + side * SIDE; const [X, Y] = P(x, y); if (X < -90 || X > 1530 || Y < 86 || Y > 760) continue; const h = Math.imul(hash(`${side}/${j + 9}/${i + 20}`), 2654435761) >>> 9;
    if (i % 6 === 0 || h % 9 === 0) out.push({ t: 'tree', x: x + 20, y: y + 26, k: h % 11 }, { t: 'tree', x: x + 52, y: y + 40, k: (h >>> 3) % 11 }); else out.push({ ...house(homes[h % 48]), x, y, key: `${i}/${j}/${side}` });
  }
  for (const [j, dur] of [[-1, 17], [-2, 22], [0, 15]]) { const y = j * BLOCK + 78; out.push({ t: 'van', x: 200 - y, y, to: 1640 - y, dur }); }
  return out;
})();
export const heroRoads = Array.from({ length: 9 }, (_, k) => (k - 4) * BLOCK).map((y) => ({ x0: 190 - y, x1: 1640 - y, y0: y + 68, y1: y + 112 }));
