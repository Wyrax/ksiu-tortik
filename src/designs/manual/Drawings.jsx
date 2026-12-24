// Креслення для інструкції: лише чорна лінія на білому.
import { memo } from 'react';

const L = { stroke: '#111', strokeWidth: 4, strokeLinejoin: 'round', strokeLinecap: 'round', fill: '#fff' };

/** Штрихування для шарів, від світлого до темного. Оголошується один раз на сторінку. */
export const Hatches = () => (
  <svg className="mn-defs" aria-hidden="true"><defs>
    <pattern id="mn-h1" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff" /><circle cx="2" cy="2" r="1.1" /><circle cx="6.500" cy="6.500" r="1.1" /></pattern>
    <pattern id="mn-h2" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fff" /><path d="M0 0V7" stroke="#111" strokeWidth="2" /></pattern>
    <pattern id="mn-h3" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="5" height="5" fill="#fff" /><path d="M0 0V5" stroke="#111" strokeWidth="4.4" /></pattern>
  </defs></svg>
);
const lum = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.3 * r + 0.59 * g + 0.11 * b; };
const hatch = (hex) => { const l = lum(hex); return l > 0.72 ? '#fff' : l > 0.56 ? 'url(#mn-h1)' : l > 0.38 ? 'url(#mn-h2)' : l > 0.2 ? 'url(#mn-h3)' : '#111'; };

const TOP = {
  berry: <><path d="M0-14Q6-32 20-36" fill="none" /><circle r="14" /><path d="M-7-3a7 7 0 0 1 5-6" fill="none" strokeWidth="2.500" /></>,
  citrus: <><circle r="17" cy="-4" /><circle r="11.500" cy="-4" strokeWidth="2.500" /><path d="M0-15V7M-9.500-9.500 9.500 1.500M9.500-9.500-9.500 1.500" strokeWidth="2.500" /></>,
  fruit: <><path d="M0-13C-24-30-28 12-2 13 26 14 24-28 0-13Z" /><path d="M0-13Q4-30 20-27 16-12 0-13Z" /></>,
  nuts: <><path d="M0 13C-20 10-17-14 0-19 17-14 20 10 0 13Z" /><path d="M-14-6Q0 2 14-6" fill="none" /></>,
  choco: <><path d="M-14 11-7-22 14-14 6 14Z" /><path d="m-11-3 20 7M4-18-4 13" strokeWidth="2.500" /></>,
  coffee: <><ellipse rx="12" ry="17" transform="rotate(30)" /><path d="M8-14Q-6-2 4 3T-8 14" fill="none" strokeWidth="2.500" /></>,
};
/** Шматок торта: товщина й штрихування шарів узяті з фото. */
export const Slice = memo(function Slice({ colors, tag, seed }) {
  const n = colors.length; const w = colors.map((_, i) => 1 + ((seed * 7 + i * 13) % 5) * 0.16); const sum = w.reduce((a, b) => a + b, 0); const H = 92; let y = 0; const at = (k) => (seed * (k + 3) * 5) % 13;
  return (
    <svg viewBox="0 0 240 206" aria-hidden="true"><g {...L}><path d="M22 84 178 34Q216 52 222 92L222 184 22 176Z" />
      {[...colors].reverse().map((c, i) => { const y0 = y; y += (w[i] / sum) * H; return <path key={i} d={`M22 ${84 + y0}L222 ${92 + y0}V${92 + y}L22 ${84 + y}Z`} fill={hatch(c)} strokeWidth="3" />; })}
      <path d={`M22 84 178 34Q216 52 222 92V${104 + at(0)}q-14 ${14 + at(1)} -28 0t-28 0q-14 ${18 + at(2)} -29 -1t-28 -1q-14 ${12 + at(3)} -29 -1t-29 -1q-14 ${12 + at(4)} -29 -2Z`} /><path d="M22 84 222 92" fill="none" strokeWidth="2.500" strokeDasharray="1 7" /><g transform="translate(134 62)">{TOP[tag]}</g></g></svg>
  );
});

/** Чоловічок у кухарському ковпаку. mood: happy | puzzled | sad; pose: up | point | scratch | phone | carry. */
export function Baker({ mood = 'happy', pose = 'point', flip, x = 0, y = 0, s = 1 }) {
  const arms = { up: 'M40 96Q18 78 16 50M80 96Q102 78 104 50', point: 'M42 98Q26 116 30 138M80 96Q104 92 122 74', scratch: 'M42 98Q22 114 34 134M80 96Q108 88 88 52', phone: 'M42 98Q24 116 38 134M80 96Q104 90 90 60', carry: 'M44 98Q58 112 92 106M80 98Q92 102 104 102' }[pose];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} {...L} fill="none"><path d="M46 150V200H34M74 150V200H86" /><path d="M42 92Q60 80 78 92L86 152Q60 162 34 152Z" fill="#fff" /><path d="M48 112H72V136Q60 142 48 136Z" strokeWidth="3" /><path d={arms} />
      <circle cx="60" cy="56" r="27" fill="#fff" /><path d="M38 36Q22 30 28 16 38 4 50 11 60-4 72 10 88 4 92 18 96 30 82 36L80 44H40Z" fill="#fff" /><path d="M40 44Q60 50 80 44" />
      <g fill="#111" stroke="none"><circle cx="51" cy="57" r="3.200" /><circle cx="69" cy="57" r="3.200" /></g>{mood === 'happy' ? <path d="M48 67Q60 80 72 67" /> : mood === 'sad' ? <path d="M50 74Q60 64 70 74" /> : <path d="M52 71Q58 66 62 71T70 70" />}
      {pose === 'phone' && <path d="M84 46Q98 52 92 70" strokeWidth="9" />}</g>
  );
}
const Mini = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`} {...L}><path d="M-34 0V26Q0 40 34 26V0" /><ellipse rx="34" ry="11" /><path d="M-34 4q8 14 17 4t17 4 17-2 17-6" fill="none" /><circle cy="-12" r="8" /><path d="M1-20q2-9 10-11" fill="none" /></g>;

/** Комікс без слів: як не треба і як треба. */
export const PANELS = [
  <svg key="a" viewBox="0 0 420 300" aria-hidden="true"><g {...L}><path d="M250 118H390V272H250Z" /><path d="M266 162H374V252H266Z" /><path d="M250 144H390" /><g fill="#111" stroke="none"><circle cx="272" cy="131" r="4" /><circle cx="292" cy="131" r="4" /><circle cx="312" cy="131" r="4" /></g><path d="M300 104q-22-18 0-34t0-34M334 106q-20-14 0-28t0-30M268 104q-16-12 0-24" fill="none" /><path d="M284 236Q318 178 358 236Z" fill="url(#mn-h3)" /></g><Baker mood="sad" pose="scratch" x={56} y={66} s={1.02} /><g {...L} fill="none"><circle cx="54" cy="52" r="30" fill="#fff" /><path d="M54 32V52L42 62" /></g><path d="M22 22 398 282M398 22 22 282" stroke="#111" strokeWidth="9" strokeLinecap="round" /></svg>,
  <svg key="b" viewBox="0 0 420 300" aria-hidden="true"><Baker pose="phone" x={40} y={74} s={1.02} /><g {...L}><path d="M196 34H372Q392 34 392 54V176Q392 196 372 196H246L196 232 208 196H196Q176 196 176 176V54Q176 34 196 34Z" /></g><Mini x={284} y={112} s={1.6} /></svg>,
  <svg key="c" viewBox="0 0 420 300" aria-hidden="true"><Baker pose="carry" x={36} y={74} s={1.02} /><Baker pose="carry" flip x={384} y={74} s={1.02} /><path d="M138 186H282V196H138Z" {...L} /><Mini x={210} y={148} s={1.45} /><g {...L}><path d="M210 62C188 40 198 22 210 36 222 22 232 40 210 62ZM168 84C156 72 162 62 168 70 174 62 180 72 168 84ZM254 84C242 72 248 62 254 70 260 62 266 72 254 84Z" fill="#111" /></g></svg>,
];

/** Кінець інструкції: чоловічок телефонує в кондитерську, шнур закручується. */
export const Helpline = () => <svg viewBox="0 0 900 330" aria-hidden="true" className="mn-help"><Baker pose="phone" mood="puzzled" x={20} y={86} s={1.12} /><path d="M126 176C190 260 220 120 262 190S330 250 344 190 300 130 330 200 400 260 420 196 384 130 410 204 480 262 540 210 580 214 604 214" {...L} fill="none" /><g {...L}><path d="M604 318V150L740 66 876 150V318Z" /><path d="M582 164 740 58 898 164" fill="none" /><path d="M640 186H724V256H640Z" /><path d="M770 318V200H836V318" /><circle cx="824" cy="262" r="3" fill="#111" /></g><Mini x={682} y={222} s={0.92} /></svg>;

/* ── Торт у розібраному вигляді ── */
const W = 158, R = 45;
const disc = (h, side = '#fff', top = '#fff', w = W, r = R) => <><path d={`M${-w} ${-h}V0A${w} ${r} 0 0 0 ${w} 0V${-h}Z`} fill={side} /><ellipse cy={-h} rx={w} ry={r} fill={top} /></>;
const wavy = (h) => { const n = 9; const p = (i) => { const a = Math.PI - (i / n) * Math.PI; return [Math.cos(a) * (W + 6), Math.sin(a) * (R + 4)]; }; let d = `M${-W - 6} ${-h}V0`; for (let i = 0; i < n; i++) { const [x0, y0] = p(i), [x1, y1] = p(i + 1); d += `Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + 17} ${x1} ${y1}`; } return <><path d={`${d}V${-h}Z`} /><ellipse cy={-h} rx={W + 6} ry={R + 2} /></>; };
const sponge = <>{disc(44)}<g fill="#111" stroke="none">{[[-120, 14], [-92, 2], [-70, 30], [-38, 12], [-14, 36], [20, 14], [46, 34], [78, 8], [104, 22], [134, 0], [-140, -10], [8, 2]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y - 12} rx={3 + (i % 3)} ry="2.600" />)}</g></>;
const jam = <>{disc(13, '#111', 'url(#mn-h2)')}</>;
const cherries = <>{Array.from({ length: 8 }, (_, i) => (i / 8) * 6.2832 + 0.2).sort((a, b) => Math.sin(a) - Math.sin(b)).map((a) => <g key={a} transform={`translate(${Math.cos(a) * 112} ${Math.sin(a) * 34 - 12})`}><path d="M1-14q4-15 16-18" fill="none" /><circle r="15" /><path d="M-8-3a8 8 0 0 1 5-7" fill="none" strokeWidth="2.500" /></g>)}</>;
const candle = <><path d="M-7 0V-62H7V0Z" /><path d="M-7-14 7-24M-7-34 7-44M-7-52 7-61" strokeWidth="3" /><path d="M0-62V-70" /><path d="M0-108C16-90 14-74 0-72-14-74-16-90 0-108Z" /></>;
/** [малюнок, висота після складання, підпис кількості] */
const PARTS = [[<><ellipse rx="214" ry="68" /><ellipse cy="-9" rx="214" ry="68" /><ellipse cy="-9" rx="178" ry="54" strokeWidth="2.500" /></>, 12, '1×'], [sponge, 44, '3×'], [wavy(15), 15, '2×'], [sponge, 44], [jam, 13, '1×'], [wavy(15), 15], [sponge, 44], [<><path d={`M${-W - 9} -16V6${[34, 58, 30, 52, 38, 60, 34].map((d, i) => { const n = 7; const a1 = Math.PI - ((i + 1) / n) * Math.PI, a0 = Math.PI - (i / n) * Math.PI; const x0 = Math.cos(a0) * (W + 9), x1 = Math.cos(a1) * (W + 9), y0 = Math.sin(a0) * (R + 3), y1 = Math.sin(a1) * (R + 3); return `C${x0} ${y0 + d} ${x1} ${y1 + d} ${x1} ${y1 + 6}`; }).join('')}V-16Z`} /><ellipse cy="-16" rx={W + 9} ry={R + 3} /></>, 18, '1×'], [cherries, 4, '8×'], [candle, 0, '1×']];
export function Exploded({ open }) {
  const total = 826; let low = 0, high = 0; const gaps = [0, 50, 54, 50, 54, 44, 52, 62, 74, 44];
  return (
    <svg viewBox="-330 -816 660 910" aria-hidden="true" className={`mn-cake${open ? ' is-open' : ''}`}><path className="mn-axis" d={`M0 40V${-total + 40}`} stroke="#111" strokeWidth="3" strokeDasharray="14 10" />
      {PARTS.map(([art, h, label], i) => { high += gaps[i]; const y0 = low, y1 = low + high; low += h; return <g key={i} className="mn-part" style={{ transform: `translateY(${-(open ? y1 : y0 + 150)}px)`, transitionDelay: `${(open ? i : PARTS.length - i) * 0.045}s` }} {...L}>{art}{label && <g className="mn-count" stroke="none"><path d={`M${i ? 172 : 220} ${-h / 2}H236`} stroke="#111" strokeWidth="3" /><text x="246" y={-h / 2 + 15}>{label}</text></g>}</g>; })}</svg>
  );
}
