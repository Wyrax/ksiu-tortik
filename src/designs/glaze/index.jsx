import '@fontsource-variable/unbounded/index.css';
import '@fontsource-variable/nunito/wght.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isStepDone, stepsFor } from '../../core/order.js';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Drips, MirrorGlaze } from './pour.jsx';
import './style.css';

const copy = {
  lines: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  lead: {
    uk: 'Глазур ще тепла. Обирайте торт, а ми дочекаємось, поки вона схопиться, і передамо його вам у Дурресі.',
    en: 'The glaze is still warm. Choose a cake, we’ll let it set and hand it to you in Durrës.',
    sq: 'Glazura është ende e ngrohtë. Zgjidhni tortën, ne e presim të ngurtësohet dhe jua dorëzojmë në Durrës.',
  },
  menu: { uk: 'Що стікає глазур’ю', en: 'What we pour it over', sq: 'Çfarë mbulojmë me glazurë' },
  drops: { uk: '48 крапель, 48 начинок', en: '48 drops, 48 fillings', sq: '48 pika, 48 mbushje' },
  dropsLead: { uk: 'Торкніться краплі, і вона розтечеться.', en: 'Touch a drop and it will spread.', sq: 'Prekni një pikë dhe ajo do të përhapet.' },
  decor: { uk: 'Поверх глазурі', en: 'On top of the glaze', sq: 'Mbi glazurë' },
  order: { uk: 'Заллємо ваш торт', en: 'Let’s glaze your cake', sq: 'Le ta glazurojmë tortën tuaj' },
  bottom: { uk: 'Тут глазур застигла', en: 'This is where the glaze has set', sq: 'Këtu glazura u ngurtësua' },
};

function Hero() {
  const { lang, t, x } = useApp();
  return (
    <section className="gz-hero">
      <MirrorGlaze />
      <h1 aria-label={t('brand')}>{copy.lines[lang].map((s) => <span key={s} aria-hidden="true">{s}</span>)}</h1>
      <div className="gz-hero-text"><p>{x(copy.lead)}</p><div><a className="gz-btn" href="#order">{t('nav.order')}</a><a className="gz-btn gz-btn--pale" href="#fillings">{t('nav.fillings')}</a></div></div>
    </section>
  );
}

/** П'ять довгих патьоків, на кінці кожного висить свій виріб. */
function Menu() {
  const app = useApp();
  return (
    <section className="gz-menu" id="menu">
      <h2>{app.x(copy.menu)}</h2>
      <ul>
        {menuData(app).map((c, i) => (
          <li key={c.id} className={`gz-hang gz-hang--${i}`}>
            <svg className="gz-neck" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H100C72 2 66 14 66 40 66 72 74 90 82 100H18C26 90 34 72 34 40 34 14 28 2 0 0Z" /><path className="gz-neck-shine" d="M42 12C41 40 41 60 36 84" /></svg>
            <div className="gz-drop"><Art id={c.id} /></div>
            <div className="gz-hang-text">
              <h3>{c.title}</h3><p>{c.description}</p>
              {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && <small>{r.note}</small>}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
              <button type="button" className="gz-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Крапля розтікається на весь екран: колом від місця, де торкнулися. */
function Puddle({ list, id, from, setId, close }) {
  const { t, x, startOrder } = useApp();
  const ref = useRef(null);
  const at = list.findIndex((f) => f.id === id); const f = list[at];
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  const go = (n) => setId(list[(at + n + list.length) % list.length].id);
  return (
    <dialog ref={ref} className="gz-puddle" aria-label={x(f.title)} style={{ '--cx': `${from.x}px`, '--cy': `${from.y}px` }} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === ref.current) close(); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}>
      <div className="gz-puddle-in">
        <div className="gz-puddle-photo" key={f.id}><Photo id={f.id} alt={x(f.title)} sizes="(max-width: 860px) 92vw, 760px" eager /></div>
        <div className="gz-puddle-text">
          <h3>{x(f.title)}</h3><p>{x(f.description)}</p>
          <button type="button" className="gz-btn gz-btn--mint" data-order={f.id} onClick={() => { close(); startOrder({ category: 'cake', variant: 'biscuit', filling: f.id }); }}>{t('fillings.order')}</button>
          <div className="gz-puddle-nav"><button type="button" onClick={() => go(-1)} aria-label={t('fillings.prev')}>←</button><button type="button" onClick={() => go(1)} aria-label={t('fillings.next')}>→</button><button type="button" onClick={close}>{t('fillings.close')}</button></div>
        </div>
      </div>
    </dialog>
  );
}

function Fillings() {
  const { t, x } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [open, setOpen] = useState(null);
  const back = useRef(null);
  return (
    <section className="gz-fill" id="fillings">
      <Drips color="#fbf8ff" seed={4} />
      <div className="gz-fill-head"><h2>{x(copy.drops)}</h2><p>{x(copy.dropsLead)}</p></div>
      <div className="gz-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      <ul className="gz-drops">
        {list.map((f) => (
          <li key={f.id}><button type="button" data-filling={f.id} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); back.current = e.currentTarget; setOpen({ id: f.id, x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}>
            <span className="gz-bead"><Photo id={f.id} sizes="240px" /></span><span className="gz-bead-name">{x(f.title)}</span>
          </button></li>
        ))}
      </ul>
      {!list.length && <div className="gz-none"><p>{t('fillings.none')}</p><button type="button" className="gz-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
      {open && list.some((f) => f.id === open.id) && <Puddle list={list} id={open.id} from={open} setId={(id) => setOpen({ ...open, id })} close={() => { setOpen(null); back.current?.focus({ preventScroll: true }); }} />}
    </section>
  );
}

function Decor() {
  const { t, x } = useApp();
  return (
    <section className="gz-decor" id="decor">
      <Drips color="#cdbaff" seed={9} />
      <h2>{x(copy.decor)}</h2>
      <ul>{decorStyles.map((d) => (
        <li key={d.id}><div className="gz-dip"><Art kind="decor" id={d.id} /></div>
          <div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></div></li>
      ))}</ul>
    </section>
  );
}

/** Торт у підсумку: що більше кроків готово, то нижче стікає глазур. */
function Gauge() {
  const { order } = useApp();
  const steps = order.category ? stepsFor(order) : [];
  const share = steps.length ? steps.filter((s) => isStepDone(s, order)).length / steps.length : 0;
  const drips = [[16, 14, 0.7], [47, 11, 1], [76, 15, 0.45], [109, 12, 0.86], [140, 14, 0.6], [172, 12, 1], [202, 13, 0.5]];
  return (
    <svg className="gz-gauge" viewBox="0 0 240 150" aria-hidden="true">
      <ellipse cx="120" cy="136" rx="116" ry="11" fill="#e4d8ff" />
      <path d="M12 40v84c0 9 48 16 108 16s108-7 108-16V40Z" fill="#fff6e8" /><path d="M12 78c0 9 48 16 108 16s108-7 108-16v10c0 9-48 16-108 16S12 97 12 88Z" fill="#8ff0cb" />
      <g fill="#5a28dd" style={{ '--k': share }}>{drips.map(([x, w, l]) => <rect key={x} className="gz-gauge-drip" x={x} y="34" width={w * 1.5} height={96 * l} rx={w * 0.75} style={{ '--l': l }} />)}</g>
      <ellipse cx="120" cy="38" rx="108" ry="19" fill="#6d3bf0" /><path d="M12 38c0 10 48 19 108 19s108-9 108-19v9c0 10-48 19-108 19S12 57 12 47Z" fill="#5a28dd" /><path d="M40 33c20-9 60-12 96-11" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

export default function Glaze() {
  const { t, x } = useApp();
  return (
    <div className="gz">
      <Hero />
      <main>
        <Menu /><Fillings /><Decor />
        <section className="gz-order" id="order">
          <Drips color="#a9f5d8" seed={21} />
          <h2>{x(copy.order)}</h2>
          <div className="gz-order-row"><OrderSteps art={artFor} /><OrderSummary><Gauge /></OrderSummary></div>
          <p className="gz-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="gz-end" id="contacts">
        <Drips color="#4a1cc4" seed={33} long={230} />
        <h2>{x(copy.bottom)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote />
      </footer>
    </div>
  );
}
