// Вишивка хрестиком на canvas. Сітка — це звичайні пікселі { w, h, data }, кожен непрозорий піксель стає хрестиком.
import { useEffect, useRef, useState } from 'react';
import { Art } from '../../core/Art.jsx';
import { useCalm, useSeen } from '../../core/hooks.js';

const tiles = new Map();
const shade = (r, g, b, k) => `rgb(${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v * k + (k > 1 ? (k - 1) * 90 : 0))))).join(' ')})`;

/** Один хрестик потрібного кольору й розміру (з кешу). */
function tile(r, g, b, size) {
  const key = `${r},${g},${b},${size}`;
  if (tiles.has(key)) return tiles.get(key);
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size) + 1;
  const x = c.getContext('2d'); const p = size * 0.17, q = size - p;
  x.lineCap = 'round'; x.lineWidth = size * 0.36;
  const line = (color, x1, y1, x2, y2, w = 1) => { x.strokeStyle = color; x.lineWidth = size * 0.36 * w; x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke(); };
  line(shade(r, g, b, 0.72), p, p, q, q);
  line(shade(r, g, b, 0.6), p, q + size * 0.05, q, p + size * 0.05);
  line(shade(r, g, b, 1), p, q, q, p, 0.86);
  if (size > 5) line(shade(r, g, b, 1.28), p + size * 0.08, q - size * 0.14, q - size * 0.14, p + size * 0.08, 0.2);
  if (tiles.size > 6000) tiles.clear();
  tiles.set(key, c);
  return c;
}

const snap = (v, step) => Math.min(255, Math.round(v / step) * step);

export function paint(canvas, grid, progress = 1, step = 1) {
  const g = canvas.getContext('2d');
  const size = canvas.width / grid.w;
  g.clearRect(0, 0, canvas.width, canvas.height);
  const total = grid.w * grid.h; const upTo = Math.floor(total * progress);
  // Вишиваємо навскіс, як веде голка: спершу лівий верхній кут.
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
    if (progress < 1 && ((x / grid.w) * 0.6 + (y / grid.h) * 0.4) * total > upTo) continue;
    const i = (y * grid.w + x) * 4;
    if (grid.data[i + 3] < 128) continue;
    g.drawImage(tile(snap(grid.data[i], step), snap(grid.data[i + 1], step), snap(grid.data[i + 2], step), size), x * size, y * size);
  }
}

/** Canvas, що вишивається, коли з'являється на екрані. make() повертає сітку або Promise із нею. */
export function Stitched({ make, deps = [], w, h, className = '', duration = 1300, label }) {
  const [box, seen] = useSeen();
  const calm = useCalm();
  const grid = useRef(null);
  useEffect(() => {
    if (!seen) return;
    let raf = 0, dead = false;
    const el = box.current;
    const fit = () => { const k = Math.min(2, devicePixelRatio || 1); el.width = Math.max(1, Math.round((el.clientWidth * k) / w)) * w; el.height = (el.width / w) * h; };
    const ro = new ResizeObserver(() => { if (grid.current && !raf) { fit(); paint(el, grid.current); } });
    Promise.resolve(make()).then((made) => {
      if (dead || !made) return;
      grid.current = made; fit();
      const t0 = performance.now(); const time = calm ? 1 : duration;
      const tick = (t) => { const p = Math.min(1, (t - t0) / time); paint(el, made, p); raf = p < 1 ? requestAnimationFrame(tick) : 0; };
      raf = requestAnimationFrame(tick);
      ro.observe(el);
    });
    return () => { dead = true; cancelAnimationFrame(raf); ro.disconnect(); };
  }, [seen, calm, ...deps]);
  return <canvas ref={box} className={className} style={{ aspectRatio: `${w} / ${h}` }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} />;
}

function rasterize(draw, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  draw(g);
  return { w, h, data: g.getImageData(0, 0, w, h).data };
}

/** Напис нитками. */
export async function textGrid(lines, w, h, size, color, font = "'Alegreya Sans'") {
  await document.fonts.load(`800 ${size}px ${font}`, lines.join(''));
  const grid = rasterize((g) => {
    // Довгий рядок зменшуємо, щоб напис ніколи не обрізався по краях.
    g.font = `800 ${size}px ${font}`;
    const wide = Math.max(...lines.map((s) => g.measureText(s).width));
    if (wide > w - 4) g.font = `800 ${Math.floor((size * (w - 4)) / wide)}px ${font}`;
    g.fillStyle = color; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
    lines.forEach((s, i) => g.fillText(s, w / 2, (h / lines.length) * (i + 0.76)));
  }, w, h);
  const [r, gr, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let i = 0; i < grid.data.length; i += 4) { const on = grid.data[i + 3] > 105; grid.data.set([r, gr, b, on ? 255 : 0], i); }
  return grid;
}

export const threads = {
  sponge: '#eab54f', cream: '#ffffff', jam: '#c81e5a', choco: '#5a2b2b', berry: '#5b2a86', leaf: '#2f9e6e', box: '#6fc8a8', honey: '#dd8a1c', shine: '#ffffff', line: '#0c5a4b', lw: '0',
};

/** Вишита ілюстрація з набору Art: малюнок зменшуємо до сітки й прошиваємо контур. */
export function StitchedArt({ kind, id, w = 56, className }) {
  const src = useRef(null);
  const h = Math.round(w * 0.8);
  const make = async () => {
    let svg = src.current.innerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    for (let i = 0; i < 4 && svg.includes('var('); i++) svg = svg.replace(/var\(--a-([\w]+)(?:,\s*[^()]*)?\)/g, (_, n) => threads[n]);
    const img = new Image();
    img.src = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    await img.decode();
    const grid = rasterize((g) => g.drawImage(img, 1, 1, w - 2, h - 2), w, h);
    outline(grid);
    return grid;
  };
  return <>
    <Stitched make={make} w={w} h={h} className={className} />
    <span ref={src} hidden><Art kind={kind} id={id} /></span>
  </>;
}
function outline(grid) {
  const { w, h, data } = grid; const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] >= 128;
  const edge = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) edge.push((y * w + x) * 4);
  for (const i of edge) data.set([12, 90, 75, 255], i);
}

/** Фото начинки, перетворене на вишивку. */
export function PhotoStitch({ img, w = 46, h = 34 }) {
  const ref = useRef(null);
  const [grid, setGrid] = useState(null);
  useEffect(() => {
    const el = img.current; if (!el) return;
    const run = () => setGrid(rasterize((g) => {
      const k = Math.max(w / el.naturalWidth, h / el.naturalHeight);
      g.imageSmoothingQuality = 'high'; g.filter = 'saturate(1.35) contrast(1.12)';
      g.drawImage(el, (w - el.naturalWidth * k) / 2, (h - el.naturalHeight * k) / 2, el.naturalWidth * k, el.naturalHeight * k);
    }, w, h));
    if (el.complete && el.naturalWidth) run(); else el.addEventListener('load', run, { once: true });
    return () => el.removeEventListener('load', run);
  }, []);
  useEffect(() => { if (grid) { ref.current.width = w * 9; ref.current.height = h * 9; paint(ref.current, grid, 1, 28); } }, [grid]);
  return <canvas ref={ref} className={`em-over${grid ? ' is-ready' : ''}`} aria-hidden="true" />;
}

// ── Орнаменти ──
const C = { g: [12, 90, 75], r: [200, 30, 90], y: [226, 158, 34], w: [255, 255, 255], v: [122, 78, 176] };
const motifs = {
  // ромби з ружами
  rose: { w: 26, h: 23, at(x, y) {
    if (y === 0 || y === 22) return x % 4 < 2 ? 'g' : 'r';
    if (y === 2 || y === 20) return 'g';
    const a = Math.abs(x - 13), b = Math.abs(y - 11), d = a + b, hi = Math.max(a, b), lo = Math.min(a, b);
    if (d === 0) return 'y';
    if (hi <= 6 && lo >= 1 && hi - lo <= 3 && hi - lo >= 0 && d >= 3) return hi === lo ? 'y' : 'r';
    if (d === 9 || d === 10) return b < 9 ? 'g' : null;
    const e = 13 - a + b; if (e <= 1) return 'r'; if (e === 3) return 'v';
    return null;
  } },
  // гілка калини
  vine: { w: 32, h: 17, at(x, y) {
    const mid = 8 + Math.round(3.4 * Math.sin((x / 32) * Math.PI * 2));
    if (y === mid) return 'g';
    const near = (cx, cy, r) => Math.hypot(x - cx, y - cy) <= r;
    for (const [cx, cy] of [[8, 5], [6, 7], [10, 7], [8, 8]]) if (near(cx, cy - 1, 1.1)) return cx === 8 && cy === 5 ? 'y' : 'r';
    for (const [cx, cy] of [[24, 12], [22, 10], [26, 10], [24, 9]]) if (near(cx, cy + 1, 1.1)) return cx === 24 && cy === 12 ? 'y' : 'r';
    const leaf = (cx, cy, s) => Math.abs(x - cx) + Math.abs(y - cy) * 1.4 <= 3.2 && (x - cx) * s + (y - cy) < 3;
    if (leaf(16, 12, 1) || leaf(1, 3, -1) || leaf(30, 13, 1) || leaf(15, 3, -1)) return 'g';
    return null;
  } },
  // шматочки торта й ягоди
  cakes: { w: 30, h: 17, at(x, y) {
    if (y === 0 || y === 16) return x % 2 ? 'g' : null;
    const u = x - 3;
    if (u >= 0 && u <= 12 && y >= 5 && y <= 13) {
      if (y <= 7) return u >= (7 - y) * 5 ? (y === 7 && u % 3 === 1 ? 'r' : 'w') : null;
      return y === 10 ? 'r' : y === 9 || y === 12 ? 'y' : 'w';
    }
    if ((u === 10 || u === 11) && (y === 3 || y === 4)) return 'r';
    const a = Math.abs(x - 22), b = Math.abs(y - 8);
    if (a + b === 0) return 'y'; if (a + b <= 2) return 'r'; if (a === b && a <= 4) return 'g'; if ((a === 0 || b === 0) && a + b <= 5) return 'v';
    return null;
  } },
};

export function Band({ motif, cell = 6, className = '' }) {
  const m = motifs[motif];
  const [url, setUrl] = useState(null);
  const [ref, seen] = useSeen();
  useEffect(() => {
    const data = new Uint8ClampedArray(m.w * m.h * 4);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const c = m.at(x, y); if (c) data.set([...C[c], 255], (y * m.w + x) * 4); }
    const c = document.createElement('canvas'); c.width = m.w * cell * 2; c.height = m.h * cell * 2;
    paint(c, { w: m.w, h: m.h, data });
    setUrl(c.toDataURL());
  }, [motif, cell]);
  return <div ref={ref} className={`em-band ${seen ? 'is-seen' : ''} ${className}`} aria-hidden="true" style={{ height: m.h * cell, backgroundImage: url && `url(${url})`, backgroundSize: `${m.w * cell}px ${m.h * cell}px` }} />;
}
