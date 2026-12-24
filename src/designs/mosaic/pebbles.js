// Галькова мозаїка на canvas: будь-яке зображення перекладається камінцями.
export const STONE = { ground: '#20272d', ivory: '#f0e7d4', ochre: '#dba03c', rust: '#bd4a2c', teal: '#3f9a99', olive: '#8c9549', pink: '#e2a28c', wine: '#7d2433', brown: '#6e4527' };

const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };

/** Розкладає камінці в шаховому порядку з невеликим безладом і бере колір із data. */
export function lay(data, w, h, cell, seed = 7) {
  const r = rnd(seed); const out = []; const dy = cell * 0.88; let row = 0;
  for (let y = dy / 2; y < h + dy / 2; y += dy, row++) for (let x = (row % 2 ? cell : cell / 2); x < w + cell / 2; x += cell) {
    const px = x + (r() - 0.5) * cell * 0.26, py = y + (r() - 0.5) * cell * 0.24;
    const i = (Math.min(h - 1, Math.max(0, py | 0)) * w + Math.min(w - 1, Math.max(0, px | 0))) * 4; const k = 0.88 + r() * 0.24;
    out.push({ x: px, y: py, a: r() * 3.14, rx: cell * (0.5 + r() * 0.07), ry: cell * (0.4 + r() * 0.08), c: `rgb(${Math.min(255, data[i] * k) | 0} ${Math.min(255, data[i + 1] * k) | 0} ${Math.min(255, data[i + 2] * k) | 0})`, dx: 0, dy: 0 });
  }
  return out;
}
export function stone(c, p) {
  c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x + p.dx, p.y + p.dy, p.rx, p.ry, p.a, 0, 6.2832); c.fill();
}
export function fit(canvas, w, h) { const k = Math.min(devicePixelRatio || 1, 2); canvas.width = w * k; canvas.height = h * k; const c = canvas.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); return c; }
export function sheet(w, h) { const o = document.createElement('canvas'); o.width = w; o.height = h; return [o, o.getContext('2d', { willReadFrequently: true })]; }

/* ── Картина головного екрана ── */
function border(c, w, y, s, flip) { // ромби між двома смугами
  c.save(); c.translate(0, y); if (flip) c.scale(1, -1); c.fillStyle = STONE.ivory; c.fillRect(0, s * 1.02, w, s * 0.3);
  const n = Math.round(w / (s * 1.7)); const step = w / n; const q = s * 0.44; const colors = [STONE.ivory, STONE.rust, STONE.ochre];
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * step; c.fillStyle = colors[i % 3]; c.beginPath(); c.moveTo(x - step * 0.36, s * 0.46); c.lineTo(x, s * 0.46 - q); c.lineTo(x + step * 0.36, s * 0.46); c.lineTo(x, s * 0.46 + q); c.fill(); }
  c.restore();
}
function scroll(c, x, y, s, dir) { // пагін із завитками, квітками й ягодами
  c.save(); c.translate(x, y); c.scale(dir * s, s); c.lineCap = 'round';
  const line = (col, wd, f) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); f(); c.stroke(); };
  line(STONE.olive, 15, () => { c.moveTo(0, 60); c.bezierCurveTo(90, 60, 110, -110, 210, -100); c.bezierCurveTo(300, -90, 300, 50, 205, 40); c.bezierCurveTo(140, 30, 160, -50, 215, -34); });
  line(STONE.olive, 13, () => { c.moveTo(262, 20); c.bezierCurveTo(330, 110, 440, 100, 440, 10); c.bezierCurveTo(440, -70, 340, -60, 352, 8); c.bezierCurveTo(358, 36, 396, 34, 398, 8); });
  line(STONE.olive, 11, () => { c.moveTo(70, 22); c.bezierCurveTo(60, -50, 10, -60, 14, -110); });
  const leaf = (lx, ly, a, l, col = STONE.olive) => { c.save(); c.translate(lx, ly); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); c.fill(); c.restore(); };
  leaf(118, -52, -2.5, 66); leaf(208, -100, -1.2, 62, STONE.teal); leaf(292, -40, -0.2, 64); leaf(310, 74, 1.9, 58, STONE.teal); leaf(440, 40, 0.5, 62); leaf(405, -52, -1, 56); leaf(40, -30, 2.9, 50, STONE.teal); leaf(150, 24, 1.6, 52);
  const flower = (fx, fy, q, col) => { for (let i = 0; i < 6; i++) { c.save(); c.translate(fx, fy); c.rotate(i * 1.047); c.fillStyle = col; c.beginPath(); c.ellipse(q * 0.72, 0, q * 0.52, q * 0.36, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = STONE.ochre; c.beginPath(); c.arc(fx, fy, q * 0.4, 0, 7); c.fill(); };
  flower(222, -16, 38, STONE.pink); flower(376, 6, 32, STONE.rust); flower(12, -124, 34, STONE.ivory);
  const berry = (bx, by, q, col = STONE.wine) => { c.fillStyle = col; c.beginPath(); c.arc(bx, by, q, 0, 7); c.fill(); }; berry(330, -88, 17, STONE.rust); berry(362, -106, 14, STONE.rust); berry(110, 104, 16, STONE.pink); berry(140, 118, 13, STONE.rust); berry(480, -20, 14, STONE.pink);
  c.restore();
}
function cake(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const r = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(a, b, w, h); };
  c.fillStyle = STONE.ochre; c.beginPath(); c.ellipse(0, 172, 210, 24, 0, 0, 7); c.fill(); r(STONE.ochre, -20, 172, 40, 40); c.beginPath(); c.ellipse(0, 216, 86, 15, 0, 0, 7); c.fill();
  [[STONE.ivory, 20], [STONE.ochre, 26], [STONE.ivory, 17], [STONE.wine, 20], [STONE.ivory, 17], [STONE.ochre, 26], [STONE.rust, 19], [STONE.ochre, 26]].reduce((yy, [col, h]) => { r(col, -150, yy, 300, h); return yy + h; }, 0);
  c.fillStyle = STONE.pink; c.beginPath(); c.moveTo(-164, 14); c.quadraticCurveTo(-160, -44, 0, -46); c.quadraticCurveTo(160, -44, 164, 14); for (let i = 0; i < 7; i++) { const x0 = 164 - i * 47; const d = [40, 62, 36, 58, 34, 66, 42][i]; c.bezierCurveTo(x0, d, x0 - 47, d, x0 - 47, 14); } c.fill();
  for (const [bx, by, q] of [[-86, -46, 25], [0, -60, 32], [86, -46, 25]]) { c.fillStyle = STONE.rust; c.beginPath(); c.arc(bx, by, q, 0, 7); c.fill(); c.fillStyle = STONE.ivory; c.beginPath(); c.arc(bx - q * 0.34, by - q * 0.36, q * 0.26, 0, 7); c.fill(); }
  c.strokeStyle = STONE.olive; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -88); c.quadraticCurveTo(6, -124, 40, -132); c.stroke();
  c.restore();
}
export function paintHero(c, w, h, words, small) {
  c.fillStyle = STONE.ground; c.fillRect(0, 0, w, h); const s = small ? 26 : Math.min(46, h * 0.056); border(c, w, 4, s, false); border(c, w, h - 4, s, true);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let size; const lines = small ? words : [words.join('')];
  const fam = "'Forum', serif"; c.font = `100px ${fam}`; const wide = Math.max(...lines.map((l) => c.measureText(l).width)); size = Math.min((w * (small ? 0.84 : 0.9)) / wide * 100, h * (small ? 0.2 : 0.36)); c.font = `${size}px ${fam}`;
  let y = small ? s * 1.9 + size * 0.74 : s * 1.75 + size * 0.8; lines.forEach((l) => { c.strokeStyle = STONE.ivory; c.lineWidth = size * 0.062; c.strokeText(l, w / 2, y); c.fillStyle = STONE.ivory; c.fillText(l, w / 2, y); y += size * 0.86; });
  const top = y - size * 0.86 + size * 0.1; const room = h - s * 1.8 - top; const k = small ? Math.min(w / 480, room / 420) : Math.min(1.25, room / 400); const cy = top + room * 0.5;
  if (!small) { const gap = 190 * k; for (const d of [-1, 1]) scroll(c, w / 2 + d * gap, cy + 40 * k, Math.min(k * 1.05, (w / 2 - gap - 30) / 500), d); } else for (const d of [-1, 1]) scroll(c, w / 2 + d * 90 * k, cy + 30 * k, k * 0.62, d);
  cake(c, w / 2, cy - 42 * k, k);
}
