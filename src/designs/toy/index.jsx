import '@fontsource/montserrat-alternates/cyrillic-800.css';
import '@fontsource/montserrat-alternates/latin-800.css';
import '@fontsource/montserrat-alternates/latin-ext-800.css';
import '@fontsource-variable/geologica/wght.css';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings, useNarrow } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import './style.css';

const Scene = lazy(() => import('./Scene.jsx'));

const canDraw3D = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

const copy = {
  lead: { uk: 'Зберіть свій торт, як у дитинстві: шар на шар. А ми спечемо справжній, у Дурресі.', en: 'Build your cake the way you did as a kid, layer on layer. Then we’ll bake the real one in Durrës.', sq: 'Ndërtoni tortën si në fëmijëri, shtresë mbi shtresë. Pastaj ne pjekim të vërtetën, në Durrës.' },
  turn: { uk: 'Торт крутиться, потягніть його', en: 'Drag the cake to turn it', sq: 'Tërhiqeni tortën për ta rrotulluar' },
  menu: { uk: 'Що є в коробці', en: 'What’s in the box', sq: 'Çfarë ka në kuti' },
  layers: { uk: '48 наборів шарів', en: '48 sets of layers', sq: '48 grupe shtresash' },
  layersLead: { uk: 'Оберіть начинку, і торт перебереться в її кольори.', en: 'Pick a filling and the cake rebuilds itself in its colours.', sq: 'Zgjidhni një mbushje dhe torta rindërtohet me ngjyrat e saj.' },
  decor: { uk: 'Деталі для верхівки', en: 'Parts for the top', sq: 'Pjesë për majën' },
  decorLead: { uk: 'Натисніть, щоб приміряти на торт.', en: 'Tap one to try it on the cake.', sq: 'Shtypni për ta provuar mbi tortë.' },
  try: { uk: 'Приміряти', en: 'Try on', sq: 'Provoje' },
  order: { uk: 'Інструкція зі складання', en: 'Assembly instructions', sq: 'Udhëzime montimi' },
  end: { uk: 'Пишіть, спечемо справжній', en: 'Write to us and we’ll bake the real one', sq: 'Na shkruani dhe pjekim të vërtetën' },
};

/** Назва з кубиків. */
function Blocks() {
  const { t } = useApp();
  const name = t('brand');
  return <h1 className={`ty-blocks${name.length > 9 ? ' ty-blocks--long' : ''}`} aria-label={name}>{[...name].map((c, i) => <span key={i} aria-hidden="true" style={{ '--i': i, '--r': `${[-5, 3, -2, 6, -4, 2, -6, 4, -3, 5][i]}deg` }}>{c}</span>)}</h1>;
}

/** Який розділ зараз перед очима. */
function useSection(ids) {
  const [now, setNow] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && setNow(e.target.id)), { rootMargin: '-55% 0px -44% 0px' });
    ids.forEach((id) => io.observe(document.getElementById(id)));
    return () => io.disconnect();
  }, []);
  return now;
}

/** Поки гортаєте меню, на підставці стоїть той виріб, що посередині екрана. */
function useCentered(selector, cb) {
  useEffect(() => {
    const io = new IntersectionObserver((list) => list.forEach((e) => e.isIntersecting && cb(e.target.dataset.toy)), { rootMargin: '-58% 0px -41% 0px' });
    document.querySelectorAll(selector).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Details({ f }) {
  const { t, x, startOrder } = useApp();
  return (
    <div className="ty-card">
      <Photo id={f.id} alt={x(f.title)} sizes="(max-width: 900px) 92vw, 260px" />
      <div><h3>{x(f.title)}</h3><p>{x(f.description)}</p><button type="button" className="ty-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button></div>
    </div>
  );
}

function Fillings({ picked, pick, narrow }) {
  const { t, x } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  return (
    <section className="ty-sec" id="fillings">
      <h2>{x(copy.layers)}</h2><p className="ty-lead">{x(copy.layersLead)}</p>
      <div className="ty-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      <ul className="ty-tiles">
        {list.map((f) => (
          <li key={f.id} className={f.id === picked.id ? 'is-on' : ''}>
            <button type="button" data-filling={f.id} aria-pressed={f.id === picked.id} onClick={() => pick(f)}>
              <Photo id={f.id} sizes="200px" /><span className="ty-stack" aria-hidden="true">{f.colors.map((c, i) => <i key={i} style={{ background: c }} />)}</span><span className="ty-tile-name">{x(f.title)}</span>
            </button>
            {narrow && f.id === picked.id && <Details f={f} />}
          </li>
        ))}
      </ul>
      {!list.length && <div className="ty-none"><p>{t('fillings.none')}</p><button type="button" className="ty-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
    </section>
  );
}

export default function ToyCake() {
  const app = useApp();
  const { t, x, order } = app;
  const now = useSection(['top', 'menu', 'fillings', 'decor', 'order', 'contacts']);
  const narrow = useNarrow(900);
  const [picked, pick] = useState(() => cakeFillings.find((f) => f.id === 'rainbow') ?? cakeFillings[0]);
  const [shown, show] = useState('cake');
  const [top, setTop] = useState('flowers');
  useCentered('.ty-menu > li', show);
  const [three] = useState(canDraw3D);
  const inOrder = now === 'order' || now === 'contacts';
  const chosen = inOrder && order.filling ? cakeFillings.find((f) => f.id === order.filling) ?? picked : picked;
  const product = now === 'menu' ? shown : inOrder ? order.category ?? 'cake' : 'cake';
  const kilos = Number(order.size);
  const view = {
    product, colors: chosen.colors, spread: now === 'fillings' ? 1 : 0,
    decor: now === 'decor' ? top : inOrder ? order.decor : now === 'fillings' ? 'minimal' : 'berries',
    text: inOrder ? order.inscription.trim() : '', scale: inOrder && product === 'cake' && kilos ? Math.min(1.12, 0.84 + kilos * 0.045) : 1,
  };
  return (
    <div className="ty">
      <Blocks />
      <div className="ty-play">
        <div className="ty-stage">
          <div className="ty-canvas" aria-hidden="true">{three ? <Suspense fallback={null}><Scene {...view} /></Suspense> : <Art id={product} />}</div>
          <p className={`ty-turn${now === 'top' ? ' is-on' : ''}`}>{three && x(copy.turn)}</p>
          {now === 'fillings' && !narrow && <Details f={picked} />}
        </div>
        <main className="ty-side">
          <section className="ty-hero" id="top"><p>{x(copy.lead)}</p><div><a className="ty-btn" href="#order">{t('nav.order')}</a><a className="ty-btn ty-btn--mint" href="#fillings">{t('nav.fillings')}</a></div></section>
          <section className="ty-sec" id="menu">
            <h2>{x(copy.menu)}</h2>
            <ul className="ty-menu">
              {menuData(app).map((c) => (
                <li key={c.id} data-toy={c.id} className={shown === c.id ? 'is-on' : ''} onPointerEnter={() => show(c.id)} onFocus={() => show(c.id)}>
                  <Art id={c.id} />
                  <div><h3>{c.title}</h3><p>{c.description}</p>
                    {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
                    <button type="button" className="ty-btn" onClick={() => app.startOrder(c.patch)}>{t('menu.choose')}<span className="vh">: {c.title}</span></button></div>
                </li>
              ))}
            </ul>
          </section>
          <Fillings picked={picked} pick={pick} narrow={narrow} />
          <section className="ty-sec" id="decor">
            <h2>{x(copy.decor)}</h2><p className="ty-lead">{x(copy.decorLead)}</p>
            <ul className="ty-decor">{decorStyles.map((d) => (
              <li key={d.id}><button type="button" aria-pressed={top === d.id} onClick={() => setTop(d.id)}><Art kind="decor" id={d.id} /><strong>{x(d.title)}</strong>{d.description && <span>{x(d.description)}</span>}<b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></button></li>
            ))}</ul>
          </section>
          <section className="ty-sec ty-order" id="order">
            <h2>{x(copy.order)}</h2>
            <OrderSteps art={artFor} /><OrderSummary />
            <p className="ty-weight">{x(business.weightNote)}</p>
          </section>
        </main>
      </div>
      <footer className="ty-end" id="contacts">
        <h2>{x(copy.end)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote />
      </footer>
    </div>
  );
}
