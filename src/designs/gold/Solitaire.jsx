import { useMemo } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings, tagOrder } from '../../core/catalog.js';
import { useNarrow } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket, soft, useFirst } from './Flavours.jsx';

const words = { draw: { uk: 'Витягнути навмання', en: 'Draw a random card', sq: 'Tërhiq një letër' } };
// Масті: смакові групи.
const marks = {
  choco: <path d="M4 3h16v18H4ZM12 3v18M4 9h16M4 15h16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />,
  berry: <><path d="M12 7c5-4 10 0 9 5-1 5-5 9-9 10-4-1-8-5-9-10-1-5 4-9 9-5Z" fill="currentColor" /><path d="M12 8C9 7 8 5 8 2c2 0 3 1 4 3 1-2 2-3 4-3 0 3-1 5-4 6Z" fill="#2c7a4b" /></>,
  fruit: <><path d="M12 7c3-2 9-1 9 6 0 5-4 9-6 9-1 0-2-1-3-1s-2 1-3 1c-2 0-6-4-6-9 0-7 6-8 9-6Z" fill="currentColor" /><path d="M12 7c0-3 1-5 4-6" fill="none" stroke="#2c7a4b" strokeWidth="2.4" strokeLinecap="round" /></>,
  citrus: <><circle cx="12" cy="12" r="10" fill="currentColor" /><path d="M12 12V4.500M12 12l6.500-3.700M12 12l6.500 3.700M12 12v7.500M12 12l-6.500 3.700M12 12 5.500 8.300" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></>,
  nuts: <><path d="M4 10c0 7 4 10 8 13 4-3 8-6 8-13Z" fill="currentColor" /><path d="M3 10c0-5 4-7 9-7s9 2 9 7Z" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" /></>,
  coffee: <><ellipse cx="12" cy="12" rx="7.500" ry="10" transform="rotate(28 12 12)" fill="currentColor" /><path d="M16 4c-6 4 0 9-8 16" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></>,
};
const Mark = ({ s }) => <svg className="gs-mark" data-suit={s} viewBox="0 0 24 24" aria-hidden="true">{marks[s]}</svg>;

/** Рівний розклад: по 8 карт у масті, і кожна карта лежить лише в тій групі, до якої справді належить. */
const suitOf = (() => {
  const cap = Math.ceil(cakeFillings.length / tagOrder.length); const put = Object.fromEntries(tagOrder.map((t) => [t, []]));
  const seat = (c, seen) => c.tags.some((t) => { if (seen.has(t)) return false; seen.add(t); if (put[t].length < cap) { put[t].push(c); return true; } const i = put[t].findIndex((g) => seat(g, seen)); if (i < 0) return false; put[t][i] = c; return true; });
  for (const c of cakeFillings) if (!seat(c, new Set())) put[c.tags[0]].push(c);
  return Object.fromEntries(tagOrder.flatMap((t) => put[t].map((c) => [c.id, t])));
})();

/** Варіант 9: пасьянс. Шість мастей-смаків по вісім карт; обрана карта перевертається й показує торт із двох боків, як дама чи король. */
export function Solitaire({ f, pick, setId }) {
  const { t, x } = useApp(); const { list, tag } = f; const compact = useNarrow(1399); const phone = useNarrow(700); useFirst(list, pick, setId);
  const piles = useMemo(() => {
    if (!tag) return tagOrder.map((s) => ({ s, cards: list.filter((c) => suitOf[c.id] === s) })).filter((p) => p.cards.length);
    const n = phone ? 2 : Math.min(6, Math.ceil(list.length / 3)); const cut = (i) => Math.ceil((i * list.length) / n); return Array.from({ length: n }, (_, i) => ({ s: tag, cards: list.slice(cut(i), cut(i + 1)) }));
  }, [list, tag, phone]);
  const suit = tag && pick.tags.includes(tag) ? tag : suitOf[pick.id]; const draw = () => { const rest = list.filter((c) => c.id !== pick.id); setId(rest[Math.floor(Math.random() * rest.length)].id); };
  const corner = <span className="gs-corner"><Mark s={suit} />{x(pick.title)}</span>;
  return (
    <div className="gs">
      {piles.length > 0 && <div className="gs-table">{piles.map((p, k) => <div key={k} className="gs-pile"><p>{(!tag || k === 0) && <><Mark s={p.s} />{t(`tag.${p.s}`)}</>}</p>
        <ul>{p.cards.map((c) => <li key={c.id} className={c.id === pick.id ? 'is-on' : ''}><span className={`gs-name ${/\S{14}/.test(x(c.title)) ? 'is-long' : ''}`}><Mark s={p.s} /><span>{soft(x(c.title))}</span></span><Photo id={c.id} sizes="190px" /><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} aria-label={x(c.title)} onClick={() => setId(c.id)} /></li>)}</ul></div>)}</div>}
      {compact ? <Pocket f={pick} /> : <div className="gs-hand"><div className="gs-big" key={pick.id}><div className="gs-face"><div role="img" aria-label={x(pick.title)}><Photo id={pick.id} sizes="460px" /><Photo id={pick.id} sizes="460px" /></div>{corner}<span aria-hidden="true">{corner}</span></div><div className="gs-back" /></div>
        <div className="gs-side"><Picked f={pick} className="gs-text" />{list.length > 1 && <button type="button" className="gd-btn gd-btn--line" onClick={draw}>{x(words.draw)}</button>}</div></div>}
    </div>
  );
}
