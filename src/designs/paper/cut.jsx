// Ножиці й папір: рівні зрізи, хвилясті отвори, водорості та літери-аплікації.
import { useMemo } from 'react';
import { seeded } from '../../core/Art.jsx';

export const PAPERS = ['#1f3fd6', '#ff5a3c', '#08784a', '#ffb000', '#ff9ec4', '#ffffff'];

/** Плавний замкнений контур навколо (cx, cy). */
export function hole(seed, cx, cy, rx, ry, wave = 0.06, n = 14) {
  const rnd = seeded(seed); const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; const k = 1 + (i % 2 ? wave : -wave) + (rnd() - 0.5) * wave; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
  const at = (i) => pts[(i + n) % n]; const f = (v) => v.toFixed(1);
  return `M${f(at(0)[0])} ${f(at(0)[1])}${pts.map((_, i) => { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; return `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - b[0]) / 6)} ${f(c[1] - (d[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }).join('')}Z`;
}

/** Багатокутник для clip-path: так ріжуть ножицями на око. */
export function snip(seed, depth = 9) {
  const r = seeded(seed); const v = () => r() * depth; const side = () => 24 + r() * 52;
  const pts = [[v(), v()], [side(), v() * 0.5], [100 - v(), v()], [100 - v() * 0.5, side()], [100 - v(), 100 - v()], [side(), 100 - v() * 0.5], [v(), 100 - v()], [v() * 0.5, side()]].filter((_, i) => i % 2 === 0 || r() > 0.35);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(', ')})`;
}

/** Водорість у дусі паперових вирізок: стебло й заокруглені пальці. */
export function Algae({ seed = 1, color, className = '', style, fingers = 5 }) {
  const d = useMemo(() => {
    const r = seeded(seed); const bend = (r() - 0.5) * 60; const out = [`M100 292Q${100 + bend} 160 ${100 - bend * 0.4} 34`];
    for (let i = 0; i < fingers; i++) for (const s of [-1, 1]) {
      const t = (i + 0.6 + (s > 0 ? 0.35 : 0)) / (fingers + 0.5); const y = 278 - t * 238; const x = 100 + bend * 2 * t * (1 - t) - bend * 0.4 * t * t; const len = (74 - Math.abs(t - 0.4) * 66) * (0.86 + r() * 0.3);
      out.push(`M${x.toFixed(1)} ${y.toFixed(1)}q${(s * len * 0.62).toFixed(1)} -2 ${(s * len).toFixed(1)} ${(-len * 0.74).toFixed(1)}`);
    }
    return out.join('');
  }, [seed, fingers]);
  return <svg className={`pc-algae ${className}`} viewBox="0 0 200 310" style={{ color, ...style }} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="25" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** Заголовок із літер, вирізаних окремо. Читачам екрана віддаємо цілий рядок. */
export function CutText({ as: Tag = 'h2', children, seed = 3, colors = PAPERS, ...rest }) {
  const rnd = seeded(seed); let n = 0;
  return (
    <Tag className="pc-cut" aria-label={children} {...rest}>
      {children.split(' ').map((word, w) => <span key={w} className="pc-word" aria-hidden="true">{[...word].map((ch, i) => <span key={i} style={{ color: colors[n++ % colors.length], rotate: `${((rnd() - 0.5) * 11).toFixed(1)}deg`, translate: `0 ${((rnd() - 0.5) * 0.09).toFixed(3)}em`, fontVariationSettings: `'BNCE' ${Math.round((rnd() - 0.5) * 50)}, 'INFM' ${Math.round(rnd() * 60)}` }}>{ch}</span>)}{' '}</span>)}
    </Tag>
  );
}

export const Scissors = ({ className = '', ...rest }) => (
  <svg className={`pc-scissors ${className}`} viewBox="0 0 120 80" aria-hidden="true" {...rest}>
    <g className="pc-blade pc-blade--a"><path d="M46 44 116 30q4 2 0 6L52 54Z" fill="#dfe4ee" /><path d="M50 46 34 56" stroke="#ff5a3c" strokeWidth="11" strokeLinecap="round" /><ellipse cx="21" cy="62" rx="15" ry="11" fill="none" stroke="#ff5a3c" strokeWidth="8" transform="rotate(-24 21 62)" /></g>
    <g className="pc-blade pc-blade--b"><path d="M46 36 116 50q4-2 0-6L52 26Z" fill="#fff" /><path d="M50 34 34 24" stroke="#ff5a3c" strokeWidth="11" strokeLinecap="round" /><ellipse cx="21" cy="18" rx="15" ry="11" fill="none" stroke="#ff5a3c" strokeWidth="8" transform="rotate(24 21 18)" /></g>
    <circle cx="55" cy="40" r="4" fill="#14123a" />
  </svg>
);

/** Торт-аплікація для титулу: кожна деталь є окремим клаптиком. */
export const PaperCake = () => (
  <g className="pc-bits">
    <path d="M-236 176 238 170 206 206-204 210Z" fill="#fff" />
    <path d="M-184 56 182 50 190 172-190 178Z" fill="#ff5a3c" />
    <path d="M-188 48 188 44V84Q172 122 150 88 132 70 118 96 98 138 78 94 60 72 40 92 22 116 4 90-16 72-34 98-54 142-76 96-94 72-112 92-136 126-152 88-172 72-188 90Z" fill="#fff" />
    {[-140, -84, -24, 34, 92, 146].map((x, i) => <circle key={x} cx={x} cy={146 + (i % 2) * 6} r="10" fill={i % 2 ? '#ffb000' : '#1f3fd6'} />)}
    <path d="M-128-56 126-60 134 46-132 50Z" fill="#ffb000" />
    {[-104, -62, -20, 22, 64, 106].map((x, i) => <path key={x} d={`M${x - 15} ${44 - (i % 3)}L${x} -${42 + (i % 2) * 6} ${x + 15} ${44 - (i % 2) * 3}Z`} fill={i % 2 ? '#08784a' : '#ff5a3c'} />)}
    <path d="M-76-148 74-152 82-58-80-54Z" fill="#1f3fd6" />
    <path d="M-80-154 80-158V-126Q66-100 52-124 38-138 26-116 10-88-6-118-20-136-34-116-50-94-62-120-74-132-80-118Z" fill="#ff9ec4" />
    {[-46, 0, 46].map((x) => <path key={x} d={`M${x}-92l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z`} fill="#fff" />)}
    <path d="M-9-226 9-228 10-154-10-152Z" fill="#fff" /><path d="M-10-206 10-216V-204L-10-194ZM-10-180 10-190V-178L-10-168Z" fill="#ff5a3c" />
    <path className="pc-flame" d="M0-292Q28-254 14-236 0-224-14-236-26-254 0-292Z" fill="#ffb000" /><path className="pc-flame" d="M0-266Q12-248 6-240 0-234-6-240-12-248 0-266Z" fill="#fff" />
  </g>
);
