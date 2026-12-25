import { useEffect, useRef } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm, useSeen } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, soft } from './Flavours.jsx';

// Обертається кожне дзеркальце, а не список: якби сам список став до глядача ребром, браузер перестав би пропускати кліки.
// П'ять поясів дзеркалець: разом рівно 48. Кожне — трапеція, бо до полюсів пояс вужчає.
const rad = Math.PI / 180; const HALF = 13.6;
const belt = (lat, n, shift) => Array.from({ length: n }, (_, i) => {
  const wide = Math.cos(Math.max(0, Math.abs(lat) - HALF) * rad); const thin = Math.cos((Math.abs(lat) + HALF) * rad); const cut = lat ? ((1 - thin / wide) / 2) * 100 : 0; const lon = (i * 360) / n + shift;
  const p = lat >= 0 ? `${cut}% 0, ${100 - cut}% 0, 100% 100%, 0 100%` : `0 0, 100% 0, ${100 - cut}% 100%, ${cut}% 100%`;
  return { lat, lon, style: { width: `calc(var(--R) * ${(2 * Math.tan((Math.PI / n)) * wide * 0.965).toFixed(4)})`, height: `calc(var(--R) * ${(2 * Math.tan(HALF * rad)).toFixed(4)})`, clipPath: `polygon(${p})`, transform: `translate(-50%, -50%) rotateX(var(--rx)) rotateY(calc(var(--ry) + ${lon.toFixed(2)}deg)) rotateX(${lat}deg) translateZ(var(--R))` } };
});
const spots = [belt(56, 6, 30), belt(28, 11, 0), belt(0, 14, 0), belt(-28, 11, 16), belt(-56, 6, 0)].flat();
const caps = [82, -82].flatMap((lat) => belt(lat, 5, 0).map((s) => ({ ...s, style: { ...s.style, clipPath: undefined, width: 'calc(var(--R) * 0.3)', height: 'calc(var(--R) * 0.3)' } })));
// Відблиски на стінах: що далі від кулі, то більші й витягнутіші.
const glints = Array.from({ length: 84 }, (_, i) => { const r = 120 + ((i * 137) % 331); return { r, turn: (i * 137.5) % 360, w: 9 + r / 26, h: 7 + r / 48, c: [0, 1, 0, 2, 0, 3][i % 6] }; });
const tints = ['#fff', '#fff2a6', '#ff8fca', '#9cc8ff'];

/** Варіант 8: дискокуля. Кожне дзеркальце — начинка; кулю крутять мишею чи пальцем, а фільтр лишає зайві дзеркальця порожніми. */
export function DiscoBall({ f, pick, setId }) {
  const { x } = useApp(); const calm = useCalm(); const [box, near] = useSeen({ rootMargin: '700px 0px' }); const { list } = f; const here = new Set(list.map((c) => c.id));
  const ball = useRef(null); const at = useRef({ x: 0, y: 0 }); const raf = useRef(0); const first = useRef(true);
  const face = (rx, ry) => { at.current = { x: Math.min(62, Math.max(-62, rx)), y: ry }; ball.current.style.setProperty('--rx', `${at.current.x.toFixed(2)}deg`); ball.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`); };
  const go = (rx, ry, ms = 800) => {
    cancelAnimationFrame(raf.current); const a = { ...at.current }; if (calm) { face(rx, ry); return; } const start = performance.now();
    const run = (t) => { const k = Math.min(1, Math.max(0, (t - start) / ms)); const e = 1 - (1 - k) ** 3; face(a.x + (rx - a.x) * e, a.y + (ry - a.y) * e); if (k < 1) raf.current = requestAnimationFrame(run); };
    raf.current = requestAnimationFrame(run);
  };
  const show = (id, ms) => { const s = spots[cakeFillings.findIndex((c) => c.id === id)]; const turn = ((((-s.lon - at.current.y) % 360) + 540) % 360) - 180; go(-s.lat * 0.82, at.current.y + turn, ms); };
  useEffect(() => { if (!list.length) return undefined; const id = here.has(pick.id) ? pick.id : list[0].id; if (id !== pick.id) setId(id); show(id, first.current ? 1 : 800); first.current = false; return () => cancelAnimationFrame(raf.current); }, [list]);
  // Поки сторінку гортають, куля потроху обертається.
  useEffect(() => {
    if (calm) return undefined; let last = scrollY; let ask = 0;
    const run = () => { ask = 0; const d = scrollY - last; last = scrollY; const r = box.current?.getBoundingClientRect(); if (r && r.top < innerHeight && r.bottom > 0 && Math.abs(d) < 400) { cancelAnimationFrame(raf.current); face(at.current.x, at.current.y + d * 0.03); } };
    const on = () => { ask ||= requestAnimationFrame(run); }; addEventListener('scroll', on, { passive: true }); return () => { cancelAnimationFrame(ask); removeEventListener('scroll', on); };
  }, [calm]);
  const drag = (e) => {
    if (e.button) return; const from = [e.clientX, e.clientY]; const a = { ...at.current }; const k = 62 / (ball.current.offsetWidth / 2 || 300); let far = false; let last = from[0]; let speed = 0;
    const move = (m) => { if (!far && Math.hypot(m.clientX - from[0], m.clientY - from[1]) > 6) { far = true; cancelAnimationFrame(raf.current); } if (!far) return; speed = speed * 0.6 + (m.clientX - last) * 0.4; last = m.clientX; face(a.x - (e.pointerType === 'mouse' ? (m.clientY - from[1]) * k : 0), a.y + (m.clientX - from[0]) * k); };
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
    const up = () => { for (const q of ['pointerup', 'pointercancel']) removeEventListener(q, up); removeEventListener('pointermove', move); if (!far) return; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 0); if (Math.abs(speed) > 1) go(at.current.x, at.current.y + speed * 9 * k, 1100); };
    addEventListener('pointermove', move); for (const q of ['pointerup', 'pointercancel']) addEventListener(q, up);
  };
  return (
    <div className="gk" ref={box}>
      <div className="gk-stage" onPointerDown={drag} data-pan>
        <svg className="gk-lights" viewBox="-450 -450 900 900" aria-hidden="true"><defs>{tints.map((c, i) => <radialGradient key={c} id={`gk-tint-${i}`}><stop offset="0.25" stopColor={c} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}</defs>{glints.map((g, i) => <ellipse key={i} cx={g.r} rx={g.w} ry={g.h} fill={`url(#gk-tint-${g.c})`} transform={`rotate(${g.turn})`} />)}</svg><i className="gk-cord" /><i className="gk-core" />
        <ul className="gk-ball" ref={ball}>
          {cakeFillings.map((c, i) => (here.has(c.id)
            ? <li key={c.id} style={spots[i].style}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} style={{ background: c.colors[0] }} onFocus={(e) => e.currentTarget.matches(':focus-visible') && show(c.id, 400)} onClick={() => { setId(c.id); show(c.id); }}><Photo id={c.id} sizes="260px" eager={near} /><span>{soft(x(c.title))}</span></button></li>
            : <li key={c.id} className="gk-blank" aria-hidden="true" style={{ ...spots[i].style, '--t': `${(i * 47) % 360}deg` }} />))}
          {caps.map((s, i) => <li key={i} className="gk-blank" aria-hidden="true" style={{ ...s.style, '--t': `${i * 63}deg` }} />)}
        </ul>
      </div>
      <div className="gk-view"><div className="gk-shot" key={pick.id}><Photo id={pick.id} alt={x(pick.title)} sizes="(max-width: 1100px) 92vw, 560px" eager={near} /></div><Picked f={pick} className="gk-text" /></div>
    </div>
  );
}
