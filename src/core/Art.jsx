// Набір векторних ілюстрацій. Форми спільні, а фарби, контур і фактуру дає дизайн через змінні:
//   --a-line, --a-lw            контур
//   --a-sponge, --a-cream, --a-jam, --a-choco, --a-berry, --a-leaf, --a-box, --a-honey, --a-shine
const f = (name) => ({ fill: `var(--a-${name})` });
const LINE = { stroke: 'var(--a-line, none)', strokeWidth: 'var(--a-lw, 0)', strokeLinejoin: 'round', strokeLinecap: 'round' };
const INK = { fill: 'none', stroke: 'var(--a-line, var(--a-choco))', strokeWidth: 'max(var(--a-lw, 2.5), 2.5)', strokeLinecap: 'round', strokeLinejoin: 'round' };

const Berry = ({ x, y, r = 9, c = 'berry' }) => (
  <g><circle cx={x} cy={y} r={r} style={f(c)} /><circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.24} style={{ ...f('shine'), stroke: 'none' }} /></g>
);
const Leaf = ({ x, y, a = 0, s = 1 }) => <path d="M0 0C5-11 17-13 25-9 21 1 11 6 0 0Z" transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} style={f('leaf')} />;

function Slice({ layers, top = 'cream', children }) {
  let y = 66;
  return (
    <g>
      {layers.map(([c, h], i) => { const r = <rect key={i} x="22" y={y} width="156" height={h} style={f(c)} />; y += h; return r; })}
      <path d="M22 66 146 28q30 8 32 38Z" style={f(top)} />
      <path d="M22 66H178V74q-7 11-15 1-8 14-17 2-9 9-18-1-9 15-18 1-8 9-17 0-9 12-18-1-9 8-17-1-7 9-14 1-8 8-22-1Z" style={f(top)} />
      {children}
    </g>
  );
}
const Round = ({ x = 100, y = 58, rx = 58, ry = 15, h = 66, side = 'cream', top = 'cream' }) => (
  <g>
    <path d={`M${x - rx} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${x + rx} ${y + h}V${y}Z`} style={f(side)} />
    <ellipse cx={x} cy={y} rx={rx} ry={ry} style={f(top)} />
  </g>
);
const Cupcake = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M58 88H142L130 144Q100 152 70 144Z" style={f('choco')} />
    <path d="M76 92 82 145M92 92 94 148M108 92 106 148M124 92 118 145" style={{ ...INK, stroke: 'var(--a-cream)', strokeWidth: 2.5, opacity: 0.55 }} />
    <path d="M52 88Q46 66 72 64 66 44 90 42 92 24 112 18 112 32 118 42 138 46 130 64 156 68 148 88 100 102 52 88Z" style={f('cream')} />
    <path d="M62 80Q100 92 140 76M76 60Q102 70 128 56" style={{ ...INK, stroke: 'var(--a-jam)', strokeWidth: 3.5 }} />
    <Berry x={106} y={20} r={10} />
  </g>
);
const HEART = 'M100 138C40 100 38 52 68 42 86 36 97 48 100 58 103 48 114 36 132 42 162 52 160 100 100 138Z';

const shapes = {
  cake: () => <Slice layers={[['sponge', 16], ['cream', 8], ['sponge', 14], ['jam', 9], ['sponge', 17]]}><Berry x={136} y={42} r={11} /><Berry x={116} y={50} r={8} c="jam" /><Leaf x={146} y={38} a={-10} /></Slice>,
  medovik: () => <Slice layers={[['honey', 9], ['cream', 4], ['honey', 9], ['cream', 4], ['honey', 9], ['cream', 4], ['honey', 9], ['cream', 4], ['honey', 12]]}>
    <path d="M128 38l8-4 8 4v8l-8 4-8-4ZM112 46l8-4 8 4v8l-8 4-8-4Z" style={f('honey')} /></Slice>,
  napoleon: () => <Slice layers={[['sponge', 5], ['cream', 5], ['honey', 5], ['cream', 5], ['sponge', 5], ['cream', 5], ['honey', 5], ['cream', 5], ['sponge', 5], ['cream', 5], ['honey', 5], ['cream', 4], ['sponge', 5]]}>
    {[[70, 56], [92, 50], [112, 43], [134, 38], [150, 48], [126, 54], [104, 58], [146, 60]].map(([x, y], i) => <rect key={i} x={x} y={y} width="8" height="5" rx="1.5" transform={`rotate(${i * 37} ${x} ${y})`} style={f('honey')} />)}</Slice>,
  bento: () => <g>
    <path d="M34 76 48 20Q100 10 152 20L166 76Z" style={f('box')} />
    <Round x={100} y={62} rx={42} ry={12} h={34} side="cream" top="jam" />
    <path d="M100 70C86 62 88 54 94 55 98 55 100 58 100 60 100 58 102 55 106 55 112 54 114 62 100 70Z" style={f('cream')} />
    <path d="M26 78H174L164 132Q100 144 36 132Z" style={f('box')} /><path d="M26 78H174L172 90H28Z" style={{ ...f('box'), filter: 'brightness(1.08)' }} />
  </g>,
  cupcakes: () => <Cupcake />,
  mousse: () => <g><path d={HEART} style={f('jam')} /><path d="M64 60Q70 48 82 51" style={{ ...INK, stroke: 'var(--a-shine)', strokeWidth: 6 }} /><ellipse cx="100" cy="140" rx="52" ry="7" style={f('sponge')} /><Berry x={126} y={62} r={8} /></g>,
  set: () => <g><Round x={66} y={80} rx={44} ry={12} h={48} side="cream" top="jam" /><path d="M22 104A44 12 0 0 0 110 104V112A44 12 0 0 1 22 112Z" style={f('sponge')} /><Berry x={58} y={74} r={8} /><Berry x={74} y={76} r={7} c="choco" /><Cupcake x={88} y={38} s={0.7} /></g>,
  cube: () => <g><path d="M100 28 158 54 100 82 42 54Z" style={f('jam')} /><path d="M42 54 100 82V142L42 112Z" style={{ ...f('jam'), filter: 'brightness(.82)' }} /><path d="M158 54 100 82V142L158 112Z" style={{ ...f('jam'), filter: 'brightness(.66)' }} /><path d="M64 54 98 39" style={{ ...INK, stroke: 'var(--a-shine)', strokeWidth: 5 }} /><Leaf x={98} y={56} a={-14} /></g>,
  pickup: () => <g><path d="M46 58H154L162 142H38Z" style={f('box')} /><path d="M72 70V50a28 28 0 0 1 56 0V70" style={{ ...INK, strokeWidth: 6, stroke: 'var(--a-jam)' }} /><path d="M100 122C74 104 78 88 88 90 96 90 100 96 100 100 100 96 104 90 112 90 122 88 126 104 100 122Z" style={f('jam')} /></g>,
  delivery: () => <g><path d="M22 52H118V122H22Z" style={f('box')} /><path d="M118 72H150L176 98V122H118Z" style={f('jam')} /><path d="M128 80H146L160 98H128Z" style={f('shine')} />{[56, 146].map((x) => <g key={x}><circle cx={x} cy="124" r="16" style={f('choco')} /><circle cx={x} cy="124" r="6" style={f('cream')} /></g>)}<path d="M70 98C52 86 56 74 62 75 68 75 70 80 70 82 70 80 72 75 78 75 84 74 88 86 70 98Z" style={f('jam')} /></g>,
};
shapes.biscuit = shapes.cake;
shapes.heart = shapes.mousse;

const DRIP = 'M42 58A58 15 0 0 1 158 58V84q-7 12-14 0-8 24-16 4-8 14-16 2-9 28-18 0-8 10-16-2-8 20-16-2-9 10-20-4Z';
const decor = {
  minimal: () => <g><Round /><path d="M42 98A58 15 0 0 0 158 98" style={{ ...INK, stroke: 'var(--a-jam)', strokeWidth: 3 }} /><Berry x={100} y={55} r={6} /></g>,
  berries: () => <g><Round /><Leaf x={122} y={40} a={-24} /><Leaf x={70} y={46} a={200} s={0.9} />{[[76, 50, 10, 'berry'], [96, 44, 12, 'jam'], [116, 48, 10, 'berry'], [88, 58, 9, 'jam'], [106, 58, 10, 'berry']].map(([x, y, r, c], i) => <Berry key={i} x={x} y={y} r={r} c={c} />)}</g>,
  chocolate: () => <g><Round /><path d={DRIP} style={f('choco')} /><path d="M84 54 76 18 98 30 98 54ZM104 54 108 12 126 26 116 54Z" style={f('choco')} /></g>,
  flowers: () => <g><Round />{[[74, 46, 1], [104, 38, 1.25], [130, 50, 0.95]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-9" rx="6.5" ry="9" transform={`rotate(${a})`} style={f(i === 1 ? 'jam' : 'berry')} />)}<circle r="5" style={f('honey')} /></g>)}<Leaf x={52} y={58} a={200} s={0.8} /><Leaf x={146} y={56} a={0} s={0.8} /></g>,
  photo_print: () => <g><Round /><ellipse cx="100" cy="58" rx="46" ry="11" style={f('honey')} /><path d="M66 20H134V66H66Z" transform="rotate(-6 100 44)" style={f('shine')} /><g transform="rotate(-6 100 44)"><path d="M70 24H130V56H70Z" style={f('leaf')} /><path d="M100 27l4 8 9 1-6.500 6 1.500 9-8-4.500-8 4.500 1.500-9-6.500-6 9-1Z" style={f('honey')} /></g></g>,
  custom: () => <g><Round /><path d="M42 82q14 14 29 0t29 0 29 0 29 0" style={{ ...INK, stroke: 'var(--a-jam)', strokeWidth: 4 }} /><g transform="rotate(32 118 34)"><path d="M112 4H124V46L118 58 112 46Z" style={f('honey')} /><path d="M112 4H124V12H112Z" style={f('jam')} /><path d="M115 52 118 58 121 52Z" style={f('choco')} /></g><path d="M70 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM88 8l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" style={f('jam')} /></g>,
};

export function Art({ kind, id, className = '' }) {
  const draw = kind === 'decor' ? decor[id] : shapes[id];
  if (!draw) return null;
  return <svg className={`art art-${id} ${className}`} viewBox="0 0 200 160" aria-hidden="true"><g style={LINE}>{draw()}</g></svg>;
}
/** Для OrderSteps: art={artFor}. Смаки капкейків у сеті власних малюнків не мають. */
export const artFor = (kind, id) => ((kind === 'decor' ? decor : shapes)[id] ? <Art kind={kind} id={id} /> : null);

/** Повторювані «випадкові» числа: малюнок однаковий після кожного рендеру. */
export function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
