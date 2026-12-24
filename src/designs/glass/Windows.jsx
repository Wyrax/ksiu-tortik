// Вітражі: картина за п'ятьма стрілчастими вікнами і вікно-троянда з 48 скелець.
import { useEffect, useMemo, useRef } from 'react';
import { useCalm } from '../../core/hooks.js';

export const LEAD = '#0b0e18';
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const pt = (cx, cy, r, a) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;

const RINGS = [
  ['#fff3b8', '#ffe27a', '#fff8d8'], ['#ffc52e', '#ffb11b', '#ffd95c'], ['#ff8a1f', '#ff6b35', '#ffa640'], ['#ea1f44', '#d4143c', '#ff4b5c'],
  ['#ff8db0', '#e0447c', '#c21b5d'], ['#1c4fd6', '#2f74ea', '#12349c'], ['#58c2ee', '#1c4fd6', '#1a8fc4'], ['#0f9d63', '#12349c', '#35b98a'],
];
function rays() {
  const r = rnd(31); const cx = 720, cy = 402; const N = 30; const radii = [96, 178, 262, 352, 452, 566, 700, 860, 1080]; const out = []; const cuts = Array.from({ length: N + 1 }, (_, i) => Math.PI + (i / N) * Math.PI + (i && i < N ? (r() - 0.5) * 0.05 : 0)); cuts[0] -= 0.45; cuts[N] += 0.45;
  const off = Array.from({ length: N }, () => radii.map((_, k) => (r() - 0.5) * 34 * (k ? 1 : 0)));
  for (let k = 0; k < radii.length - 1; k++) for (let i = 0; i < N; i++) { const a = cuts[i], b = cuts[i + 1]; const r0 = radii[k] + off[i][k], r1 = radii[k + 1] + off[i][k + 1]; const set = RINGS[k]; out.push({ d: `M${pt(cx, cy, r0, a)}L${pt(cx, cy, r1, a)}L${pt(cx, cy, r1, b)}L${pt(cx, cy, r0, b)}Z`, c: set[(r() * set.length) | 0], k }); }
  return out;
}
/** Зелень під горизонтом: три хвилясті ряди скелець. */
function garden() {
  const r = rnd(77); const greens = ['#0f9d63', '#0b7f58', '#35b98a', '#157a48', '#7dbb3a']; const y = (x, k) => 486 + k * 54 + Math.sin(x / 150 + k * 1.7) * 15; const out = [];
  for (let k = 0; k < 3; k++) for (let x = -250 - k * 30; x < 1700;) { const w = 74 + r() * 60; const e = x + w; out.push({ d: `M${x} ${y(x, k)}Q${x + w / 2} ${y(x + w / 2, k) - 8} ${e} ${y(e, k)}L${e} ${k === 2 ? 660 : y(e, k + 1)}L${x} ${k === 2 ? 660 : y(x, k + 1)}Z`, c: greens[(r() * 5) | 0] }); x = e; }
  return out;
}
const Citrus = ({ x, y, r, c, w = '#fff6d0' }) => <g transform={`translate(${x} ${y})`}><circle r={r} fill={c} /><circle r={r * 0.82} fill={w} />{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <path key={i} d={`M${pt(0, 0, r * 0.12, i * 0.785 + 0.08)}L${pt(0, 0, r * 0.72, i * 0.785 + 0.08)}A${r * 0.72} ${r * 0.72} 0 0 1 ${pt(0, 0, r * 0.72, i * 0.785 + 0.7)}Z`} fill={c} strokeWidth="3" />)}</g>;
const Berry = ({ x, y, r, c = '#d4143c' }) => <g transform={`translate(${x} ${y})`}><path d={`M0 ${-r}Q${r * 0.3} ${-r * 2.1} ${r * 1.5} ${-r * 2.4}`} fill="none" stroke="#0f9d63" strokeWidth={r * 0.28} /><circle r={r} fill={c} /><path d={`M${-r * 0.6} ${-r * 0.1}A${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.05} ${-r * 0.62}L${-r * 0.02} ${-r * 0.2}Z`} fill="#ffb3c4" strokeWidth="2.5" /></g>;
const Leaf = ({ x, y, a, s = 1, c = '#0f9d63' }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><path d="M0 0Q30-38 88-8 48 34 0 0Z" fill={c} /><path d="M0 0Q40-10 88-8" fill="none" strokeWidth="3" /></g>;

function Cake() {
  const layer = (y, h, w, cols) => cols.map((c, i) => { const n = cols.length; return <path key={`${y}${i}`} d={`M${720 - w / 2 + (i / n) * w} ${y}h${w / n}v${h}h${-w / n}Z`} fill={c} />; });
  return (
    <g stroke={LEAD} strokeWidth="6.5" strokeLinejoin="round" transform="translate(720 640) scale(0.73) translate(-720 -628)">
      <path d="M520 560H920L884 588H556Z" fill="#58c2ee" /><path d="M690 588h60v40h-60Z" fill="#2f74ea" />
      {layer(520, 40, 340, ['#ffc52e', '#ffe27a', '#ffb11b', '#ffc52e'])}{layer(494, 26, 340, ['#fff8ea', '#fff', '#f3ecdf'])}{layer(462, 32, 340, ['#d4143c', '#ea1f44', '#a50f2e', '#ea1f44', '#d4143c'])}{layer(436, 26, 340, ['#fff', '#f3ecdf', '#fff8ea'])}{layer(398, 38, 340, ['#ffb11b', '#ffc52e', '#ffe27a', '#ffc52e'])}
      <path d="M538 398V348Q540 296 720 294 900 296 902 348V398Q888 440 868 404 850 456 826 402 806 432 786 402 762 470 738 402 716 434 694 402 672 460 648 402 628 430 606 402 584 448 566 402 550 424 538 398Z" fill="#ff8db0" /><path d="M560 352Q600 318 690 314L684 338Q606 342 572 372Z" fill="#ffd3e0" /><path d="M770 316Q850 322 880 356L866 372Q830 344 768 338Z" fill="#ffb0c9" />
      <Berry x={640} y={274} r={30} /><Berry x={800} y={274} r={30} /><Berry x={720} y={262} r={40} c="#ea1f44" />
    </g>
  );
}
/** Стрілчасте вікно: ліва межа, права, верхівка, низ. */
const lancet = (a, b, top, bottom) => { const m = (a + b) / 2, w = b - a; const s = top + w * 0.9; return `M${a} ${bottom}V${s}Q${a} ${top + w * 0.32} ${m} ${top}Q${b} ${top + w * 0.32} ${b} ${s}V${bottom}Z`; };
const ARCHES = [[-232, 0, 206], [24, 256, 132], [280, 530, 66], [554, 886, -14], [910, 1160, 66], [1184, 1416, 132], [1440, 1672, 206]].map(([a, b, t]) => lancet(a, b, t, 640));

export function HeroWindow() {
  const [panes, lawn] = useMemo(() => [rays(), garden()], []); const ref = useRef(null); const calm = useCalm();
  useEffect(() => { if (calm) return; const el = ref.current; const move = (e) => { const r = el.getBoundingClientRect(); el.style.setProperty('--lx', `${((e.clientX - r.left) / r.width) * 100}%`); el.style.setProperty('--ly', `${((e.clientY - r.top) / r.height) * 100}%`); }; const h = el.parentElement; h.addEventListener('pointermove', move); return () => h.removeEventListener('pointermove', move); }, [calm]);
  return (
    <div className="sg-window" ref={ref} aria-hidden="true">
      <svg viewBox="-260 -20 1960 660" preserveAspectRatio="xMidYMax slice">
        <defs><clipPath id="sg-arches">{ARCHES.map((d) => <path key={d} d={d} />)}</clipPath><filter id="sg-ripple" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="3" seed="5" /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 2.4 -1.1" /></filter></defs>
        <g clipPath="url(#sg-arches)"><rect x="-260" y="-20" width="1960" height="660" fill={LEAD} /><circle cx="720" cy="402" r="118" fill="#fffbe0" />
          <g stroke={LEAD} strokeWidth="5" strokeLinejoin="round">{panes.map((p, i) => <path key={i} d={p.d} fill={p.c} />)}{lawn.map((p, i) => <path key={`l${i}`} d={p.d} fill={p.c} />)}</g>
          <g stroke={LEAD} strokeWidth="5" strokeLinejoin="round"><Citrus x={-116} y={390} r={62} c="#ffb11b" /><Leaf x={-110} y={470} a={-60} /><Leaf x={-120} y={476} a={-140} c="#35b98a" /><Berry x={-170} y={556} r={32} c="#7d2bb0" /><Berry x={-70} y={566} r={28} /><Citrus x={1556} y={392} r={62} c="#9fd23c" w="#f2ffd0" /><Leaf x={1560} y={474} a={-50} /><Leaf x={1550} y={478} a={-130} c="#35b98a" /><Berry x={1500} y={560} r={30} /><Berry x={1606} y={552} r={32} c="#1c4fd6" /><Citrus x={404} y={222} r={74} c="#ffb11b" /><Citrus x={1036} y={236} r={66} c="#ff8a1f" w="#ffe9c2" /><Citrus x={140} y={330} r={58} c="#9fd23c" w="#f2ffd0" /><Leaf x={150} y={430} a={-40} s={1.1} /><Leaf x={110} y={460} a={-120} s={0.95} c="#35b98a" /><Berry x={90} y={520} r={34} /><Berry x={190} y={548} r={30} c="#7d2bb0" /><Berry x={1300} y={470} r={36} /><Berry x={1238} y={530} r={28} c="#1c4fd6" /><Citrus x={1306} y={312} r={54} c="#ea1f44" w="#ffd7de" /><Leaf x={1320} y={420} a={-30} s={1.05} /><Leaf x={420} y={400} a={-60} s={1.05} /><Leaf x={400} y={420} a={-150} s={0.95} c="#35b98a" /><Berry x={346} y={500} r={32} c="#1c4fd6" /><Berry x={420} y={548} r={36} /><Leaf x={1030} y={420} a={-110} s={1.05} c="#35b98a" /><Leaf x={1040} y={410} a={-20} s={1.05} /><Berry x={1000} y={540} r={33} /><Berry x={1092} y={504} r={30} c="#7d2bb0" /></g>
          <Cake /><g stroke={LEAD} strokeWidth="6">{[200, 380, 540].map((y) => <path key={y} d={`M-260 ${y}H540M900 ${y}H1700`} opacity="0.9" />)}</g>
          <rect x="-260" y="-20" width="1960" height="660" filter="url(#sg-ripple)" opacity="0.2" /></g>
        <g fill="none" stroke="#3a4257" strokeWidth="9">{ARCHES.map((d) => <path key={d} d={d} />)}</g>
      </svg>
      <i className="sg-beam" /><i className="sg-dusk" />
    </div>
  );
}

/** Стрілчасте віконце каталогу: промені кольорового скла й сам виріб. */
export function Lancet({ hues, children }) {
  const cuts = Array.from({ length: 10 }, (_, i) => Math.PI * 0.86 + (i / 9) * Math.PI * 1.28); const d = 'M8 392V150Q8 66 130 6Q252 66 252 150V392Z'; const id = `sg-l${hues[0].slice(1)}`;
  return <span className="sg-lancet" aria-hidden="true"><svg viewBox="0 0 260 400"><clipPath id={id}><path d={d} /></clipPath><g clipPath={`url(#${id})`} stroke={LEAD} strokeWidth="4"><rect width="260" height="400" fill={hues[2]} />{[70, 128, 196, 330].map((r, k, all) => k < 3 && cuts.slice(0, -1).map((a, i) => <path key={`${k}${i}`} fill={k ? hues[(i + k) % 3] : '#fff3c4'} d={`M${pt(130, 246, r, a)}L${pt(130, 246, all[k + 1], a)}L${pt(130, 246, all[k + 1], cuts[i + 1])}L${pt(130, 246, r, cuts[i + 1])}Z`} />))}<circle cx="130" cy="246" r="82" fill="#fffbe6" /><path d="M0 336H260V400H0ZM66 336V400M130 336V400M194 336V400" fill={hues[1]} /></g><path d={d} fill="none" stroke={LEAD} strokeWidth="11" /></svg>{children}</span>;
}
/** Чотирилисник для декору. */
export function Quatrefoil({ hue, children }) {
  const d = 'M100 12A44 44 0 0 1 144 56A44 44 0 0 1 144 144A44 44 0 0 1 56 144A44 44 0 0 1 56 56A44 44 0 0 1 100 12Z';
  return <span className="sg-quatre" aria-hidden="true"><svg viewBox="0 0 200 200"><path d={d} fill={hue} stroke={LEAD} strokeWidth="9" strokeLinejoin="round" /><path d="M100 100 52 52M100 100 148 52M100 100 148 148M100 100 52 148" stroke={LEAD} strokeWidth="4" /><circle cx="100" cy="100" r="55" fill="#fffbe6" stroke={LEAD} strokeWidth="4" /></svg>{children}</span>;
}

/* ── Троянда ── */
export const HUES = { choco: ['#a8521c', '#8a3d12', '#c4682a'], berry: ['#d4143c', '#ea1f44', '#b0103a'], fruit: ['#ff7a1f', '#ff9238', '#f4611a'], citrus: ['#ffc52e', '#ffd95c', '#f7b200'], nuts: ['#0f9d63', '#35b98a', '#0b7f58'], coffee: ['#1c4fd6', '#2f74ea', '#12349c'] };
const petal = (a0, a1, r0, r1, bulge) => { const m = (a0 + a1) / 2; return `M${pt(0, 0, r0, a0)}L${pt(0, 0, r1, a0)}Q${pt(0, 0, r1 + bulge, m - (a1 - a0) * 0.22)} ${pt(0, 0, r1 + bulge * 0.9, m)}Q${pt(0, 0, r1 + bulge, m + (a1 - a0) * 0.22)} ${pt(0, 0, r1, a1)}L${pt(0, 0, r0, a1)}A${r0} ${r0} 0 0 0 ${pt(0, 0, r0, a0)}Z`; };
export function Rose({ items, found, current, onPick, children }) {
  const n = items.length; const step = (Math.PI * 2) / n; const i = items.findIndex((f) => f.id === current); const turn = useRef(0);
  const want = i < 0 ? 0 : -((i + 0.5) / n) * 360; turn.current += ((((want - turn.current) % 360) + 540) % 360) - 180; // найкоротший шлях
  return (
    <div className="sg-rose"><svg viewBox="-500 -500 1000 1000" aria-hidden="true">
      <circle r="497" fill={LEAD} /><g className="sg-rose-in" style={{ transform: `rotate(${turn.current}deg)` }} stroke={LEAD} strokeWidth="5" strokeLinejoin="round">
        {items.map((f, k) => { const a0 = -Math.PI / 2 + k * step; const h = HUES[f.tags[0]]; return (
          <g key={f.id} className={`sg-pane${found.has(f.id) ? '' : ' is-off'}${f.id === current ? ' is-on' : ''}`} onClick={found.has(f.id) ? () => onPick(f.id) : undefined}>
            <path d={petal(a0, a0 + step, 352, 462, 22)} fill={h[k % 3]} /><path d={`M${pt(0, 0, 262, a0)}L${pt(0, 0, 352, a0)}L${pt(0, 0, 352, a0 + step)}L${pt(0, 0, 262, a0 + step)}Z`} fill={h[(k + 1) % 3]} /><path d={`M${pt(0, 0, 382, a0 + step * 0.5)}L${pt(0, 0, 408, a0 + step * 0.72)}L${pt(0, 0, 440, a0 + step * 0.5)}L${pt(0, 0, 408, a0 + step * 0.28)}Z`} fill="#fff7dc" strokeWidth="3" /></g>); })}
        {Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2; const b = a + Math.PI / 8; return <g key={k}><path d={`M${pt(0, 0, 186, a)}L${pt(0, 0, 262, a)}L${pt(0, 0, 262, b)}L${pt(0, 0, 186, b)}Z`} fill={k % 2 ? '#12349c' : '#58c2ee'} /><circle cx={Math.cos(a + 0.196) * 223} cy={Math.sin(a + 0.196) * 223} r="24" fill={k % 2 ? '#ffc52e' : '#ea1f44'} /></g>; })}
      </g><circle r="186" fill={LEAD} /><path d="M-15-498H15L0-466Z" fill="#fff7dc" /></svg>
      <div className="sg-eye">{children}</div></div>
  );
}
