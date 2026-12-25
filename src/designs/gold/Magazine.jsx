import { useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, soft, useFirst } from './Flavours.jsx';

const words = { back: { uk: 'Гортати назад', en: 'Previous page', sq: 'Faqja e mëparshme' }, next: { uk: 'Гортати далі', en: 'Next page', sq: 'Faqja tjetër' }, list: { uk: 'Зміст', en: 'Contents', sq: 'Përmbajtja' } };
const pageOf = (c) => cakeFillings.indexOf(c) * 2 + 2;

const Shot = ({ c, alt = '' }) => <div className="gm-shot"><Photo id={c.id} alt={alt} sizes="(max-width: 1100px) 94vw, 660px" /><b className="gm-num">{pageOf(c)}</b></div>;
/** Права сторінка. still — лише картинка для аркуша, який саме перегортають. */
function Story({ c, still }) {
  const { t, x } = useApp();
  return (
    <div className="gm-story"><p className="gm-rubric">{c.tags.map((g) => t(`tag.${g}`)).join(', ')}</p>
      {still ? <div className="gm-text"><h3>{x(c.title)}</h3><p>{x(c.description)}</p><span className="gd-btn">{t('fillings.order')}</span></div> : <Picked f={c} className="gm-text" />}
      <div className="gm-macro"><Photo id={c.id} sizes="1000px" /></div><b className="gm-num">{pageOf(c) + 1}</b></div>
  );
}

/** Варіант 7: глянцевий журнал. Фото на всю сторінку, стаття поруч; аркуш справді перегортається, а знайти смак можна в змісті. */
export function Magazine({ f, pick, setId, compact }) {
  const { x } = useApp(); const calm = useCalm(); const mag = useRef(null); const [turn, setTurn] = useState(null); const { list } = f; const n = list.length; useFirst(list, pick, setId);
  const open = (c) => {
    if (c.id === pick.id) return; if (!calm) setTurn({ from: pick, next: pageOf(c) > pageOf(pick) }); setId(c.id);
    const r = mag.current.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.55) mag.current.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  };
  const leaf = (d) => { const i = list.indexOf(pick); open(list[i < 0 ? 0 : (i + d + n) % n]); };
  const from = turn?.from; const cols = compact ? 2 : 4;
  return (
    <div className="gm">
      <div className="gm-mag" ref={mag}>
        <Shot c={turn?.next && !compact ? from : pick} alt={x(pick.title)} /><Story c={pick} />
        {turn && !turn.next && !compact && <div className="gm-under" inert><Story c={from} still /></div>}
        {turn && <div key={`${from.id}-${pick.id}`} className={`gm-leaf ${turn.next || compact ? 'is-next' : 'is-back'}`} inert onAnimationEnd={(e) => e.target === e.currentTarget && setTurn(null)}>
          <div>{turn.next && !compact ? <Story c={from} still /> : <Shot c={from} />}</div>{!compact && <div>{turn.next ? <Shot c={pick} /> : <Story c={pick} still />}</div>}</div>}
        {n > 1 && ['back', 'next'].map((k) => <button key={k} type="button" className={`gm-corner gm-corner--${k}`} aria-label={x(words[k])} title={x(words[k])} onClick={() => leaf(k === 'next' ? 1 : -1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={k === 'next' ? 'm9 4 8 8-8 8' : 'M15 4 7 12l8 8'} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}
      </div>
      {n > 0 && <><p className="gm-title">{x(words.list)}</p><ul className="gm-list" style={{ gridTemplateRows: `repeat(${Math.ceil(n / cols)}, auto)` }}>{list.map((c) => <li key={c.id}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => open(c)}><Photo id={c.id} sizes="70px" /><span>{soft(x(c.title))}</span><i /><b>{pageOf(c)}</b></button></li>)}</ul></>}
    </div>
  );
}
