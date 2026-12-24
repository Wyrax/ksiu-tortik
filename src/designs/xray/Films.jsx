// Малюнки «Рентгену»: той самий торт зовні й наскрізь, кардіограма, печатка.
const HEART = 'M0 34C-46 2-44-38-18-40-8-41-2-34 0-28 2-34 8-41 18-40 44-38 46 2 0 34Z';
/** Яруси: [ліво, верх, ширина, висота] */
const TIERS = [[70, 392, 460, 166], [142, 236, 316, 156], [212, 104, 176, 132]];
const drip = ([x, y, w], n, lens) => { const s = w / n; let d = `M${x - 8} ${y + 8}Q${x - 8} ${y - 8} ${x + 10} ${y - 9}Q${x + w / 2} ${y - 17} ${x + w - 10} ${y - 9}Q${x + w + 8} ${y - 8} ${x + w + 8} ${y + 8}V${y + 16}`; for (let i = n - 1; i >= 0; i--) { const l = lens[i % lens.length]; const a = x + (i + 1) * s + (i === n - 1 ? 8 : 0), b = x + i * s - (i ? 0 : 8); d += `V${y + l}Q${(a + b) / 2} ${y + l + s * 0.85} ${b} ${y + l}V${y + 16}`; } return `${d}Z`; };
const CHERRIES = [[250, 78], [300, 66], [350, 78], [275, 88], [326, 88]];
const Stand = ({ c, d }) => <><path d="M36 558H564L548 580H52Z" fill={c} /><path d="M276 580H324L336 628H264Z" fill={d} /><path d="M208 628H392V640H208Z" fill={c} /></>;

export const CakeOut = () => (
  <svg viewBox="0 0 600 640" aria-hidden="true"><Stand c="#fff" d="#c9d8e2" />
    {TIERS.map(([x, y, w, h], i) => <g key={y}><path d={`M${x} ${y}H${x + w}V${y + h}H${x}Z`} fill={['#ffd9d2', '#fff', '#ffd9d2'][i]} /><path d={`M${x + w - w * 0.16} ${y}H${x + w}V${y + h}H${x + w - w * 0.16}Z`} fill="#0a1a2a" opacity="0.07" />{Array.from({ length: Math.round(w / 26) }, (_, k, n = Math.round(w / 26)) => <circle key={k} cx={x + ((k + 0.5) * w) / n} cy={y + h - 5} r={w / n / 2 + 1} fill={['#fff', '#ffc9c0', '#fff'][i]} />)}<path d={drip(TIERS[i], [9, 7, 5][i], [[34, 58, 26, 46, 30], [28, 50, 34, 24], [30, 22, 44]][i])} fill={['#d9141e', '#5b2413', '#d9141e'][i]} /></g>)}
    <path d="M142 336H458V362H142Z" fill="#2f6fd6" /><path d="M300 349C260 312 226 322 232 349S268 382 300 349C340 312 374 322 368 349S332 382 300 349Z" fill="#2f6fd6" /><path d="M296 350 270 400 290 394 300 410 304 352ZM304 350 334 398 316 394 306 408Z" fill="#1c4fa8" /><circle cx="300" cy="349" r="13" fill="#1c4fa8" />
    {CHERRIES.map(([x, y]) => <g key={x}><path d={`M${x} ${y - 12}Q${x + 4} ${y - 40} ${x + 22} ${y - 48}`} fill="none" stroke="#5b2413" strokeWidth="4" strokeLinecap="round" /><circle cx={x} cy={y} r="19" fill="#d9141e" /><circle cx={x - 6} cy={y - 7} r="5" fill="#fff" opacity="0.85" /></g>)}</svg>
);
/** Те саме наскрізь: коржі як ребра, у вишень кісточки, а всередині серце. */
export const CakeIn = () => (
  <svg viewBox="0 0 600 640" aria-hidden="true"><defs><radialGradient id="xr-g" cx="0.5" cy="0.5" r="0.62"><stop stopColor="#9fd8ff" stopOpacity="0.16" /><stop offset="1" stopColor="#bfe6ff" stopOpacity="0.46" /></radialGradient><filter id="xr-b" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
    <g opacity="0.8"><Stand c="#d7efff" d="#7fb6da" /></g>
    <g filter="url(#xr-b)">{TIERS.map(([x, y, w, h], i) => <g key={y}><path d={`M${x} ${y}H${x + w}V${y + h}H${x}Z`} fill="url(#xr-g)" stroke="#d7efff" strokeWidth="3" />{Array.from({ length: 4 }, (_, k) => { const yy = y + 16 + k * (h / 4.1); const b = i === 1 ? 26 : 10; return <path key={k} d={`M${x + 8} ${yy + b}Q${x + w / 2} ${yy - b} ${x + w - 8} ${yy + b}`} fill="none" stroke="#dff3ff" strokeOpacity={0.5 + (k % 2) * 0.3} strokeWidth={k % 2 ? 7 : 15} strokeLinecap="round" />; })}</g>)}
      {[[120, 474], [172, 520], [236, 470], [372, 512], [428, 468], [482, 520], [312, 528], [198, 300], [404, 306], [252, 196], [346, 200], ...CHERRIES].map(([x, y]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="19" fill="#bfe6ff" fillOpacity="0.4" stroke="#dff3ff" strokeWidth="2" /><ellipse cx={x} cy={y} rx="6" ry="8.500" fill="#fff" /></g>)}
      {[[150, 392, 166], [450, 392, 166], [212, 236, 322], [388, 236, 322]].map(([x, y, h]) => <path key={x} d={`M${x} ${y}V${y + h}`} stroke="#fff" strokeWidth="7" opacity="0.85" />)}
      <g transform="translate(300 316) scale(1.35)" className="xr-heart"><path d={HEART} fill="#fff" /></g></g></svg>
);

/** Кардіограма замовлення: кожна відповідь додає удар серця. */
export function Pulse({ done, total }) {
  const w = 1080 / total; let d = 'M0 90'; for (let i = 0; i < total; i++) { const x = i * w; d += i < done ? `H${x + w * 0.24}l${w * 0.07} -14 ${w * 0.07} 14h${w * 0.06}l${w * 0.05} 16 ${w * 0.08} -86 ${w * 0.08} 108 ${w * 0.06} -38h${w * 0.05}q${w * 0.08} -26 ${w * 0.14} 0H${x + w}` : `H${x + w}`; }
  return <svg className="xr-pulse" viewBox="0 0 1200 160" aria-hidden="true"><path key={done} d={d} pathLength="1" fill="none" stroke="#8fdcff" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /><g transform="translate(1136 88) scale(1.25)"><path className={done ? 'is-on' : ''} style={{ animationDuration: `${1.5 - (done / total) * 0.8}s` }} d={HEART} fill={done ? '#ff2b36' : '#35506a'} /></g></svg>;
}
export const Stamp = ({ name, city }) => (
  <svg className="xr-stamp" viewBox="-100 -100 200 200" aria-hidden="true"><g fill="none" stroke="#1f57c4"><circle r="94" strokeWidth="6" /><circle r="58" strokeWidth="3" /></g><path id="xr-ring" d="M0 69A69 69 0 1 1 .1 69" fill="none" /><text fill="#1f57c4" fontSize="24" fontWeight="700" textLength="400" lengthAdjust="spacing"><textPath href="#xr-ring">{`${name} ✚ ${city} ✚ `}</textPath></text><g transform="scale(1.05)"><path d={HEART} fill="#1f57c4" /></g></svg>
);
export const Scribble = () => <svg className="xr-scribble" viewBox="0 0 260 70" aria-hidden="true"><path d="M6 46C20 8 34 8 30 34S52 60 58 34 74 20 76 40 96 54 100 34 112 22 118 38 138 50 146 32 158 26 166 40 186 46 196 30 220 16 252 24M20 62Q120 50 226 58" fill="none" stroke="#1f3f9c" strokeWidth="4" strokeLinecap="round" /></svg>;
