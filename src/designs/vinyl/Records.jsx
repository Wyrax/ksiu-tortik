// Платівки, обкладинки й програвач.
import { memo, useEffect, useId, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

const pt = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
/** Колір шару з фото, ближчий до фарб старої поліграфії. */
export function ink(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; const l0 = (max + min) / 2; const s = d ? d / (1 - Math.abs(2 * l0 - 1)) : 0;
  const h = !d ? 32 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4); return `hsl(${h.toFixed(0)} ${Math.min(86, s * 120 + 16).toFixed(0)}% ${((0.2 + l0 * 0.68) * 100).toFixed(0)}%)`;
}
export function Grooves({ children, rim = '#1a0d08' }) {
  return <><circle r="496" fill={rim} /><g fill="none" stroke="#fff">{Array.from({ length: 34 }, (_, i) => <circle key={i} r={214 + i * 8} strokeWidth={i % 7 === 0 ? 5 : 1.6} stroke={i % 7 === 0 ? '#000' : '#fff'} opacity={i % 7 === 0 ? 0.55 : 0.1 + (i % 3) * 0.035} />)}</g>{children}</>;
}
/** Торт, якщо дивитися згори: він і є етикеткою. */
export function CakeLabel({ text }) {
  const id = useId();
  return (
    <g><circle r="204" fill="#f5b02e" /><path id={id} d="M0 186A186 186 0 1 1 .1 186" fill="none" /><text className="vy-ring"><textPath href={`#${id}`} textLength="1150" lengthAdjust="spacing">{text}</textPath></text>
      <path d={`M${Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.2832, b = a + 0.3927; return `${i ? '' : pt(150, a)}Q${pt(178, a + 0.196)} ${pt(150, b)}`; }).join('')}Z`} fill="#fff3df" /><circle r="134" fill="#ff8fa3" /><circle r="134" fill="none" stroke="#fff3df" strokeWidth="7" strokeDasharray="2 22" strokeLinecap="round" />
      {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * 6.2832 + 0.39; return <g key={i} stroke="none"><path d={`M${pt(26, a - 0.39)}L${pt(134, a - 0.39)}`} stroke="#e8607c" strokeWidth="3.500" /><circle cx={Math.cos(a) * 92} cy={Math.sin(a) * 92} r="23" fill="#c2182f" /><circle cx={Math.cos(a) * 92 - 7} cy={Math.sin(a) * 92 - 8} r="6.500" fill="#ff9aa8" /></g>; })}
      <circle r="21" fill="#5c2410" /><circle r="8" fill="#ffe9c4" /></g>
  );
}

/** Велика платівка: крутиться сама, а рукою її можна «поскретчити». */
export function BigRecord({ children, arm = true }) {
  const disc = useRef(null); const calm = useCalm();
  useEffect(() => {
    const el = disc.current; let a = 0, v = calm ? 0 : 56, last = performance.now(), raf, hold = null, seen = true; const box = el.closest('.vy-big');
    const angle = (e) => { const r = box.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
    const frame = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (!hold) { v += ((calm ? 0 : 56) - v) * Math.min(1, dt * 1.6); a += v * dt; } el.style.transform = `rotate(${a}deg)`; raf = seen && (!calm || hold || Math.abs(v) > 0.5) ? requestAnimationFrame(frame) : 0; };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const down = (e) => { if (e.button) return; hold = { p: angle(e), t: performance.now() }; v = 0; box.setPointerCapture(e.pointerId); wake(); };
    const move = (e) => { if (!hold) return; const p = angle(e); const d = ((p - hold.p + 540) % 360) - 180; const now = performance.now(); a += d; v = (d / Math.max(8, now - hold.t)) * 1000; hold = { p, t: now }; };
    const up = () => { hold = null; v = Math.max(-900, Math.min(900, v)); };
    box.addEventListener('pointerdown', down); box.addEventListener('pointermove', move); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(box);
    return () => { cancelAnimationFrame(raf); io.disconnect(); box.removeEventListener('pointerdown', down); box.removeEventListener('pointermove', move); box.removeEventListener('pointerup', up); box.removeEventListener('pointercancel', up); };
  }, [calm]);
  return <div className="vy-big" aria-hidden="true"><div ref={disc} className="vy-disc"><svg viewBox="-500 -500 1000 1000"><Grooves>{children}</Grooves></svg></div><i className="vy-sheen" />{arm && <Arm />}</div>;
}
export const Arm = () => <svg className="vy-arm" viewBox="0 0 220 620" aria-hidden="true"><path d="M150 70V330Q150 400 106 452L62 506" fill="none" stroke="#fff3df" strokeWidth="15" strokeLinecap="round" /><path d="M150 70V330Q150 400 106 452L62 506" fill="none" stroke="#c9a77f" strokeWidth="5" strokeLinecap="round" transform="translate(3.500 0)" /><rect x="126" y="0" width="48" height="50" rx="8" fill="#3a1a10" /><circle cx="150" cy="86" r="42" fill="#3a1a10" /><circle cx="150" cy="86" r="25" fill="#f0541e" /><g transform="translate(56 512) rotate(40)"><rect x="-21" y="-14" width="42" height="74" rx="9" fill="#3a1a10" /><rect x="-13" y="38" width="26" height="14" rx="3" fill="#f0541e" /></g></svg>;

/** Обкладинка у стилі 70-х із кольорів справжнього торта. */
export const Cover = memo(function Cover({ colors, tag, seed }) {
  const c = [...colors.slice(seed % colors.length), ...colors.slice(0, seed % colors.length)].map(ink); const k = (i) => c[i % c.length]; const art = {
    choco: () => Array.from({ length: 8 }, (_, i) => <rect key={i} x={-120 + i * 13} y={-120 + i * 13} width={240 - i * 26} height={240 - i * 26} rx={8 + i * 7} fill={k(i)} transform={seed % 2 ? 'rotate(45)' : undefined} />),
    berry: () => Array.from({ length: 25 }, (_, i) => { const x = ((i % 5) - 2) * 50, y = (((i / 5) | 0) - 2) * 50; return <g key={i} transform={`translate(${x} ${y})`}><circle r="25" fill={k(i + 1)} /><circle r="17" fill={k(i + 2)} /><circle r="8.500" fill={k(i + 3)} /></g>; }),
    fruit: () => <>{Array.from({ length: 18 }, (_, i) => <path key={i} d={`M0 100L${pt(260, -Math.PI + (i / 18) * Math.PI)}L${pt(260, -Math.PI + ((i + 1) / 18) * Math.PI)}Z`} transform="translate(0 20)" fill={k(i % 2 ? 1 : 2)} />)}{[104, 84, 64].map((r, i) => <circle key={r} r={r} cy="26" fill={k(i + 3)} />)}<path d="M-100 62Q-50 40 0 62T100 62V100H-100Z" fill={k(0)} /></>,
    citrus: () => [0, 1].map((ring) => Array.from({ length: 12 }, (_, i) => <g key={`${ring}${i}`} transform={`rotate(${i * 30 + ring * 15})`}><path d={ring ? 'M0 0Q-30-52 0-94 30-52 0 0Z' : 'M0 0Q-48-90 0-150 48-90 0 0Z'} fill={k(ring ? 3 : 1 + (i % 2))} /><path d={ring ? 'M0-30Q-12-56 0-78 12-56 0-30Z' : 'M0-60Q-18-100 0-130 18-100 0-60Z'} fill={k(ring ? 4 : 2 + (i % 2))} /></g>)),
    nuts: () => Array.from({ length: 11 }, (_, i) => <path key={i} d={`M-160 ${-130 + i * 26}q40-46 80 0t80 0 80 0 80 0V200H-160Z`} fill={k(i)} transform={`rotate(${(seed % 4) * 45}) translate(0 0)`} />),
    coffee: () => [[-100, -100], [100, 100], [100, -100], [-100, 100]].map(([x, y], q) => Array.from({ length: 6 }, (_, i) => <circle key={`${q}${i}`} cx={x} cy={y} r={100 - i * 17} fill={k(i + (q >> 1))} />)),
  };
  return <svg viewBox="-100 -100 200 200" aria-hidden="true"><rect x="-100" y="-100" width="200" height="200" fill={k(0)} />{art[tag]()}</svg>;
});
