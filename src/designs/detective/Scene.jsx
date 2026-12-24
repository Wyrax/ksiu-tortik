// Місце злочину: кухонна підлога вночі, крейдяний контур торта і промінь ліхтарика за курсором.
import { useEffect, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

export function Scene({ marks }) {
  const ref = useRef(null); const calm = useCalm();
  useEffect(() => {
    if (calm) return; const el = ref.current; const host = el.parentElement; let raf = 0; const goal = { x: 0.66, y: 0.5 }; const now = { x: 0.95, y: 0.1 }; let free = true; const t0 = performance.now();
    const move = (e) => { if (e.pointerType === 'touch') return; const r = host.getBoundingClientRect(); goal.x = (e.clientX - r.left) / r.width; goal.y = (e.clientY - r.top) / r.height; free = false; };
    const tick = (t) => { if (free) { goal.x = 0.64 + Math.sin((t - t0) / 1900) * 0.16; goal.y = 0.5 + Math.cos((t - t0) / 1400) * 0.1; } now.x += (goal.x - now.x) * 0.08; now.y += (goal.y - now.y) * 0.08; el.style.setProperty('--mx', `${now.x * 100}%`); el.style.setProperty('--my', `${now.y * 100}%`); raf = requestAnimationFrame(tick); };
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(tick); }); io.observe(host);
    host.addEventListener('pointermove', move); return () => { cancelAnimationFrame(raf); io.disconnect(); host.removeEventListener('pointermove', move); };
  }, [calm]);
  return (
    <div className="dt-scene" ref={ref} aria-hidden="true">
      <div className="dt-floor" />
      <svg className="dt-chalk" viewBox="0 0 640 520"><defs><filter id="dt-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="3" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" /><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.6" result="g" /><feComposite in="d" in2="g" operator="in" /></filter></defs>
        <g filter="url(#dt-rough)" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 214 432 92q86 22 96 122V404q-218 34-436 0Z" /><path d="M92 214q24 40 50 4 26 52 60 4 28 38 56 2 30 58 62 0 26 34 52-2 30 54 62 0 28 36 94-8" strokeWidth="6" /><path d="M92 300H528M92 348H528" strokeWidth="5" strokeDasharray="26 17" /><circle cx="382" cy="66" r="28" /><path d="M384 38q4-30 36-34" strokeWidth="6" /></g>
        <g className="dt-crumbs">{[[150, 446, 9], [178, 470, 6], [214, 452, 5], [118, 476, 5], [250, 480, 8], [556, 330, 7], [578, 352, 5], [566, 372, 4]].map(([x, y, r], i) => <path key={i} d={`M${x - r} ${y}l${r * 0.6} ${-r}l${r} ${r * 0.3}l${r * 0.4} ${r}l${-r} ${r * 0.7}Z`} />)}</g>
        <g className="dt-fork"><path d="M604 456 560 500M604 456q-12-8-8-22l18-26M604 456q12 8 24 0l20-24M606 430l12-18M618 442l16-20" fill="none" stroke="#c8d3da" strokeWidth="6" strokeLinecap="round" /></g>
        <circle className="dt-cherry" cx="40" cy="392" r="17" /><circle cx="34" cy="386" r="4" fill="#fff" /><path d="M42 376q4-26 26-32" fill="none" stroke="#4f8a3a" strokeWidth="4" />
        {[[176, 500, marks[0]], [520, 498, marks[1]], [30, 452, marks[2]]].map(([x, y, label], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M-24 0-15-46H15L24 0Z" fill="#ffc21a" /><path d="M15-46 24 0 34-6 22-46Z" fill="#c98d00" /><text y="-10" textAnchor="middle" className="dt-mark-n">{i + 1}</text><text x="42" y="-8" className="dt-mark-t">{label}</text></g>)}
      </svg>
      <div className="dt-dark" />
    </div>
  );
}
