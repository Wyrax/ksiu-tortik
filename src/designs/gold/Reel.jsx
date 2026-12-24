import { useEffect, useMemo, useRef } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { useCalm } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked } from './Flavours.jsx';

const words = { back: { uk: 'Перемотати назад', en: 'Rewind', sq: 'Ktheje mbrapsht' }, next: { uk: 'Перемотати вперед', en: 'Fast forward', sq: 'Kaloje përpara' } };

/** Варіант 1: екран із кольоровим кадром і золоті стрічки під ним. Стрічки їдуть разом зі сторінкою, їх можна тягнути й перемотувати. */
export function Reel({ f, pick, setId }) {
  const { x } = useApp(); const calm = useCalm(); const box = useRef(null); const screen = useRef(null);
  const rows = useMemo(() => { const n = f.list.length > 24 ? 3 : f.list.length > 8 ? 2 : 1; const per = Math.ceil(f.list.length / n); return Array.from({ length: n }, (_, i) => f.list.slice(i * per, i * per + per)).filter((r) => r.length); }, [f.list]);
  const strips = () => [...box.current.querySelectorAll('.gf-strip')];
  useEffect(() => {
    strips().forEach((s, i) => { s.scrollLeft = i % 2 ? s.scrollWidth * 0.2 : 0; });
    if (calm) return;
    let last = scrollY; let raf = 0;
    const run = () => { raf = 0; const d = scrollY - last; last = scrollY; const r = strips()[0]?.getBoundingClientRect(); if (r && r.top < innerHeight && r.bottom > -600) strips().forEach((s, i) => { s.scrollLeft += d * (i % 2 ? -0.3 : 0.3); }); };
    const ask = () => { raf ||= requestAnimationFrame(run); };
    addEventListener('scroll', ask, { passive: true });
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); };
  }, [rows, calm]);
  const wind = (dir) => strips().forEach((s, i) => s.scrollBy({ left: dir * s.clientWidth * (0.7 + i * 0.08), behavior: calm ? 'auto' : 'smooth' }));
  // Мишею стрічку можна тягнути; після справжнього перетягування клік по кадру не рахується.
  const drag = (e) => {
    if (e.pointerType !== 'mouse' || e.button) return; const s = e.currentTarget; const from = e.clientX; const left = s.scrollLeft; let far = false;
    const move = (m) => { if (Math.abs(m.clientX - from) > 6) far = true; if (far) s.scrollLeft = left - (m.clientX - from); };
    const eat = (c) => { c.stopPropagation(); c.preventDefault(); };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (far) { addEventListener('click', eat, { capture: true, once: true }); setTimeout(() => removeEventListener('click', eat, { capture: true }), 0); } };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  };
  const show = (id) => { setId(id); const r = screen.current.getBoundingClientRect(); if (r.top < 40 || r.top > innerHeight * 0.55) screen.current.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  return (
    <div className="gf" ref={box}>
      <div className="gf-show"><div className="gf-screen" ref={screen}><Photo key={pick.id} id={pick.id} alt={x(pick.title)} sizes="(max-width: 1100px) 92vw, 800px" /></div><Picked f={pick} className="gf-text" /></div>
      <div className="gf-wind">{['back', 'next'].map((k) => <button key={k} type="button" aria-label={x(words[k])} title={x(words[k])} onClick={() => wind(k === 'next' ? 1 : -1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={k === 'next' ? 'M3 5l8 7-8 7ZM12 5l8 7-8 7Z' : 'M21 5l-8 7 8 7ZM12 5l-8 7 8 7Z'} fill="currentColor" /></svg></button>)}</div>
      {rows.map((r, i) => <ul key={i} className="gf-strip" onPointerDown={drag}>{r.map((c) => <li key={c.id}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => show(c.id)}><Photo id={c.id} sizes="230px" /><span>{x(c.title)}</span></button></li>)}</ul>)}
    </div>
  );
}
