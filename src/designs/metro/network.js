// Схема: 6 ліній = 6 смакових груп, 48 станцій = 48 начинок.
// Кожна станція стоїть на лінії своєї головної групи, а пересадки лежать там, де начинка справді належить обом.
import { cakeFillings } from '../../core/catalog.js';

export const W = 1600, H = 1000;
export const lines = {
  nuts: { color: '#00843d', ink: '#fff', points: [[90, 100], [400, 100], [1010, 710], [1010, 875], [1075, 940], [1510, 940]] },
  fruit: { color: '#ff7a00', ink: '#000', points: [[800, 810], [800, 115], [855, 60], [1200, 60]] },
  citrus: { color: '#ffc800', ink: '#000', points: [[180, 870], [180, 790], [260, 710], [1330, 710], [1430, 810], [1430, 850]] },
  coffee: { color: '#0072ce', ink: '#fff', points: [[650, 650], [980, 320]] },
  berry: { color: '#e4003a', ink: '#fff', ring: true, points: [[550, 190], [1050, 190], [1180, 320], [1180, 680], [1050, 810], [550, 810], [420, 680], [420, 320]] },
  choco: { color: '#7b3f1d', ink: '#fff', points: [[70, 500], [1450, 500]] },
};
// [x, y, підпис: n|s|e|w]
const at = {
  raffaello: [110, 100, 's'], bear_north: [300, 100, 's'], pistachio_rasp: [520, 220, 'w'], pear_peanut: [645, 345, 'w'], snickers: [905, 605, 'e'], cheese_hazelnut: [1010, 710, 'ne'],
  poppy_walnut: [1010, 810, 'se'], ladys_caprice: [1155, 940, 'n'], carrot: [1290, 940, 'n'], white_snickers: [1480, 940, 'n'],
  kiwi: [800, 190, 'ne'], peach: [930, 60, 's'], fruit_mix: [1170, 60, 's'], apricot: [800, 262, 'e'], pear_blueberry: [800, 345, 'e is-tight'], banana_boom: [800, 500, 'hub'], cheese_cherry_peach: [800, 645, 'e'], banana_straw: [800, 810, 's'],
  poppy_delight: [180, 850, 'e'], orange_in_blueberry: [300, 710, 'n'], poppy_lemon: [450, 710, 'sw'], mint_lemon: [580, 710, 's'], mega_lemon: [800, 710, 'sw'], custard_orange: [905, 710, 's'], orange_blueberry: [1150, 710, 'se'], lemon_cherry: [1310, 710, 'n'],
  tiramisu: [665, 635, 'w'], oreo: [725, 575, 'w'], coffee_pear: [890, 410, 'e'], caramel_banana: [970, 330, 'e'],
  rainbow: [660, 190, 'n'], red_velvet: [990, 190, 'n'], orbit: [1115, 255, 'e'], mint_straw: [1180, 370, 'e'], blueberry: [1180, 610, 'e'], spinach: [905, 810, 's'], berry_cheesecake: [690, 810, 's'], vanilla_plombir: [580, 810, 's'], berry_lemon: [420, 600, 'w'], raspberry_tender: [420, 390, 'w'],
  choco_plombir: [90, 500, 's'], choco_condensed: [205, 500, 'n'], custard_choco: [315, 500, 's'], drunken_cherry: [420, 500, 'nw'], truffle: [570, 500, 'n'], choco_peanut: [1030, 500, 's'], black_forest: [1180, 500, 'ne'], fruity: [1390, 500, 's'],
};
const main = (f) => f.tags[0];
/** Усі лінії, що проходять через станцію на схемі. */
function through([x, y]) {
  return Object.entries(lines).filter(([, l]) => {
    const p = l.ring ? [...l.points, l.points[0]] : l.points;
    return p.slice(1).some(([x2, y2], i) => {
      const [x1, y1] = p[i]; const len = Math.hypot(x2 - x1, y2 - y1); const t = ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / len ** 2;
      return t >= -0.001 && t <= 1.001 && Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / len < 6;
    });
  }).map(([id]) => id);
}
export const stations = cakeFillings.map((f) => { const p = at[f.id]; const on = through(p); return { ...f, x: p[0], y: p[1], side: p[2], line: main(f), on: [main(f), ...on.filter((l) => l !== main(f))] }; });

/** Порядок станцій уздовж лінії. */
const along = (id) => {
  const l = lines[id]; const p = l.ring ? [...l.points, l.points[0]] : l.points;
  const dist = (s) => { let run = 0; let best = [Infinity, 0]; for (let i = 1; i < p.length; i++) { const [x1, y1] = p[i - 1], [x2, y2] = p[i]; const len = Math.hypot(x2 - x1, y2 - y1); const t = Math.max(0, Math.min(1, ((s.x - x1) * (x2 - x1) + (s.y - y1) * (y2 - y1)) / len ** 2)); const d = Math.hypot(s.x - x1 - t * (x2 - x1), s.y - y1 - t * (y2 - y1)); if (d < best[0]) best = [d, run + t * len]; run += len; } return best[1]; };
  return stations.filter((s) => s.on.includes(id)).map((s) => [dist(s), s]).sort((a, b) => a[0] - b[0]);
};
export const route = Object.fromEntries(Object.keys(lines).map((id) => [id, along(id)]));

/** Лінія зі згладженими поворотами. */
export function linePath({ points: p, ring }) {
  const r = 46; const n = p.length; const cut = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const k = Math.min(r, d / 2) / d; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const bend = (i) => { const c = p[i]; const a = cut(c, p[(i - 1 + n) % n]); const b = cut(c, p[(i + 1) % n]); return `L${a}Q${c} ${b}`; };
  if (ring) { const start = cut(p[0], p[1]); return `M${start}${p.slice(1).map((_, i) => bend(i + 1)).join('')}${bend(0)}Z`; }
  return `M${p[0]}${p.slice(1, -1).map((_, i) => bend(i + 1)).join('')}L${p[n - 1]}`;
}
