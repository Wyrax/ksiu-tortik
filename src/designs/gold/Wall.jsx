import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm, useSeen } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, soft } from './Flavours.jsx';

// Парна кількість рядків: кожен другий зсунутий на пів плитки, і шов між кінцем та початком стіни має збігтися.
const COLS = 8; const ROWS = Math.ceil(cakeFillings.length / COLS / 2) * 2;
const wrap = (d, size) => ((((d + size / 2) % size) + size) % size) - size / 2;
const sides = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/** Варіант 12: безкрая стіна великих фото. Її тягнуть у будь-який бік; що стало в золоту рамку, те й обрано. Відфільтровані начинки повторюються, тож краю немає ніколи. */
export function Wall({ f, pick, setId, compact }) {
  const { x } = useApp(); const calm = useCalm(); const [box, near] = useSeen({ rootMargin: '700px 0px' }); const { list } = f; const n = list.length;
  const wall = useRef(null); const pos = useRef({ x: 0, y: 0 }); const raf = useRef(0); const aim = useRef(null); const [size, setSize] = useState(null);
  // main — по одній плитці на начинку, найближчій до рамки; решта — її повтори, сховані від клавіатури й читачів екрана.
  const [{ now, main }, setSpot] = useState({ now: 0, main: new Set() });
  const slots = useMemo(() => (n ? Array.from({ length: COLS * ROWS }, (_, i) => list[(i + Math.floor(i / n) * 3) % n]) : []), [list]);
  useLayoutEffect(() => { const el = box.current.firstChild; const read = () => setSize((s) => (s?.w === el.clientWidth && s?.h === el.clientHeight ? s : { w: el.clientWidth, h: el.clientHeight })); read(); const ro = new ResizeObserver(read); ro.observe(el); return () => ro.disconnect(); }, []);
  const sx = compact ? 226 : 368; const sy = compact ? 170 : 266; const endlessX = size && COLS * sx >= size.w + sx; const endlessY = size && ROWS * sy >= size.h + sy;
  const spot = (i) => { const r = Math.floor(i / COLS); return { x: ((i % COLS) + (r % 2) / 2) * sx, y: r * sy }; };
  const off = (i, at = pos.current) => { const s = spot(i); const dx = s.x - at.x; const dy = s.y - at.y; return [endlessX ? wrap(dx, COLS * sx) : dx, endlessY ? wrap(dy, ROWS * sy) : dy]; };
  const closest = (tx = 0, ty = 0) => { let best = 0; let far = Infinity; slots.forEach((_, i) => { const [dx, dy] = off(i); const d = Math.hypot(dx - tx, dy - ty); if (d < far) { far = d; best = i; } }); return best; };
  const settle = (i) => { const at = spot(i); const by = new Map(); slots.forEach((c, k) => { const d = Math.hypot(...off(k, at)); if (d < (by.get(c.id)?.d ?? Infinity)) by.set(c.id, { d, k }); }); setSpot({ now: i, main: new Set([...by.values()].map((v) => v.k)) }); };
  const draw = (px, py) => {
    pos.current = { x: px, y: py }; const li = wall.current.children;
    slots.forEach((_, i) => { const [dx, dy] = off(i); const k = Math.min(1, Math.hypot(dx / (size.w * 0.62), dy / (size.h * 0.8))); li[i].style.transform = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(1 - 0.17 * k * k).toFixed(3)})`; });
  };
  const go = (i, ms = 520) => {
    cancelAnimationFrame(raf.current); const [dx, dy] = off(i); const a = { ...pos.current }; settle(i); const end = () => { draw(a.x + dx, a.y + dy); setId(slots[i].id); };
    if (calm || Math.hypot(dx, dy) < 1) { end(); return; } const start = performance.now();
    const run = (t) => { const k = Math.min(1, Math.max(0, (t - start) / ms)); const e = 1 - (1 - k) ** 3; if (k < 1) { draw(a.x + dx * e, a.y + dy * e); raf.current = requestAnimationFrame(run); } else end(); };
    raf.current = requestAnimationFrame(run);
  };
  useLayoutEffect(() => { if (!n || !size) return undefined; const i = Math.max(0, slots.findIndex((c) => c.id === pick.id)); const s = spot(i); draw(s.x, s.y); settle(i); if (slots[i].id !== pick.id) setId(slots[i].id); return () => cancelAnimationFrame(raf.current); }, [slots, size, compact]);
  useEffect(() => { if (aim.current === null) return; wall.current.children[aim.current]?.firstChild.focus({ preventScroll: true }); aim.current = null; }, [main]);
  const drag = (e) => {
    if (e.button || !n) return; const from = [e.clientX, e.clientY]; const a = { ...pos.current }; const free = e.pointerType === 'mouse' ? 1 : 0; let far = false; let last = from; let v = [0, 0];
    const move = (m) => { if (!far && Math.hypot(m.clientX - from[0], m.clientY - from[1]) > 6) { far = true; cancelAnimationFrame(raf.current); } if (!far) return; v = [v[0] * 0.6 + (m.clientX - last[0]) * 0.4, v[1] * 0.6 + (m.clientY - last[1]) * 0.4]; last = [m.clientX, m.clientY]; draw(a.x - (m.clientX - from[0]), a.y - (m.clientY - from[1]) * free); };
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
    const up = () => { for (const q of ['pointerup', 'pointercancel']) removeEventListener(q, up); removeEventListener('pointermove', move); if (!far) return; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 0); if (wall.current.contains(document.activeElement)) document.activeElement.blur(); go(closest(-v[0] * 10, -v[1] * 10 * free), 620); };
    addEventListener('pointermove', move); for (const q of ['pointerup', 'pointercancel']) addEventListener(q, up);
  };
  const keys = (e) => {
    const d = sides[e.key]; if (!d) return; e.preventDefault(); let best = -1; let far = Infinity;
    slots.forEach((_, i) => { const [dx, dy] = off(i); const along = dx * d[0] + dy * d[1]; const aside = Math.abs(dx * d[1]) + Math.abs(dy * d[0]); if (along > 20 && along + aside * 2 < far) { far = along + aside * 2; best = i; } });
    if (best >= 0) { aim.current = best; go(best, 280); }
  };
  return (
    <div className="gv" ref={box}>
      <div className="gv-stage" onPointerDown={drag} data-pan>
        <ul ref={wall} onKeyDown={keys}>{slots.map((c, i) => { const real = main.has(i); return <li key={i} aria-hidden={real ? undefined : true}><button type="button" data-filling={real ? c.id : undefined} aria-pressed={real ? c.id === pick.id : undefined} tabIndex={i === now ? 0 : -1} style={{ background: c.colors[0] }} onClick={() => go(i)}><Photo id={c.id} sizes="(max-width: 1100px) 220px, 360px" eager={near} /><span>{soft(x(c.title))}</span></button></li>; })}</ul>
        {n > 0 && <i className="gv-frame" />}
      </div>
      {n > 0 && <Picked f={pick} className="gv-card" />}
    </div>
  );
}
