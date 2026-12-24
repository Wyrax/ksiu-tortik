import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm, useSeen } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, soft } from './Flavours.jsx';

const words = {
  back: { uk: 'Попередній шматок', en: 'Previous slice', sq: 'Feta e mëparshme' }, next: { uk: 'Наступний шматок', en: 'Next slice', sq: 'Feta tjetër' },
  stuck: { uk: 'Не можете обрати?', en: 'Can’t choose?', sq: 'Nuk vendosni dot?' }, luck: { uk: 'Хай вирішить торт', en: 'Let the cake decide', sq: 'Le të vendosë torta' },
};
const Cream = () => <svg className="gw-cream" viewBox="0 0 60 44" aria-hidden="true"><path d="M3 42C-2 28 12 27 14 20c2-9 11-8 16-18 5 10 14 9 16 18 2 7 16 8 11 22Z" fill="#fffdf8" /><path d="M8 38c4-9 18-10 38-12M15 24c8-1 18-2 26-7M22 41c8-7 20-8 34-8" fill="none" stroke="#dcb75a" strokeWidth="2.4" strokeLinecap="round" /></svg>;
const mod = (a, n) => ((a % n) + n) % n;

/** Варіант 4: величезний торт, розрізаний на 48. Його крутять пальцем, мишею, стрілками або навмання; шматок угорі вискакує й показує розріз. */
export function CakeWheel({ f, pick, setId }) {
  const { x } = useApp(); const calm = useCalm(); const [box, near] = useSeen({ rootMargin: '700px 0px' });
  const { list } = f; const n = list.length; const round = n === cakeFillings.length;
  const ring = useRef(null); const pos = useRef(0); const raf = useRef(0); const [now, setNow] = useState(0); const [moving, setMoving] = useState(false);
  const place = (p) => { pos.current = round ? p : Math.min(n - 0.6, Math.max(-0.4, p)); ring.current.style.setProperty('--pos', pos.current); setNow(mod(Math.round(pos.current), n)); };
  const settle = () => { setMoving(false); setId(list[mod(Math.round(pos.current), n)].id); };
  const go = (to, ms = 480) => {
    cancelAnimationFrame(raf.current); const goal = round ? Math.round(to) : Math.min(n - 1, Math.max(0, Math.round(to)));
    if (calm || Math.abs(goal - pos.current) < 0.01) { place(goal); settle(); return; }
    const from = pos.current; const start = performance.now(); setMoving(true);
    const run = (t) => { const k = Math.min(1, Math.max(0, (t - start) / ms)); place(from + (goal - from) * (1 - (1 - k) ** 3)); if (k < 1) raf.current = requestAnimationFrame(run); else settle(); };
    raf.current = requestAnimationFrame(run);
  };
  const near1 = (i) => { if (!round) return i; const d = mod(i - pos.current, n); return pos.current + (d > n / 2 ? d - n : d); };
  useEffect(() => { cancelAnimationFrame(raf.current); if (!n) return undefined; const i = Math.max(0, list.findIndex((c) => c.id === pick.id)); place(i); settle(); return () => cancelAnimationFrame(raf.current); }, [list]);

  const drag = (e) => {
    if (e.button || n < 2) return; const from = e.clientX; const start = pos.current; const width = ring.current.firstChild.offsetWidth; let far = false; let last = from; let speed = 0;
    const move = (m) => { if (!far && Math.abs(m.clientX - from) > 6) { far = true; cancelAnimationFrame(raf.current); setMoving(true); } if (!far) return; speed = speed * 0.6 + (m.clientX - last) * 0.4; last = m.clientX; place(start - (m.clientX - from) / width); };
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
    const up = () => { for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, up); removeEventListener('pointermove', move); if (!far) return; addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 0); go(pos.current - (speed * 9) / width, 620); };
    addEventListener('pointermove', move); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up);
  };
  const keys = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const to = Math.round(pos.current) + d; if (!round && (to < 0 || to >= n)) return; go(to, 260); ring.current.children[mod(to, n)].firstChild.focus({ preventScroll: true }); };
  const luck = () => { const i = mod(now + 1 + Math.floor(Math.random() * (n - 1)), n); go(round ? near1(i) + n : i, 2600); };
  const arrow = (d) => <button key={d} type="button" className="gw-arrow" aria-label={x(words[d < 0 ? 'back' : 'next'])} title={x(words[d < 0 ? 'back' : 'next'])} onClick={() => go(Math.round(pos.current) + d, 320)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d < 0 ? 'M15 4 7 12l8 8' : 'm9 4 8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>;
  return (
    <div className="gw" ref={box} hidden={!n}>
      <Picked f={pick} className="gw-text" />
      <div className={`gw-slice${moving ? ' is-in' : ''}`}><Cream /><Cream /><Cream /><span key={pick.id}><Photo id={pick.id} alt={x(pick.title)} sizes="(max-width: 1100px) 320px, 460px" eager={near} /></span></div>
      <div className="gw-luck"><p>{x(words.stuck)}</p><button type="button" className="gd-btn" disabled={n < 2} onClick={luck}>{x(words.luck)}</button></div>
      <div className="gw-stage" onPointerDown={drag} data-pan>
        <i className="gw-board" />
        <ul className="gw-ring" ref={ring} onKeyDown={keys}>{list.map((c, i) => (
          <li key={c.id} style={{ '--i': i }} className={i === now ? `is-now${moving ? '' : ' is-out'}` : ''}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} tabIndex={i === now ? 0 : -1} onClick={() => go(near1(i))}>
            <span className="gw-photo" style={{ background: c.colors[0] }}><Photo id={c.id} sizes="190px" eager={near} /></span><span className="gw-name">{soft(x(c.title))}</span></button><Cream /></li>))}</ul>
        <div className="gw-arrows">{arrow(-1)}{arrow(1)}</div>
      </div>
    </div>
  );
}
