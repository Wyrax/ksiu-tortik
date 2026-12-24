// Деталі коміксу: очі, що стежать за курсором, вибухи-вигуки й бульбашки.
import { useEffect, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

const watchers = new Set(); let raf = 0; const at = { x: 0, y: 0 };
const look = () => { raf = 0; for (const el of watchers) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue; const dx = at.x - r.left - r.width / 2, dy = at.y - r.top - r.height / 2; const d = Math.hypot(dx, dy) || 1; const k = Math.min(1, d / 160); el.style.setProperty('--ex', `${(dx / d) * k * 5.5}px`); el.style.setProperty('--ey', `${(dy / d) * k * 5.5}px`); } };
const onMove = (e) => { at.x = e.clientX; at.y = e.clientY; raf ||= requestAnimationFrame(look); };

/** Очі й рот поверх ілюстрації; place — [ліворуч %, згори %, ширина %]. */
export function Face({ place: [x, y, w], mouth = 'smile' }) {
  const ref = useRef(null); const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    if (!watchers.size) addEventListener('pointermove', onMove, { passive: true });
    const el = ref.current; watchers.add(el);
    return () => { watchers.delete(el); if (!watchers.size) removeEventListener('pointermove', onMove); };
  }, [calm]);
  return (
    <svg ref={ref} className="pp-face" viewBox="0 0 100 74" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%` }} aria-hidden="true">
      {[28, 72].map((cx, i) => <g key={cx}><g className="pp-blink" style={{ transformOrigin: `${cx}px 24px`, animationDelay: `${i * 0.03}s` }}><ellipse cx={cx} cy="24" rx="17" ry="21" fill="#fff" stroke="#000" strokeWidth="5" /><circle className="pp-pupil" cx={cx} cy="26" r="8.500" /></g></g>)}
      {mouth === 'smile' ? <path d="M30 54q20 20 40 0" fill="none" stroke="#000" strokeWidth="6" strokeLinecap="round" /> : <path d="M32 52h36q-3 20-18 20T32 52Z" fill="#000" stroke="#000" strokeWidth="4" strokeLinejoin="round" />}
    </svg>
  );
}

/** Вибух із вигуком. */
export function Boom({ children, spikes = 13, fill = '#e4002b', className = '' }) {
  const pts = Array.from({ length: spikes * 2 }, (_, i) => { const a = (i / (spikes * 2)) * Math.PI * 2 - 0.2; const r = i % 2 ? 0.72 + ((i * 7) % 5) * 0.015 : 0.92 + ((i * 5) % 7) * 0.013; return `${(100 + Math.cos(a) * r * 98).toFixed(1)},${(66 + Math.sin(a) * r * 64).toFixed(1)}`; }).join(' ');
  return <span className={`pp-boom ${className}`} aria-hidden="true"><svg viewBox="0 0 200 132"><polygon points={pts} fill="#000" transform="translate(4 5)" /><polygon points={pts} fill={fill} stroke="#000" strokeWidth="4" strokeLinejoin="round" /></svg><b>{children}</b></span>;
}

export const Bubble = ({ children, tail = 'left', className = '' }) => <div className={`pp-bubble pp-bubble--${tail} ${className}`}>{children}<svg viewBox="0 0 60 50" aria-hidden="true"><path d="M8 0C10 18 6 34 0 46 22 40 40 24 46 0Z" fill="#fff" stroke="#000" strokeWidth="4" strokeLinejoin="round" /><path d="M5-4h46v6H5Z" fill="#fff" /></svg></div>;
