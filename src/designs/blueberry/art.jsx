import { seeded } from '../../core/Art.jsx';

/** Край шару: нерівний, з крихтами чи хвилею крему. Лежить на верхній межі розділу. */
export function Edge({ kind, color, seed = 7 }) {
  const rnd = seeded(seed * 9973);
  const W = 1600;
  let d = `M0 0V${kind === 'crumb' ? 16 : 26}`;
  const crumbs = [];
  if (kind === 'crumb') {
    for (let x = 0; x <= W; x += 14) d += `L${x} ${(10 + rnd() * 16).toFixed(1)}`;
    for (let i = 0; i < 70; i++) crumbs.push([rnd() * W, 24 + rnd() * 26, 1.5 + rnd() * 4]);
  } else {
    let x = 0;
    while (x < W) { const w = 70 + rnd() * 130; const h = 18 + rnd() * 34; d += `Q${(x + w / 2).toFixed(0)} ${(h + 26).toFixed(0)} ${(x + w).toFixed(0)} ${(20 + rnd() * 10).toFixed(0)}`; x += w; }
  }
  d += `V0Z`;
  return (
    <svg className="bb-edge" viewBox={`0 0 ${W} 60`} preserveAspectRatio="none" aria-hidden="true" style={{ color }}>
      <path d={d} fill="currentColor" />{crumbs.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="currentColor" />)}
    </svg>
  );
}

export function Defs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <defs>
        <radialGradient id="bb-berry" cx=".36" cy=".3" r=".8"><stop offset="0" stopColor="#8d7ed8" /><stop offset=".38" stopColor="#4a37a0" /><stop offset=".8" stopColor="#1d0f4d" /><stop offset="1" stopColor="#120733" /></radialGradient>
        <radialGradient id="bb-cut" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#f3e3ff" /><stop offset=".55" stopColor="#d9b4f0" /><stop offset=".86" stopColor="#8a3f9e" /><stop offset="1" stopColor="#2a1458" /></radialGradient>
      </defs>
    </svg>
  );
}

/** Чорниця з віночком і восковим нальотом. */
export function Blueberry({ size, className = '', style, turn = 0 }) {
  return (
    <svg className={`bb-berry ${className}`} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={style}>
      <circle cx="50" cy="50" r="48" fill="url(#bb-berry)" />
      <ellipse cx="34" cy="26" rx="19" ry="11" fill="#cfc6ff" opacity=".38" transform="rotate(-32 34 26)" />
      <g transform={`rotate(${turn} 50 50) translate(56 42)`}>
        <path d="M0-19 5-8 17-11 11 0 19 10 6 10 1 21-5 10-18 11-11 1-18-10-6-8Z" fill="#150a3a" />
        <path d="M0-11 3-5 10-6 6 0 11 6 3 6 0 12-3 6-10 6-6 0-10-6-3-5Z" fill="#5a48b0" />
        <circle r="3.500" fill="#150a3a" />
      </g>
    </svg>
  );
}

/** Половинка ягоди: м'якоть і насіння. */
export function HalfBerry({ size, className = '', style }) {
  return (
    <svg className={`bb-berry ${className}`} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={style}>
      <circle cx="50" cy="50" r="48" fill="url(#bb-cut)" />
      {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <ellipse key={i} cx={50 + Math.cos(a) * 21} cy={50 + Math.sin(a) * 21} rx="2.600" ry="5" fill="#6b2d84" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * 21} ${50 + Math.sin(a) * 21})`} />; })}
    </svg>
  );
}

export const Mint = ({ className, style }) => (
  <svg className={className} style={style} viewBox="0 0 120 60" aria-hidden="true">
    <path d="M2 50C14 10 60-8 116 8 104 46 56 66 2 50Z" fill="#7fe0bd" /><path d="M2 50C40 36 76 22 116 8M34 40l4-16M56 32l2-17M78 23l-2-12M44 36l16 12M66 28l18 9" fill="none" stroke="#2f9a78" strokeWidth="2.500" strokeLinecap="round" />
  </svg>
);

export const Fork = () => (
  <svg viewBox="0 0 40 200" aria-hidden="true"><path d="M8 190V146M16 190V146M24 190V146M32 190V146M8 150q0-20 12-22 12 2 12 22M20 128V4" fill="none" stroke="#f6f0ff" strokeWidth="5" strokeLinecap="round" /></svg>
);
