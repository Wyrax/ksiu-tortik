import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings } from '../../core/catalog.js';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket } from './Flavours.jsx';

// Глазур на цукерці: чотири малюнки, колір бере з торта.
const icing = ['M12 34C28 18 34 58 50 40S72 22 88 44M16 60C32 46 42 78 58 62S78 50 86 64', 'M22 22 78 78M40 14 86 60M14 40 60 86', 'M50 50m-7 0a7 7 0 1 1 14 0a14 14 0 1 1-28 0a21 21 0 1 1 42 0a28 28 0 0 1-28 28', 'M14 50H86M22 32H78M22 68H78'];
const shapes = ['50%', '26%', '50% 50% 50% 50% / 62% 62% 40% 40%', '20% 50%'];

/** Варіант 2: золота коробка. Обране лежить на відкинутій кришці; що не підійшло фільтру — «з'їдено», лишається порожній кошик. */
export function CandyBox({ f, pick, setId, compact }) {
  const { x, lang } = useApp(); const here = new Set(f.list.map((c) => c.id));
  const soft = (s) => (lang === 'uk' ? s.replace('Карамелізований', 'Карамелі\u00ADзований') : s);
  const shown = compact ? f.list : cakeFillings;
  return (
    <div className="gb">
      {!compact && <div className="gb-lid"><div className="gb-inside"><div className="gb-stay"><div className="gb-cut" key={pick.id}><Photo id={pick.id} alt={x(pick.title)} sizes="460px" /></div><Picked f={pick} className="gb-text" /></div></div></div>}
      {shown.length > 0 && <ul className="gb-tray">{shown.map((c) => { const i = cakeFillings.indexOf(c); const on = here.has(c.id); return (
        <li key={c.id} className={on ? '' : 'is-eaten'}>{on ? <button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => setId(c.id)}>
          <span className="gb-cup"><span className="gb-candy" style={{ borderRadius: shapes[(i * 7) % 4], rotate: `${((i * 37) % 24) - 12}deg` }}><Photo id={c.id} sizes="180px" /><svg viewBox="0 0 100 100" aria-hidden="true"><path d={icing[(i * 5) % 4]} stroke={c.colors[i % 2]} /></svg></span></span><span className="gb-name">{soft(x(c.title))}</span></button> : <span className="gb-cup" />}</li>); })}</ul>}
      {compact && <Pocket f={pick} />}
    </div>
  );
}
