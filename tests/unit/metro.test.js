import { expect, test } from 'vitest';
import { lines, route, stations } from '../../src/designs/metro/network.js';

test('метро: кожна начинка стоїть на своїй лінії, а пересадки справжні', () => {
  expect(stations).toHaveLength(48);
  for (const s of stations) for (const l of s.on) expect(s.tags, `${s.id} на лінії ${l}`).toContain(l);
  // Станція справді лежить на шляху своєї головної лінії.
  for (const s of stations) { const p = lines[s.line].ring ? [...lines[s.line].points, lines[s.line].points[0]] : lines[s.line].points; const off = Math.min(...p.slice(1).map(([x2, y2], i) => { const [x1, y1] = p[i]; const len2 = (x2 - x1) ** 2 + (y2 - y1) ** 2; const t = Math.max(0, Math.min(1, ((s.x - x1) * (x2 - x1) + (s.y - y1) * (y2 - y1)) / len2)); return Math.hypot(s.x - x1 - t * (x2 - x1), s.y - y1 - t * (y2 - y1)); })); expect(off, s.id).toBeLessThan(8); }
  expect(Object.values(route).every((r) => r.length >= 4)).toBe(true);
});
