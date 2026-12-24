// «cake.bmp»: піксельний торт домальовується сам, рядок за рядком.
import { useEffect, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

export const PALETTE = ['#000000', '#7b3f1d', '#d8002c', '#ff8fb8', '#ffd96a', '#f0a63a', '#ffffff', '#00807a', '#0a8a2a', '#2a2ad0', '#c000c0', '#c0c0c0'];
const W = 40, H = 34;
const grid = (() => {
  const g = Array.from({ length: H }, () => Array(W).fill(null)); const put = (x, y, c) => { if (g[y]?.[x] !== undefined) g[y][x] = c; };
  const layers = { 14: 'f0a63a', 15: 'ffd96a', 16: 'ffd96a', 17: 'f0a63a', 18: 'ffffff', 19: 'd8002c', 20: 'ffffff', 21: 'f0a63a', 22: 'ffd96a', 23: 'ffd96a', 24: 'f0a63a', 25: 'ffffff', 26: '7b3f1d', 27: 'ffffff', 28: 'f0a63a', 29: 'ffd96a' };
  for (let y = 10; y < 30; y++) for (let x = 6; x < 34; x++) put(x, y, `#${y < 13 ? (x > 28 ? 'ff8fb8' : 'ffc4da') : layers[y] ?? 'ffc4da'}`);
  [3, 1, 2, 4, 2, 1, 3].forEach((d, i) => { for (let x = 6 + i * 4; x < 10 + i * 4; x++) for (let y = 13; y < 13 + d - (x % 4 === 1 || x % 4 === 2 ? 0 : 1); y++) put(x, y, x > 28 ? '#ff8fb8' : '#ffc4da'); });
  for (let x = 8; x < 27; x += 6) put(x, 11, '#fff'), put(x + 1, 11, '#fff');
  for (const [cx, k] of [[12, 0], [20, 1], [28, 0]]) { const y0 = 6 - k; for (let y = 0; y < 5; y++) for (let x = -2; x < 3; x++) if (Math.abs(x) + Math.abs(y - 2) < 4) put(cx + x, y0 + y, '#d8002c'); put(cx - 1, y0 + 1, '#fff'); for (let s = 1; s < 4; s++) put(cx + (s > 1 ? 1 : 0), y0 - s, '#0a8a2a'); }
  for (let x = 2; x < 38; x++) { put(x, 31, '#c0c0c0'); if (x > 4 && x < 35) put(x, 32, '#808080'); }
  const out = g.map((r) => [...r]); // чорний контур навколо всього намальованого
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!g[y][x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a])) out[y][x] = '#000';
  return out;
})();

export function Paint() {
  const ref = useRef(null); const calm = useCalm();
  useEffect(() => {
    const c = ref.current.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, W, H);
    const dots = grid.flatMap((r, y) => r.map((v, x) => v && [x, y, v]).filter(Boolean)); let i = 0;
    const draw = (n) => { for (; n-- && i < dots.length; i++) { c.fillStyle = dots[i][2]; c.fillRect(dots[i][0], dots[i][1], 1, 1); } };
    if (calm) { draw(Infinity); return; }
    const id = setInterval(() => { draw(9); if (i >= dots.length) clearInterval(id); }, 22); return () => clearInterval(id);
  }, [calm]);
  return <div className="os-paint" aria-hidden="true"><canvas ref={ref} width={W} height={H} /><p>{PALETTE.map((c) => <i key={c} style={{ background: c }} />)}</p></div>;
}
