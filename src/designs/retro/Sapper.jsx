// «Сапер», де замість мін вишні: відкрийте все, крім них.
import { useMemo, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';

const N = 8, CHERRIES = 9;
const near = (i) => { const r = Math.floor(i / N), c = i % N; const out = []; for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (y >= 0 && y < N && x >= 0 && x < N && y * N + x !== i) out.push(y * N + x); return out; };
const plant = (safe) => { const keep = new Set([safe, ...near(safe)]); const spots = [...Array(N * N).keys()].filter((i) => !keep.has(i)); for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; } return new Set(spots.slice(0, CHERRIES)); };
const fresh = () => ({ cherries: null, open: new Set(), flags: new Set(), over: null });
const COLORS = ['', '#0000ff', '#007b00', '#e00000', '#00007b', '#7b0000', '#006060', '#000', '#555'];
const words = {
  hint: { uk: 'Знайдіть усі порожні клітинки. Вишень сховано: {n}.', en: 'Open every empty cell. Cherries hidden: {n}.', sq: 'Hapni çdo kuti bosh. Vishnja të fshehura: {n}.' },
  won: { uk: 'Перемога! Усі вишні цілі, можна пекти торт.', en: 'You won! All cherries are safe, time to bake.', sq: 'Fituat! Të gjitha vishnjat janë shëndoshë, koha për tortë.' },
  lost: { uk: 'Ви наступили на вишню. Нічого, буде соус.', en: 'You stepped on a cherry. Fine, it will be sauce.', sq: 'Shkelët një vishnjë. S’ka gjë, do bëhet salcë.' },
  again: { uk: 'Нова гра', en: 'New game', sq: 'Lojë e re' }, cell: { uk: 'Рядок {r}, стовпець {c}', en: 'Row {r}, column {c}', sq: 'Rreshti {r}, kolona {c}' },
};
export const Cherry = () => <svg viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true"><path d="M7 0h3v1H9v1H8v1H7v1H6V3H5v1H4v1H3V4h1V3h1V2h2V1Z" fill="#0a7a1c" /><path d="M2 5h3v1h1v3H5v1H2V9H1V6h1ZM7 4h2v1h1v3H9v1H7V8H6V5h1Z" fill="#d8002c" /><path d="M2 6h1v1H2ZM7 5h1v1H7Z" fill="#fff" /></svg>;
const Flag = () => <svg viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true"><path d="M6 1v5H5V5H3V4H2V3h1V2h2V1Z" fill="#d8002c" /><path d="M6 6v2h2v1h1v1H2V9h1V8h2V6Z" fill="#000" /></svg>;

export function Sapper() {
  const { x } = useApp(); const [g, setG] = useState(fresh);
  const count = useMemo(() => (i) => near(i).filter((k) => g.cherries?.has(k)).length, [g.cherries]);
  const say = (k, p) => x(words[k]).replace(/\{(\w)\}/g, (_, q) => p[q]);
  const step = (i) => setG((s) => {
    if (s.over || s.open.has(i) || s.flags.has(i)) return s;
    const cherries = s.cherries ?? plant(i); if (cherries.has(i)) return { ...s, cherries, over: 'lost', hit: i };
    const open = new Set(s.open); const q = [i];
    while (q.length) { const k = q.pop(); if (open.has(k) || s.flags.has(k)) continue; open.add(k); if (!near(k).some((m) => cherries.has(m))) q.push(...near(k)); }
    return { ...s, cherries, open, over: open.size === N * N - CHERRIES ? 'won' : null };
  });
  const flag = (e, i) => { e.preventDefault(); setG((s) => { if (s.over || s.open.has(i)) return s; const flags = new Set(s.flags); flags.has(i) ? flags.delete(i) : flags.add(i); return { ...s, flags }; }); };
  return (
    <div className="os-sapper">
      <div className="os-sapper-top"><span aria-hidden="true">{String(CHERRIES - g.flags.size).padStart(3, '0')}</span><button type="button" onClick={() => setG(fresh())}>{x(words.again)}</button><span aria-hidden="true">{String(g.open.size).padStart(3, '0')}</span></div>
      <div className="os-field">{[...Array(N * N).keys()].map((i) => {
        const open = g.open.has(i); const n = open ? count(i) : 0; const boom = g.over && g.cherries?.has(i);
        return <button key={i} type="button" className={`${open || boom ? 'is-open' : ''}${g.hit === i && g.over === 'lost' ? ' is-hit' : ''}`} style={n ? { color: COLORS[n] } : undefined} aria-label={`${say('cell', { r: Math.floor(i / N) + 1, c: (i % N) + 1 })}${n ? `: ${n}` : ''}`} onClick={() => step(i)} onContextMenu={(e) => flag(e, i)}>{boom ? <Cherry /> : g.flags.has(i) ? <Flag /> : n || ''}</button>;
      })}</div>
      <p role="status">{g.over ? x(words[g.over]) : say('hint', { n: CHERRIES })}</p>
    </div>
  );
}
