// Нерухоме тло сторінки: вечір над Дурресом. Час доби залежить від того, до якого розділу догортали.
import { useEffect, useMemo, useRef } from 'react';
import { seeded } from '../../core/Art.jsx';

// [час, верх неба, середина, обрій, море вдалині, море зблизька, берег]
const DAY = [
  [0, '#0097ad', '#3fbfb8', '#ffd08a', '#0a8a98', '#034c63', '#0b4a57'],
  [0.1, '#2b86b3', '#f7bd86', '#ffd27a', '#4f7f92', '#1b3d63', '#1d3c55'],
  [0.24, '#7a3a86', '#f2604f', '#ffb454', '#c4484f', '#4b1f55', '#43204b'],
  [0.46, '#6b2570', '#d23c5d', '#ff7a45', '#8d2a63', '#2b1550', '#2a1240'],
  [0.7, '#241a5c', '#5b2473', '#a63468', '#3d1f66', '#120d3c', '#140c36'],
  [1, '#081038', '#101d57', '#23357c', '#13245f', '#050a28', '#060a26'],
].map(([t, ...c]) => [t, c.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)))]);
const NAMES = ['--sky1', '--sky2', '--sky3', '--sea1', '--sea2', '--land'];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function paint(el, t) {
  const i = Math.max(1, DAY.findIndex(([k]) => k >= t)); const [t0, a] = DAY[i - 1]; const [t1, b] = DAY[i]; const k = (t - t0) / (t1 - t0);
  NAMES.forEach((n, j) => el.style.setProperty(n, `rgb(${a[j].map((v, c) => Math.round(v + (b[j][c] - v) * k)).join(' ')})`));
  const sun = clamp(t / 0.6);
  el.style.setProperty('--t', t.toFixed(4)); el.style.setProperty('--sun', sun.toFixed(4)); el.style.setProperty('--glow', clamp((0.62 - t) / 0.12).toFixed(3));
  el.style.setProperty('--night', clamp((t - 0.52) / 0.24).toFixed(3)); el.style.setProperty('--moon', clamp((t - 0.62) / 0.3).toFixed(4));
}

const wave = (y, step, amp) => { let d = `M-200 ${y}`; for (let x = -200; x < 1900; x += step) d += `q${step / 4} ${-amp} ${step / 2} 0t${step / 2} 0`; return `${d}V520H-200Z`; };
const ROWS = Array.from({ length: 9 }, (_, i) => { const k = i / 8; return { y: 6 + k ** 1.7 * 330, step: 60 + k * 240, amp: 2 + k * 15, mix: Math.round(k * 100) }; });

export function Evening({ marks }) {
  const ref = useRef(null);
  const stars = useMemo(() => { const r = seeded(12); return Array.from({ length: 70 }, () => [r() * 100, r() * 100, 0.7 + r() * 1.7]); }, []);
  const glints = useMemo(() => { const r = seeded(5); return Array.from({ length: 15 }, (_, i) => ({ w: 26 + r() * 62 + i * 3, x: (r() - 0.5) * 22, d: r() * 2 })); }, []);
  useEffect(() => {
    let raf = 0; let last = -1; const el = ref.current;
    const run = () => {
      raf = 0; const at = scrollY + innerHeight * 0.35; const stops = marks.map(([sel, t]) => { const s = document.querySelector(sel); return [s ? s.getBoundingClientRect().top + scrollY : 0, t]; });
      const end = document.documentElement.scrollHeight - innerHeight * 0.65; stops.push([Math.max(end, stops.at(-1)[0] + 1), 1]);
      let t = 0; for (let i = 1; i < stops.length; i++) if (at >= stops[i - 1][0]) t = stops[i - 1][1] + (stops[i][1] - stops[i - 1][1]) * clamp((at - stops[i - 1][0]) / Math.max(1, stops[i][0] - stops[i - 1][0]));
      if (scrollY < 4) t = 0;
      if (Math.abs(t - last) > 0.0015 || t === 0) { last = t; paint(el, t); }
    };
    const ask = () => { raf ||= requestAnimationFrame(run); };
    run(); addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [marks]);
  return (
    <div className="dr-sky" ref={ref} aria-hidden="true">
      <svg className="dr-stars" viewBox="0 0 100 100" preserveAspectRatio="none">{stars.map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r * 0.07} ry={r * 0.13} />)}</svg>
      <div className="dr-sun"><i /><i /><i /></div><div className="dr-moon" />
      <svg className="dr-coast" viewBox="0 0 760 230">
        <path d="M0 230V120Q70 74 150 78 236 82 300 122 352 154 430 168 560 190 760 226V230Z" fill="var(--land)" />
        <g fill="var(--land)"><path d="M88 78V38H104V28H118V20H164V28H178V38H194V80Z" /><path d="M126 20V10H156V20Z" /><path d="M330 172V116H326V104H334V110H342V104H350V110H358V104H366V110H374V104H382V116H378V178Z" /><path d="M400 176V146L418 134 436 146V180ZM440 182V152H476V186ZM482 188V160L496 150 510 160V194ZM516 196V170H556V200ZM562 202V180L574 172 586 180V208Z" /></g>
        {[[270, 106, 54], [292, 118, 42], [612, 210, 50], [644, 214, 38], [30, 104, 48]].map(([x, y, h]) => <g key={x} stroke="var(--land)" fill="none" strokeLinecap="round"><path d={`M${x} ${y + 6}q4 ${-h / 2} 0 ${-h}`} strokeWidth="4" />{[-150, -115, -65, -30, 10].map((a) => { const r = (a * Math.PI) / 180; const L = h * 0.5; const ex = Math.cos(r) * L; const ey = Math.sin(r) * L * 0.7; return <path key={a} d={`M${x} ${y - h}q${ex * 0.5} ${ey - 7} ${ex} ${ey + 9}`} strokeWidth="5" />; })}</g>)}
        <g className="dr-lights">{[[110, 46], [126, 46], [142, 46], [158, 46], [174, 46], [118, 62], [142, 62], [166, 62], [350, 128], [350, 146], [412, 152], [424, 152], [450, 162], [464, 162], [492, 168], [526, 180], [542, 180], [572, 188]].map(([x, y]) => <rect key={`${x}-${y}`} x={x - 3} y={y} width="6" height="8" rx="1" />)}</g>
      </svg>
      <svg className="dr-boat" viewBox="0 0 170 190"><g>
        <path d="M84 14V120" stroke="#fff" strokeWidth="6" /><path d="M84 12q10-14 0-24-9 10 0 24Z" transform="translate(0 14)" fill="#ffcf3f" />
        <path d="M94 26Q150 62 152 112H94Z" fill="#ff5b45" /><path d="M74 40Q38 78 30 112H74Z" fill="#b3245f" />
        <path d="M8 118H162L150 134H18Z" fill="#fff" /><path d="M18 134H150L143 146H26Z" fill="#ffcf3f" /><path d="M26 146H143L137 155H32Z" fill="#d92b4b" /><path d="M32 155H137L128 168H42Z" fill="#ffcf3f" /><path d="M42 168H128L122 178H50Z" fill="#6b2337" />
        <circle cx="136" cy="112" r="8" fill="#d92b4b" /><circle cx="24" cy="112" r="7" fill="#d92b4b" />
      </g></svg>
      <svg className="dr-sea" viewBox="0 0 1600 440" preserveAspectRatio="none">{ROWS.map((w, i) => <path key={i} className="dr-wave" style={{ '--d': `${7 + i * 1.3}s`, '--x': `${(i % 2 ? 1 : -1) * w.step * 0.5}px` }} d={wave(w.y, w.step, w.amp)} fill={`color-mix(in srgb, var(--sea2) ${w.mix}%, var(--sea1))`} />)}</svg>
      <div className="dr-glints">{glints.map((g, i) => <i key={i} style={{ width: `${g.w}%`, marginLeft: `${g.x}%`, animationDelay: `-${g.d}s` }} />)}</div>
      <div className="dr-glints dr-glints--moon">{glints.slice(0, 11).map((g, i) => <i key={i} style={{ width: `${g.w * 0.7}%`, marginLeft: `${-g.x}%`, animationDelay: `-${g.d}s` }} />)}</div>
    </div>
  );
}
