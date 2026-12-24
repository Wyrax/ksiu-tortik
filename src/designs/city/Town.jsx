// Місто в ізометрії: будинки-торти, вулиці, дерева й фургон доставки.
import { memo, useId } from 'react';

/** Точка міста (x праворуч-униз, y ліворуч-униз, z угору) на екрані. */
export const P = (x, y, z = 0) => [x - y, (x + y) / 2 - z];
const poly = (...pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
/** Вночі кожен колір темнішає; --n на корені сторінки дорівнює 0 або 1. */
export const dusk = (c, k = 64) => `color-mix(in srgb, ${c}, #0d1342 calc(var(--n) * ${k}%))`;
const WINDOW = 'color-mix(in srgb, #c9efff, #ffe06b calc(var(--n) * 100%))';

/** Кольори шарів із фото, трохи яскравіші, щоб місто було святковим. */
export function candy(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min; let l = (max + min) / 2; const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 30 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4); l = 0.27 + l * 0.6; return `hsl(${h.toFixed(0)} ${Math.min(88, s * 125 + 12).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;
}
const FROST = { choco: '#7a3d1d', berry: '#ff9dbb', fruit: '#ffd08a', citrus: '#ffe75e', nuts: '#fff4dd', coffee: '#e9c49a' };

const Cherry = ({ x = 0, y = 0, r = 9, c = '#e8203f' }) => <g transform={`translate(${x} ${y})`}><path d={`M0 ${-r}q3 -11 12 -14`} fill="none" stroke={dusk('#3f8f3a')} strokeWidth="2.6" strokeLinecap="round" /><circle cy={-r * 0.4} r={r} fill={dusk(c, 45)} /><circle cx={-r * 0.35} cy={-r * 0.8} r={r * 0.27} fill={dusk('#fff', 45)} /></g>;
const Flower = ({ x, y, c, r = 5 }) => <g transform={`translate(${x} ${y})`} fill={dusk(c, 45)}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={Math.cos(a / 57.3) * r} cy={Math.sin(a / 57.3) * r * 0.8} r={r * 0.72} />)}<circle r={r * 0.6} fill={dusk('#ffd23f', 45)} /></g>;
/** Що стоїть на даху. */
function Top({ k }) {
  switch (k) {
    case 'berry': return <><Cherry x={-15} y={2} r={7.5} /><Cherry x={14} y={3} r={7.5} /><Cherry x={0} y={-3} r={9.5} /></>;
    case 'citrus': return <g transform="translate(0 -13)"><circle r="17" fill={dusk('#ff9f1c', 45)} /><circle r="13.5" fill={dusk('#fff3c4', 45)} />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-2.4 5-11.6A12 12 0 0 0-5-11.6Z" fill={dusk('#ffb52e', 45)} />)}</g>;
    case 'fruit': return <g transform="translate(0 -8)"><circle cx="-5" r="11" fill={dusk('#ff9a5c', 45)} /><circle cx="6" cy="1" r="10" fill={dusk('#ffb06b', 45)} /><path d="M0-9Q8-24 22-18 14-6 0-9Z" fill={dusk('#4aa845')} /></g>;
    case 'nuts': return <>{[[-14, 1], [13, 3], [0, -6]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><ellipse rx="8.5" ry="9.5" cy="-4" fill={dusk('#b9742f', 45)} /><path d="M-8.5-6A8.5 9 0 0 1 8.5-6Q0-1-8.5-6Z" fill={dusk('#7c4717', 45)} /></g>)}</>;
    case 'coffee': return <g transform="translate(0 -4)"><path d="M-13-16H13L9 4H-9Z" fill={dusk('#fff', 45)} /><path d="M13-12q11 0 8 8-3 5-10 4" fill="none" stroke={dusk('#fff', 45)} strokeWidth="4" /><ellipse cy="-16" rx="13" ry="5" fill={dusk('#5c3015', 45)} /></g>;
    case 'plain': return <g fill={dusk('#fff', 45)}>{[[-34, 0], [-17, 8.5], [0, 17], [17, 8.5], [34, 0], [17, -8.5], [0, -17], [-17, -8.5]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.6" />)}</g>;
    case 'flowers': return <><Flower x={-20} y={2} c="#ff5f9e" r={6.5} /><Flower x={20} y={2} c="#fff" r={6.5} /><Flower x={-2} y={-11} c="#ff8a3d" r={7} /><Flower x={2} y={11} c="#b765ff" r={7} /></>;
    case 'photo': return <g transform="translate(0 -4)"><path d="M-20 4V-8M20 4V-8" stroke={dusk('#5a4a7a')} strokeWidth="4" /><rect x="-32" y="-50" width="64" height="44" rx="4" fill={dusk('#fff', 25)} /><rect x="-27" y="-45" width="54" height="34" fill={dusk('#5cc3ff', 25)} /><circle cx="14" cy="-36" r="6" fill={dusk('#ffd23f', 25)} /><path d="M-27-11-8-34 8-18 15-24 27-11Z" fill={dusk('#3f9e4a', 25)} /></g>;
    case 'custom': return <g transform="translate(0 -4)"><path d="M0 6V-52" stroke={dusk('#5a4a7a')} strokeWidth="4" strokeLinecap="round" /><path d="M2-52H42L32-39 42-26H2Z" fill={dusk('#ff4d3d', 35)} /><path d="m20-48 2.6 5.6 6 .7-4.500 4.100 1.200 6-5.300-3-5.300 3 1.200-6-4.500-4.100 6-.7Z" fill={dusk('#ffd23f', 25)} /></g>;
    default: return <><path d="M-16 4-10-24 4-20-2 8Z" fill={dusk('#4a2210', 45)} /><path d="M2 7 6-17 19-13 14 9Z" fill={dusk('#6b3417', 45)} /></>;
  }
}
/** Глазур, що стікає стіною завширшки w. */
const drips = (w, seed, base = 8) => { const n = 5, d = w / n; let p = `M0 0H${w}V${base}`; for (let i = 0; i < n; i++) p += `q${-d / 2} ${16 + ((seed * 7 + i * 5) % 4) * 9} ${-d} 0`; return `${p}Z`; };

export const House = memo(function House({ x = 0, y = 0, s = 58, colors, tag = 'choco', top = tag, frost = FROST[tag] ?? '#fff', seed = 1, floors = colors.length, roof = true, round = false, fh = 17, className = '', onClick }) {
  const [X, Y] = P(x, y); const H = floors * fh; const list = colors.slice(0, floors); const id = useId(); const r = s * 0.94, q = r / 2, cy = s / 2; const win = (i) => ({ fill: WINDOW, transitionDelay: `${((seed * 13 + i * 29) % 40) * 0.03}s` });
  const band = (z0, z1, c, i) => <path key={i} d={`M${-r} ${cy - z1}A${r} ${q} 0 0 0 ${r} ${cy - z1}V${cy - z0}A${r} ${q} 0 0 1 ${-r} ${cy - z0}Z`} fill={dusk(c)} />;
  return (
    <g transform={`translate(${X.toFixed(1)} ${Y.toFixed(1)})`} className={className} onClick={onClick}>
      <path d={round ? `M0 ${cy - q}L64 ${cy - q - 26}Q${r + 60} ${cy - 24} ${r + 20} ${cy + 6}L0 ${cy + q}Z` : `M0 0L46-23 ${s + 46} ${s / 2 - 23} ${s} ${s / 2} 0 ${s}Z`} fill="#0d1342" opacity="0.13" />
      {round ? (
        <>
          <defs><linearGradient id={id}><stop stopColor="#fff" stopOpacity=".16" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#120a3a" stopOpacity=".32" /></linearGradient></defs>
          {list.map((c, i) => band(i * fh, (i + 1) * fh + 0.5, candy(c), i))}{list.map((_, i) => band((i + 1) * fh - 4, (i + 1) * fh, '#fff6e6', `c${i}`))}<path d={`M${-r} ${cy - H}V${cy}A${r} ${q} 0 0 0 ${r} ${cy}V${cy - H}Z`} fill={`url(#${id})`} />
          {[-0.72, -0.3, 0.16, 0.6].map((a, i) => Array.from({ length: floors >> 1 }, (_, f) => <rect key={`${a}${f}`} className="ct-win" style={win(i + f * 4)} x={Math.sin(a) * r - 5} y={cy + Math.cos(a) * q - (f * 2 + 2) * fh + 3} width={9.500 - Math.abs(a) * 3} height="11" rx="4" />))}<path d={`M-9 ${cy + q}V${cy + q - 15}a7 7 0 0 1 14 0V${cy + q}Z`} fill={dusk('#c62a47')} />
          {roof && <><path d={`M${-r - 3} ${cy - H}V${cy - H + 7}${[0, 1, 2, 3, 4, 5].map((i) => { const a0 = Math.PI - (i * Math.PI) / 6, a1 = a0 - Math.PI / 6; const l = 14 + ((seed * 5 + i * 7) % 4) * 6; const x0 = Math.cos(a0) * (r + 3), y0 = cy - H + 7 + Math.sin(a0) * q, x1 = Math.cos(a1) * (r + 3), y1 = cy - H + 7 + Math.sin(a1) * q; return `C${x0} ${y0 + l} ${x1} ${y1 + l} ${x1} ${y1}`; }).join('')}V${cy - H}Z`} fill={dusk(`color-mix(in srgb, ${frost}, #6b2a5a 12%)`)} /><ellipse cy={cy - H} rx={r + 3} ry={q + 1.5} fill={dusk(frost)} /></>}
        </>
      ) : (
        <>
          {[0, 1].map((side) => (
            <g key={side} transform={side ? `matrix(1 -.5 0 1 0 ${s - H})` : `matrix(1 .5 0 1 ${-s} ${s / 2 - H})`}>
              {list.map((c, i) => <rect key={i} y={H - (i + 1) * fh} width={s} height={fh + 0.6} fill={dusk(candy(c))} />)}{list.map((_, i) => <rect key={i} y={H - (i + 1) * fh} width={s} height="4" fill={dusk('#fff6e6')} />)}
              <rect width={s} height={H} fill="#1a0c40" opacity={side ? 0.2 : 0} />
              {Array.from({ length: floors >> 1 }, (_, f) => [0.16, 0.44, 0.72].map((u, i) => !(f === 0 && i === 1 && !side) && <rect key={`${u}${f}`} className="ct-win" style={win(i + f * 3 + side * 7)} x={u * s} y={H - (f * 2 + 2) * fh + 6} width="8.5" height="11.500" rx="2.500" />))}{!side && <path d={`M${s * 0.41} ${H}V${H - 18}a6 6 0 0 1 12 0V${H}Z`} fill={dusk('#c62a47')} />}
              {roof && <path d={drips(s, seed + side * 3)} fill={dusk(`color-mix(in srgb, ${frost}, #6b2a5a ${side ? 26 : 10}%)`)} />}
            </g>))}
          <polygon points={poly([0, -H - (roof ? 2 : 0)], [s + 1, s / 2 - H], [0, s - H + 1], [-s - 1, s / 2 - H])} fill={dusk(roof ? frost : '#fff6e6')} />
        </>)}
      {roof && <g transform={`translate(0 ${s / 2 - H}) scale(${s / 58})`}><Top k={top} /></g>}
    </g>
  );
});

function Tree({ x, y, k }) {
  const [X, Y] = P(x, y); const c = ['#46a049', '#5cb84f', '#ff8fb5', '#3b8f55'][k % 4]; const r = 17 + (k % 3) * 4;
  return <g transform={`translate(${X.toFixed(1)} ${Y.toFixed(1)})`}><ellipse cx="12" cy="1" rx={r} ry={r * 0.42} fill="#0d1342" opacity=".13" /><rect x="-3" y="-20" width="6" height="21" fill={dusk('#9b6237')} /><circle cy={-18 - r * 0.8} r={r} fill={dusk(c)} /><circle cx={-r * 0.3} cy={-22 - r * 0.95} r={r * 0.45} fill={dusk('#fff')} opacity=".22" /></g>;
}
/** Дорога вздовж осі x (або y) з назвою, написаною на асфальті. */
function Road({ x0, x1, y0, y1, name, at = 30 }) {
  const along = x1 - x0 > y1 - y0; const mid = along ? (y0 + y1) / 2 : (x0 + x1) / 2; const a = along ? P(x0, mid) : P(mid, y0), b = along ? P(x1, mid) : P(mid, y1); const [tx, ty] = along ? P(x0 + at, mid + 8) : P(mid - 8, y0 + at);
  return <g><polygon points={poly(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1))} fill={dusk('#f4f0fa')} stroke={dusk('#d9d2ea')} strokeWidth="5" strokeLinejoin="round" />{!name && <path d={`M${a}L${b}`} stroke={dusk('#c9c0de')} strokeWidth="3" strokeDasharray="16 14" />}{name && <text transform={`matrix(1 .5 -1 .5 ${tx} ${ty})`} className="ct-road" fill="color-mix(in srgb, #4a4478, #cfd3ff calc(var(--n) * 100%))">{name}</text>}</g>;
}
/** Фургон, що їде вулицею. */
function Van({ x, y, to, calm, dur = 14 }) {
  const [X, Y] = P(x, y); const d = to - x; const box = (w, l, h, c, z = 0, ox = 0) => <g><polygon points={poly(P(ox, w, z), P(ox + l, w, z), P(ox + l, w, z + h), P(ox, w, z + h))} fill={dusk(c, 30)} /><polygon points={poly(P(ox + l, 0, z), P(ox + l, w, z), P(ox + l, w, z + h), P(ox + l, 0, z + h))} fill={dusk(`color-mix(in srgb, ${c}, #1a0c40 18%)`, 30)} /><polygon points={poly(P(ox, 0, z + h), P(ox + l, 0, z + h), P(ox + l, w, z + h), P(ox, w, z + h))} fill={dusk(`color-mix(in srgb, ${c}, #fff 40%)`, 30)} /></g>;
  return <g transform={`translate(${X} ${Y})`}><g>{!calm && <animateTransform attributeName="transform" type="translate" from="0 0" to={`${d} ${d / 2}`} dur={`${dur}s`} repeatCount="indefinite" />}<g transform={calm ? `translate(${d / 3} ${d / 6})` : undefined}><g fill="#2a2350">{[8, 38].map((u) => { const [a, b] = P(u, 20, 3); return <ellipse key={u} cx={a} cy={b} rx="5" ry="6" />; })}</g>{box(20, 32, 25, '#ff4d3d', 4)}{box(20, 14, 16, '#ffd23f', 4, 32)}<g transform={`translate(${P(16, 10, 29).join(' ')})`}><Cherry r={7} /></g></g></g></g>;
}

/** items: {t:'house'|'tree'|'van', x, y, …}. Малюються від далеких до близьких. */
export const Town = memo(function Town({ view, items, roads, calm, label, children, className = '', fit = 'xMidYMid meet' }) {
  const sorted = [...items].sort((a, b) => a.x + a.y - b.x - b.y);
  return <svg viewBox={view} preserveAspectRatio={fit} className={className} aria-hidden="true">{label}{roads.map((r, i) => <Road key={i} {...r} />)}{sorted.map(({ t, key, ...it }, i) => (t === 'tree' ? <Tree key={key ?? i} {...it} /> : t === 'van' ? <Van key={key ?? i} calm={calm} {...it} /> : <House key={key ?? i} {...it} />))}{children}</svg>;
});
