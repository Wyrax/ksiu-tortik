import { useApp } from '../../core/AppContext.jsx';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket } from './Flavours.jsx';

const Stick = ({ c, big }) => <span className={`gl-stick${big ? ' gl-stick--big' : ''}`} data-tag={c.tags[0]} aria-hidden="true"><span className="gl-bullet"><Photo id={c.id} sizes={big ? '260px' : '130px'} /></span><i className="gl-inner" /><i className="gl-case" /></span>;

/** Варіант 3: помади, пофарбовані фото тортів. Колір футляра показує смакову групу; обраний відтінок намазано поруч. */
export function Lipsticks({ f, pick, setId, compact }) {
  const { x } = useApp();
  return (
    <div className="gl">
      {f.list.length > 0 && <ul className="gl-shelf">{f.list.map((c) => <li key={c.id}><button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => setId(c.id)}><Stick c={c} /><span className="gl-name">{x(c.title).replace('Карамелізований', 'Карамелі\u00ADзований')}</span></button></li>)}</ul>}
      {compact ? <Pocket f={pick} /> : <div className="gl-try"><div className="gl-smear" key={pick.id}><Photo id={pick.id} alt={x(pick.title)} sizes="480px" /><Stick c={pick} big /></div><Picked f={pick} className="gl-text" /></div>}
    </div>
  );
}
