import { useEffect, useRef, useState } from 'react';
import { photoSrc } from '../../core/catalog.js';
import { useCalm } from '../../core/hooks.js';
import { STONE, fit, lay, paintHero, sheet, stone } from './pebbles.js';

/** Велика мозаїка: викладається камінець за камінцем від центру, а під курсором камінці розступаються. */
export function HeroMosaic({ words }) {
  const ref = useRef(null); const calm = useCalm();
  useEffect(() => {
    const cv = ref.current; const host = cv.parentElement; let stop = () => {}; let dead = false;
    const build = () => {
      stop(); const w = Math.round(host.clientWidth), h = Math.round(host.clientHeight); if (!w || !h) return; const small = w < 760; const cell = small ? 5.6 : Math.max(8, Math.min(12, w / 150));
      const [o, oc] = sheet(w, h); paintHero(oc, w, h, words, small); const list = lay(oc.getImageData(0, 0, w, h).data, w, h, cell); const c = fit(cv, w, h);
      if (calm) { list.forEach((p) => stone(c, p)); return; }
      const cx = w / 2, cy = h * 0.42; const order = list.map((p) => [Math.hypot((p.x - cx) * 0.7, p.y - cy) + (Math.sin(p.x * 0.9) + Math.cos(p.y * 1.3)) * 60, p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
      let i = 0; let raf; const t0 = performance.now(); let done = false;
      const G = 40; const cols = Math.ceil(w / G) + 1; const grid = []; for (const p of list) (grid[((p.y / G) | 0) * cols + ((p.x / G) | 0)] ??= []).push(p);
      const mouse = { x: -999, y: -999, on: false }; const live = new Set(); const R = 92;
      const near = (x, y, r) => { const out = []; for (let gy = Math.max(0, ((y - r) / G) | 0); gy <= (y + r) / G; gy++) for (let gx = Math.max(0, ((x - r) / G) | 0); gx <= Math.min(cols - 1, (x + r) / G); gx++) if (grid[gy * cols + gx]) out.push(...grid[gy * cols + gx]); return out; };
      const frame = (t) => {
        if (!done) { const to = Math.min(order.length, ((t - t0) / 1900) ** 1.5 * order.length); for (; i < to; i++) stone(c, order[i]); if (i >= order.length) done = true; raf = requestAnimationFrame(frame); return; }
        if (mouse.on) for (const p of near(mouse.x, mouse.y, R)) if (Math.hypot(p.x - mouse.x, p.y - mouse.y) < R) live.add(p);
        let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
        for (const p of live) {
          const d = Math.hypot(p.x - mouse.x, p.y - mouse.y) || 1; const f = mouse.on && d < R ? (1 - d / R) ** 1.4 * 46 : 0; const tx = ((p.x - mouse.x) / d) * f, ty = ((p.y - mouse.y) / d) * f; p.dx += (tx - p.dx) * 0.22; p.dy += (ty - p.dy) * 0.22;
          x0 = Math.min(x0, p.x - 60); y0 = Math.min(y0, p.y - 60); x1 = Math.max(x1, p.x + 60); y1 = Math.max(y1, p.y + 60); if (!f && Math.abs(p.dx) + Math.abs(p.dy) < 0.15) { p.dx = p.dy = 0; live.delete(p); }
        }
        if (x1 > 0) { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.clearRect(x0, y0, x1 - x0, y1 - y0); const mid = [(x0 + x1) / 2, (y0 + y1) / 2]; for (const p of near(...mid, Math.max(x1 - x0, y1 - y0) / 2 + 20)) stone(c, p); c.restore(); }
        raf = live.size || mouse.on ? requestAnimationFrame(frame) : 0;
      };
      const move = (e) => { if (e.pointerType === 'touch') return; const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true; raf ||= requestAnimationFrame(frame); }; const leave = () => { mouse.on = false; };
      host.addEventListener('pointermove', move); host.addEventListener('pointerleave', leave); raf = requestAnimationFrame(frame);
      stop = () => { cancelAnimationFrame(raf); host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave); };
    };
    let size = ''; let timer; const ro = new ResizeObserver(() => { const s = `${host.clientWidth}x${Math.round(host.clientHeight / 60)}`; if (s === size) return; size = s; clearTimeout(timer); timer = setTimeout(() => !dead && document.fonts.load("100px 'Forum'", words.join('')).then(() => !dead && build()), 60); });
    ro.observe(host); return () => { dead = true; stop(); ro.disconnect(); clearTimeout(timer); };
  }, [calm, words.join()]);
  return <canvas ref={ref} aria-hidden="true" />;
}

/** Мала мозаїка: з фото (id) або з векторної ілюстрації всередині children. */
export function Tile({ id, cell = 6, ground = STONE.ground, children, className = '' }) {
  const box = useRef(null); const [seen, setSeen] = useState(false);
  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '240px' }); io.observe(box.current); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!seen) return; let dead = false; const el = box.current; const cv = el.querySelector('canvas'); const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight); if (!w) return;
    const img = new Image(); const svg = el.querySelector('svg');
    img.onload = () => {
      if (dead) return; const [, oc] = sheet(w, h); oc.fillStyle = ground; oc.fillRect(0, 0, w, h);
      const k = svg ? Math.min(w / img.width, h / img.height) * 0.92 : Math.max(w / img.width, h / img.height); oc.imageSmoothingQuality = 'high'; oc.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k);
      const c = fit(cv, w, h); lay(oc.getImageData(0, 0, w, h).data, w, h, cell, (id ?? 'x').length * 131 + w).forEach((p) => stone(c, p));
    };
    if (svg) { const css = getComputedStyle(el); const v = svg.viewBox.baseVal; const s = svg.outerHTML.replace(/var\((--a-[\w]+)(?:,\s*([^()]*))?\)/g, (_, n, d) => css.getPropertyValue(n).trim() || d || 'none').replace('<svg', `<svg width="${v.width * 3}" height="${v.height * 3}"${svg.outerHTML.includes('xmlns=') ? '' : ' xmlns="http://www.w3.org/2000/svg"'}`); img.src = `data:image/svg+xml,${encodeURIComponent(s)}`; } else img.src = photoSrc(id, 480);
    return () => { dead = true; };
  }, [seen, id, ground]);
  return <span className={`mz-tile ${className}`} ref={box} aria-hidden="true"><canvas />{children}</span>;
}
