import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket, soft } from './Flavours.jsx';

const GAP = 5; const N = cakeFillings.length;
/** Один крок: бульбашки спливають, розштовхують одна одну й не заходять на текст. Повертає найбільший зсув. */
function step(all, { w, h, left }, keep = 0.84) {
  for (const b of all) { const vx = (b.x - b.px) * keep; const vy = (b.y - b.py) * keep; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy - 0.3; b.r += (b.goal - b.r) * 0.14; }
  for (let k = 0; k < 6; k += 1) {
    for (let i = 0; i < all.length; i += 1) for (let j = i + 1; j < all.length; j += 1) {
      const a = all[i]; const b = all[j]; const dx = b.x - a.x; const dy = b.y - a.y; const need = a.r + b.r + GAP; const d = Math.hypot(dx, dy) || 1;
      if (d < need) { const push = (need - d) / d; const s = b.r ** 2 / (a.r ** 2 + b.r ** 2); a.x -= dx * push * s; a.y -= dy * push * s; b.x += dx * push * (1 - s); b.y += dy * push * (1 - s); }
    }
    for (const b of all) { b.x = Math.min(w - b.r, Math.max(left + b.r, b.x)); b.y = Math.min(h * 1.4 - b.r, Math.max(b.r, b.y)); }
  }
  return Math.max(...all.map((b) => Math.hypot(b.x - b.px, b.y - b.py) + Math.abs(b.goal - b.r)));
}
const rnd = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };

/** Варіант 5: келих шампанського. Обрана бульбашка виростає й розсуває решту; фільтр лускає зайві, а ті, що лишилися, більшають. */
export function Bubbles({ f, pick, setId, compact }) {
  const { x } = useApp(); const calm = useCalm(); const field = useRef(null); const raf = useRef(0); const balls = useRef(null); const [size, setSize] = useState(null);
  const { list } = f; const here = new Set(list.map((c) => c.id));
  // Фільтр сховав обрану — виростає перша з тих, що лишилися.
  useEffect(() => { if (list.length && !here.has(pick.id)) setId(list[0].id); }, [list]);
  // Місце під бульбашки: ширина поля, а на комп'ютері ще й край тексту ліворуч від них.
  useLayoutEffect(() => {
    const read = () => {
      const me = field.current; const w = me.offsetWidth; // offset* не зважають на анімацію появи тексту
      const texts = compact ? [] : [...field.current.closest('section').querySelectorAll('.gd-fl-head, .gd-filter, .gp-text, .gd-none')];
      const left = Math.max(0, ...texts.map((q) => q.offsetLeft + q.offsetWidth - me.offsetLeft + 18)); const text = Math.max(0, ...texts.map((q) => q.offsetTop + q.offsetHeight - me.offsetTop));
      setSize((old) => { const next = { w, left, text }; return JSON.stringify(old) === JSON.stringify(next) ? old : next; });
    };
    read(); const ro = new ResizeObserver(read); ro.observe(field.current); for (const el of field.current.closest('section').querySelectorAll('.gd-fl-head, .gd-filter, .gp-text')) ro.observe(el); document.fonts?.ready.then(() => field.current && read());
    return () => ro.disconnect();
  }, [compact, list.length === 0]);
  const plan = (() => {
    if (!size) return null; const n = Math.max(1, list.length); const base = compact ? Math.max(47, Math.min(64, size.w * 0.127)) : Math.min(74, size.w * 0.0432);
    const r = base * Math.min(1.75, Math.sqrt(N / n) ** 0.9); const big = Math.max(r * 1.25, Math.min(size.w * 0.27, 190));
    return { r, big, h: Math.round(Math.max(size.text, big * 2 + 20, ((n - 1) * r * r + big * big) * Math.PI / (compact ? 0.72 : 0.745) / (size.w - size.left))) };
  })();
  // Верхні бульбашки лежать над нижніми, тож підпис унизу кульки ніколи не ховається за сусідкою.
  // Дна в келиха немає: якщо бульбашкам затісно, він підростає разом із ними.
  const show = () => { const low = Math.ceil(Math.max(plan.h, ...balls.current.filter((b) => b.on).map((b) => b.y + b.r + 6))); if (Math.abs(low - parseFloat(field.current.style.height)) > 1) field.current.style.height = `${low}px`; for (const b of balls.current) { b.el.style.zIndex = Math.max(1, Math.round((3000 - b.y) / 24)); b.el.style.transform = `translate(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px)`; const d = `${(b.r * 2).toFixed(1)}px`; if (b.d !== d) { b.d = d; b.el.style.width = d; b.el.style.height = d; } } };
  const key = plan && JSON.stringify([size, plan.h, list.map((c) => c.id), pick.id]);
  useEffect(() => {
    if (!plan) return undefined; const first = !balls.current; const { w, left: x0 } = size; const { h } = plan; const at = (k) => x0 + (w - x0) * k;
    balls.current ??= cakeFillings.map((c, i) => { const p = c.id === pick.id ? { x: at(0.6), y: plan.big } : { x: at(0.05 + 0.9 * rnd(i)), y: h * rnd(i + 90) }; return { id: c.id, ...p, px: p.x, py: p.y, r: plan.r, on: true }; });
    balls.current.forEach((b, i) => {
      b.el = field.current.children[i]; const on = here.has(b.id); b.goal = b.id === pick.id ? plan.big : plan.r;
      if (on && !b.on) { b.x = at(0.1 + 0.8 * rnd(i + 7)); b.y = h - 10 - rnd(i) * 60; b.px = b.x; b.py = b.y; b.r = 12; } b.on = on;
    });
    const all = balls.current.filter((b) => b.on); const world = { w, h, left: x0 };
    if (first || calm) { for (const b of all) b.r = b.goal; for (let k = 0; k < 420; k += 1) step(all, world); for (const b of all) { b.px = b.x; b.py = b.y; } show(); return undefined; }
    // Перші дві секунди рухаються жваво, далі швидко заспокоюються, щоб у них легко було влучити.
    let k = 0; const run = () => { const m = step(all, world, k < 110 ? 0.84 : 0.4); show(); k += 1; if (k < 260 && (m > 0.34 || k < 50)) raf.current = requestAnimationFrame(run); };
    raf.current = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf.current);
  }, [key, calm]);
  return (
    <>
      {!compact && <Picked f={pick} className="gp-text" />}
      <div className="gp-glass" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${rnd(i + 200) * 98}%`, '--s': `${6 + rnd(i + 300) * 16}px`, animationDelay: `${-rnd(i + 400) * 14}s`, animationDuration: `${9 + rnd(i + 500) * 9}s` }} />)}</div>
      <ul className="gp-field" ref={field} style={{ height: plan?.h }}>{cakeFillings.map((c, i) => { const ball = <span className="gp-ball" style={{ background: c.colors[0], animationDelay: `${-rnd(i) * 7}s` }}><Photo id={c.id} sizes={c.id === pick.id ? '400px' : '210px'} /></span>; return here.has(c.id)
        ? <li key={c.id} className={c.id === pick.id ? 'is-big' : ''}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => setId(c.id)}>{ball}<span className="gp-name">{soft(x(c.title))}</span></button></li>
        : <li key={c.id} className="is-gone" aria-hidden="true">{ball}</li>; })}</ul>
      {compact && <Pocket f={pick} />}
    </>
  );
}
