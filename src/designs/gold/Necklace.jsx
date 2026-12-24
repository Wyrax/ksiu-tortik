import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings, photoSrc } from '../../core/catalog.js';
import { useCalm, useNarrow } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket, soft } from './Flavours.jsx';

// Огранка: 16 точок контуру, далі як у справжнього діаманта — 16 дрібних граней, 8 «зміїв», 8 «зірок» і стіл посередині.
const polar = (r) => Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 2 * Math.PI - Math.PI / 2; const c = Math.cos(a); const s = Math.sin(a); const d = r(Math.abs(c), Math.abs(s)); return [50 + c * d, 50 + s * d]; });
const mirror = (half) => [...half, ...half.slice(1, -1).reverse().map(([a, b]) => [100 - a, b])];
const turn = (o) => [...o.slice(1), o[0]]; // стіл із рівним верхом, а не з кутом угорі
const cuts = {
  round: polar(() => 46), emerald: turn(polar((c, s) => Math.min(37 / (c || 1e-6), 46 / (s || 1e-6), 66 / (c + s)))), cushion: turn(polar((c, s) => 45 / (c ** 3.4 + s ** 3.4) ** (1 / 3.4))),
  heart: mirror([[50, 23], [61, 10], [77, 8], [91, 17], [96, 35], [91, 53], [79, 69], [65, 83], [50, 95]]), pear: mirror([[50, 3], [59, 17], [69, 31], [79, 46], [85, 61], [83, 77], [74, 89], [62, 95], [50, 96]]),
};
const mid = [50, 50]; const shrink = ([a, b], k) => [mid[0] + (a - mid[0]) * k, mid[1] + (b - mid[1]) * k]; const text = (p) => p.map((q) => q.map((v) => v.toFixed(2)).join(' ')).join(', ');
const clip = (p) => `polygon(${p.map((q) => q.map((v) => `${v.toFixed(2)}%`).join(' ')).join(', ')})`;
const gems = Object.fromEntries(Object.entries(cuts).map(([name, o]) => {
  const at = (i) => o[(i + 16) % 16]; const table = Array.from({ length: 8 }, (_, j) => shrink(o[j * 2], 0.64)); const m = Array.from({ length: 8 }, (_, j) => shrink(o[j * 2 + 1], 0.84)); const T = (j) => table[(j + 8) % 8]; const M = (j) => m[(j + 8) % 8];
  const raw = Array.from({ length: 8 }, (_, j) => [[[T(j), M(j), T(j + 1)], 1], [[at(j * 2), M(j), T(j), M(j - 1)], 0.72], [[at(j * 2), at(j * 2 + 1), M(j)], 1.15], [[at(j * 2 + 1), at(j * 2 + 2), M(j)], 0.6]]).flat();
  return [name, { outer: o, table, facets: raw.map(([p, k], i) => { const cx = p.reduce((s, q) => s + q[0], 0) / p.length - 50; const cy = p.reduce((s, q) => s + q[1], 0) / p.length - 50; return { p, k, a: Math.atan2(cy, cx) + (i % 4 === 2 ? 0.5 : i % 4 === 3 ? -0.5 : 0) }; }) }];
}));
const cutOf = (id) => Object.keys(cuts)[(cakeFillings.findIndex((c) => c.id === id) * 3) % 5];

/** Спільні для всіх каменів малюнки: блиск граней і золота оправа. */
const Defs = () => <svg className="vh" aria-hidden="true"><defs>
  <linearGradient id="gn-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3b8" /><stop offset="0.35" stopColor="#e8b21e" /><stop offset="0.55" stopColor="#ffe27a" /><stop offset="1" stopColor="#a87408" /></linearGradient>
  {Object.entries(gems).map(([name, g]) => <symbol key={name} id={`gn-${name}`} viewBox="-4 -4 108 108">
    {g.facets.map((q, i) => { const l = Math.cos(q.a + 2.2) * q.k; return <polygon key={i} points={text(q.p)} fill={l > 0 ? '#fff' : '#4a1204'} opacity={(Math.abs(l) * (l > 0 ? 0.62 : 0.42)).toFixed(2)} />; })}
    <polygon points={text(g.outer)} fill="none" stroke="url(#gn-gold)" strokeWidth="6" strokeLinejoin="round" />{[2, 6, 10, 14].map((i) => <circle key={i} cx={g.outer[i][0]} cy={g.outer[i][1]} r="4.6" fill="#ffeaa0" stroke="#a87408" strokeWidth="1" />)}</symbol>)}
</defs></svg>;
const Gem = ({ id }) => { const cut = cutOf(id); return <span className="gn-gem"><span className="gn-back" style={{ clipPath: clip(gems[cut].outer) }}><Photo id={id} sizes="140px" /></span><span className="gn-table" style={{ clipPath: clip(gems[cut].table) }}><Photo id={id} sizes="140px" /></span><svg aria-hidden="true"><use href={`#gn-${cut}`} /></svg></span>; };

/** Великий камінь: кожна грань заломлює фото по-своєму, світло на гранях іде за курсором. */
function BigGem({ f }) {
  const { x } = useApp(); const calm = useCalm(); const ref = useRef(null); const g = gems[cutOf(f.id)];
  useEffect(() => {
    if (calm) return undefined;
    const move = (e) => { const r = ref.current?.getBoundingClientRect(); if (r && r.bottom > 0 && r.top < innerHeight) ref.current.style.setProperty('--l', `${Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2).toFixed(2)}rad`); };
    addEventListener('pointermove', move, { passive: true }); return () => removeEventListener('pointermove', move);
  }, [calm]);
  const img = (t, k = 1) => <image href={photoSrc(f.id, 940)} x={50 - 71 * k} y={50 - 50 * k} width={142 * k} height={100 * k} preserveAspectRatio="xMidYMid slice" transform={t} />;
  return (
    <svg className="gn-big" ref={ref} viewBox="-4 -4 108 108" role="img" aria-label={x(f.title)}>
      <defs>{g.facets.map((q, i) => <clipPath key={i} id={`gn-c${i}`}><polygon points={text(q.p)} /></clipPath>)}<clipPath id="gn-ct"><polygon points={text(g.table)} /></clipPath></defs>
      {g.facets.map((q, i) => <g key={i} clipPath={`url(#gn-c${i})`}>{img(`translate(${(-Math.cos(q.a) * 22 * q.k).toFixed(1)} ${(-Math.sin(q.a) * 22 * q.k).toFixed(1)}) rotate(${(i % 2 ? 9 : -9) * q.k} 50 50)`, 1.75)}</g>)}
      <g clipPath="url(#gn-ct)">{img()}</g>
      {g.facets.map((q, i) => <g key={i} style={{ '--a': `${q.a.toFixed(2)}rad`, '--k': q.k }}><polygon className="gn-light" points={text(q.p)} /><polygon className="gn-shade" points={text(q.p)} /></g>)}
      <polygon points={text(g.table)} fill="none" stroke="#fff" strokeWidth="0.6" opacity="0.9" /><polygon points={text(g.outer)} fill="none" stroke="url(#gn-gold)" strokeWidth="4" strokeLinejoin="round" />
      {[0, 2, 4, 6, 8, 10, 12, 14].map((i) => <circle key={i} cx={g.outer[i][0]} cy={g.outer[i][1]} r="2.6" fill="#ffeaa0" stroke="#a87408" strokeWidth="0.5" />)}
      <path className="gn-glint" d="M0-13C1-2 2-1 13 0 2 1 1 2 0 13-1 2-2 1-13 0-2-1-1-2 0-13Z" fill="#fff" />
    </svg>
  );
}

/** Нитка у формі коміра: точки кривої та місця каменів, рівномірні за довжиною. */
function strand(a, b, count) {
  const p = Array.from({ length: 361 }, (_, i) => { const t = Math.PI - (i / 360) * Math.PI; const c = Math.cos(t); return [Math.sign(c) * Math.abs(c) ** 0.82 * a, Math.sin(t) ** 0.82 * b]; });
  const run = [0]; for (let i = 1; i < p.length; i += 1) run.push(run[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = run.at(-1);
  return { d: `M${-a} -112L${p.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L')}L${a} -112`, spots: Array.from({ length: count }, (_, i) => p[run.findIndex((v) => v >= ((i + 0.5) / count) * all)]) };
}

/** Варіант 6: намисто. На широкому екрані три нитки лягають коміром довкола великого каменя, на вужчому звисають рядами. */
export function Necklace({ f, pick, setId }) {
  const { x } = useApp(); const collar = !useNarrow(1399); const box = useRef(null); const [w, setW] = useState(0); const { list } = f; const n = list.length;
  useLayoutEffect(() => { const read = () => setW(Math.round(box.current.clientWidth)); read(); const ro = new ResizeObserver(read); ro.observe(box.current); return () => ro.disconnect(); }, []);
  const threads = useMemo(() => {
    if (!w) return [];
    if (collar) {
      const share = n <= 12 ? [n, 0, 0] : n <= 28 ? [Math.round(n * 0.43), n - Math.round(n * 0.43), 0] : [Math.round(n * 0.25), Math.round(n * 0.333), n - Math.round(n * 0.25) - Math.round(n * 0.333)];
      const outer = Math.min(610, w / 2 - 62); let from = 0;
      return share.map((count, k) => { const s = strand(outer - (2 - k) * 126, 585 + k * 128, count); const items = list.slice(from, from + count); from += count; return { ...s, items }; });
    }
    const cols = w < 560 ? 3 : w < 860 ? 5 : w < 1130 ? 7 : 8; return Array.from({ length: Math.ceil(n / cols) }, (_, i) => ({ items: list.slice(i * cols, i * cols + cols), cols }));
  }, [w, collar, list]);
  const gem = (c, style) => <li key={c.id} style={style}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => setId(c.id)}><Gem id={c.id} /><span className="gn-name">{soft(x(c.title))}</span></button></li>;
  return (
    <div className={`gn${collar ? ' gn--collar' : ''}`} ref={box}>
      <Defs />
      {collar && <div className="gn-heart"><BigGem key={pick.id} f={pick} /><Picked f={pick} className="gn-text" /></div>}
      {collar && w > 0 && <><svg className="gn-chain" viewBox={`${-w / 2} -140 ${w} 1020`} style={{ width: w }} aria-hidden="true">{threads.map((t, i) => <path key={i} d={t.d} />)}</svg>
        {threads.map((t, k) => t.items.length > 0 && <ul key={k}>{t.items.map((c, i) => gem(c, { left: w / 2 + t.spots[i][0], top: t.spots[i][1] }))}</ul>)}</>}
      {!collar && threads.map((t, k) => <ul key={k} className="gn-row" style={{ '--n': t.cols }}>
        <svg className="gn-chain" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vectorEffect="non-scaling-stroke" d="M-4 -8Q50 208 104 -8" /></svg>
        {t.items.map((c, i) => { const u = (i + 0.5 + (t.cols - t.items.length) / 2) / t.cols; return gem(c, { gridColumn: i + 1, '--y': 4 * u * (1 - u), left: `${((t.cols - t.items.length) / 2 / t.cols) * 100}%` }); })}</ul>)}
      {!collar && <Pocket f={pick}><BigGem key={pick.id} f={pick} /></Pocket>}
    </div>
  );
}
