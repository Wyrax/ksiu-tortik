import { useLayoutEffect, useRef } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { useCalm } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, soft, useFirst } from './Flavours.jsx';

const words = { lucky: { uk: 'Здивуйте мене', en: 'Surprise me', sq: 'Më befasoni' } };
const paints = ['#ffd95a', '#ff9dbb', '#ffffff', '#ffb38a', '#dcdce4', '#a8dcf7', '#ffc7d6'];
const Shine = () => <svg className="gz-shine" viewBox="0 0 200 120" aria-hidden="true"><path d="M52 34c10-9 18-13 26-14M124 19c9 1 17 5 26 12M44 82c22 14 62 20 92 8" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.8" /><path d="M150 83c5-2 8-4 11-7" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.8" /></svg>;

/** Варіант 10: губи з логотипа, кожні з фото свого торта. Обрані розкриваються просто в мозаїці, решта плавно переїжджає. */
export function Kisses({ f, pick, setId }) {
  const { x } = useApp(); const calm = useCalm(); const grid = useRef(null); const old = useRef(null); const was = useRef(pick.id); const asked = useRef(false); const { list } = f; useFirst(list, pick, setId);
  // Після кожної зміни плитка їде зі свого старого місця на нове, а сама обрана лишається там, де її торкнулися.
  useLayoutEffect(() => {
    const now = new Map([...grid.current.children].map((li) => [li.dataset.id, [li.offsetLeft, li.offsetTop]]));
    const open = grid.current.querySelector('.is-open'); let shift = 0;
    if (open && was.current !== pick.id && old.current?.has(pick.id)) { shift = now.get(pick.id)[1] - old.current.get(pick.id)[1]; scrollBy({ top: shift, behavior: 'instant' }); if (asked.current) open.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
    was.current = pick.id; asked.current = false;
    if (old.current && !calm) for (const li of grid.current.children) {
      const a = old.current.get(li.dataset.id); const b = now.get(li.dataset.id); if (li === open) continue;
      if (!a) li.animate([{ opacity: 0, transform: 'scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
      else if (a[0] !== b[0] || a[1] + shift !== b[1]) li.animate([{ transform: `translate(${a[0] - b[0]}px, ${a[1] - b[1] + shift}px)` }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(0.3, 1, 0.4, 1)' });
    }
    old.current = now;
  }, [list, pick.id, calm]);
  const choose = (id) => { asked.current = true; setId(id); };
  const lucky = () => { const rest = list.filter((c) => c.id !== pick.id); choose(rest[Math.floor(Math.random() * rest.length)].id); };
  return (
    <ul className="gz" ref={grid}>{list.map((c) => { const i = cakeFillings.indexOf(c); const on = c.id === pick.id; return (
      <li key={c.id} data-id={c.id} className={on ? 'is-open' : undefined} style={{ '--c': paints[(i * 3 + Math.floor(i / 7)) % 7] }}>
        <button type="button" data-filling={c.id} aria-pressed={on} aria-label={on ? x(c.title) : undefined} onClick={() => choose(c.id)}>
          {on ? <span className="gz-full"><Photo id={c.id} sizes="(max-width: 1100px) 94vw, 560px" /></span>
            : <><span className="gz-kiss" style={{ rotate: `${((i * 29) % 25) - 12}deg` }}><span className="gz-lips"><Photo id={c.id} sizes="220px" /></span><Shine /></span><span className="gz-name">{soft(x(c.title))}</span></>}</button>
        {on && <Picked f={c} className="gz-text" />}</li>); })}
      {list.length > 1 && <li data-id="lucky" className="gz-lucky"><button type="button" onClick={lucky}><span className="gz-kiss"><span className="gz-lips" /><Shine /></span><span className="gz-name">{x(words.lucky)}</span></button></li>}</ul>
  );
}
