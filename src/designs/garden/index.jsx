import '@fontsource-variable/vollkorn/index.css';
import '@fontsource/amatic-sc/700.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isComplete, isOptional, isStepDone, pickedFilling, stepsFor } from '../../core/order.js';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { Flower, Fruit, KIND, Leaf, Mole, Petals, Stem, Sun, Tuft, Worm } from './Plants.jsx';
import './style.css';

const copy = {
  lead: { uk: 'Торти ростуть удома, у Дурресі. Поливаємо сиропом.', en: 'Cakes grown at home in Durrës. Watered with syrup.', sq: 'Torta të rritura në shtëpi, në Durrës. I ujisim me shurup.' },
  menu: { uk: 'Урожай', en: 'The harvest', sq: 'Të korrat' }, fill: { uk: '48 пакетиків насіння', en: '48 seed packets', sq: '48 pako fara' }, fillLead: { uk: 'Оберіть пакетик, і з нього виросте торт', en: 'Pick a packet and a cake will grow', sq: 'Zgjidhni një pako dhe do të rritet një tortë' },
  decor: { uk: 'Що посіяти зверху', en: 'What to sow on top', sq: 'Çfarë të mbjellim sipër' }, order: { uk: 'Садимо ваш торт', en: 'Plant your cake', sq: 'Mbjellim tortën tuaj' }, orderLead: { uk: 'З кожною відповіддю він підростає', en: 'It grows with every answer', sq: 'Rritet me çdo përgjigje' }, end: { uk: 'Копайте тут', en: 'Dig here', sq: 'Gërmoni këtu' },
};
const ROOT = ['#ff7a1a', '#ff5c80', '#ffe3a3', '#ff9d2e', '#ffffff', '#ff5d92', '#ffb52e', '#ff6a4a', '#ffe3a3', '#ff7a1a'];
/** Що росте з кожної літери: [висота стебла в em, квітка з фото або намальований плід, розмір]. */
const GROW = [[0.32], [0.66, 'berry', 0.56], [0.3], [1.02, 'cupcake', 0.78], [0.4], [1.28, 'peach', 0.98], [0.66, 'cake', 0.74], [1.62, 'red_velvet', 1.06], [0.86, 'oreo', 0.98], [0.62, 'berry', 0.56]];

/** Літера-коренеплід: її можна потягнути за бадилля, і вона вилізе із землі. */
function Root({ ch, i, tags }) {
  const el = useRef(null); const from = useRef(null); const [h, what, size] = GROW[i];
  const move = (e) => { if (from.current == null) return; el.current.style.setProperty('--pull', `${Math.max(-260, Math.min(0, e.clientY - from.current))}px`); };
  const drop = () => { from.current = null; el.current.classList.remove('is-held'); el.current.style.removeProperty('--pull'); };
  return (
    <span ref={el} className="gr-root" style={{ '--c': ROOT[i % 10], '--h': h, '--s': size, '--i': i }} onPointerDown={(e) => { from.current = e.clientY; el.current.classList.add('is-held'); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={move} onPointerUp={drop} onPointerCancel={drop}>
      <span className="gr-plant" aria-hidden="true">{what && <><Stem bend={i % 2 ? 1 : -1} /><Leaf side={i % 2 ? 1 : -1} /><span className="gr-head">{tags[what] ? <Flower id={what} tag={tags[what]} turn={i * 9} sizes="160px" eager /> : <Fruit kind={what} />}</span></>}<Tuft kind={i} /></span>{ch}</span>
  );
}

function Hero({ tags }) {
  const { t, x } = useApp(); const name = [...t('brand')];
  return (
    <section className="gr-hero"><Sun /><i className="gr-cloud" /><i className="gr-cloud gr-cloud--b" />
      <div className="gr-lead"><p>{x(copy.lead)}</p><p className="gr-row"><a className="gr-btn" href="#order">{t('nav.order')}</a><a className="gr-btn gr-btn--w" href="#fillings">{t('nav.fillings')}</a></p></div>
      <div className="gr-ground"><h1 aria-label={t('brand')}>{name.map((ch, i) => <Root key={i} ch={ch} i={i} tags={tags} />)}</h1><Worm /></div>
    </section>
  );
}

function Harvest() {
  const app = useApp();
  return (
    <section className="gr-sec gr-menu" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ul>{menuData(app).map((c) => (
        <li key={c.id}><span className="gr-top"><Art id={c.id} /></span><div className="gr-crate"><h3>{c.title}</h3><p>{c.description}</p>{c.rows.length ? c.rows.map((r) => <button key={r.id} type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button>) : <p><b>{c.price}</b></p>}
          <button type="button" className="gr-take" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></div></li>))}</ul>
    </section>
  );
}

function Packets() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const on = f.all?.find((k) => k.id === id) ?? f.list.find((k) => k.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  return (
    <section className="gr-sec gr-seeds" id="fillings" ref={box}><div className="gr-headline"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="gr-filter" /><NothingFound f={f} className="gr-none" button="gr-btn" />
      <ul className="gr-packets">{f.list.map((k) => <li key={k.id}><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={`gr-packet is-${k.tags[0]}`} style={{ '--p': KIND[k.tags[0]][0], '--q': KIND[k.tags[0]][1] }} onClick={() => setId(id === k.id ? null : k.id)}><span className="gr-arch"><Photo id={k.id} sizes="220px" /></span><span className="gr-name">{x(k.title)}</span></button></li>)}</ul>
      {on && <div className="gr-bed"><div className="gr-grown" key={on.id}><Stem /><Leaf /><Leaf side={-1} /><svg className="gr-hairs" viewBox="0 0 200 120" aria-hidden="true"><path d="M100 0C104 40 92 70 100 118M100 14C70 30 50 26 26 56M100 24C130 40 154 34 176 70M99 44C80 60 66 62 58 92M100 54C122 68 130 74 140 102M60 34 44 20M142 40 160 28" fill="none" stroke="#f1d9a8" strokeWidth="5" strokeLinecap="round" /></svg><Flower id={on.id} tag={on.tags[0]} sizes="320px" eager /></div><div className="gr-about"><h3>{x(on.title)}</h3><p>{x(on.description)}</p><button type="button" className="gr-btn" data-order={on.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: on.id })}>{t('fillings.order')}</button></div>
        <button type="button" className="gr-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="3.400" strokeLinecap="round" /></svg></button></div>}
    </section>
  );
}

/** Рослина в горщику-підсумку: стебло, листя й пуп’янок з’являються за відповідями. */
function Growing() {
  const { order } = useApp(); const need = stepsFor(order).filter((s) => !isOptional(s)); const done = order.category ? need.filter((s) => isStepDone(s, order)).length : 0; const k = order.category ? done / need.length : 0; const cake = pickedFilling(order); const tag = cake?.tags[0] ?? 'choco'; const full = isComplete(order);
  return (
    <div className="gr-grow" aria-hidden="true" style={{ '--k': k }}><div className={`gr-shoot${full ? ' is-full' : ''}`}><Stem />{[0, 1, 2, 3].map((i) => <Leaf key={i} side={i % 2 ? 1 : -1} style={{ '--at': `${12 + i * 19}%`, '--on': k > 0.08 + i * 0.2 ? 1 : 0 }} />)}<span className="gr-bloom">{full ? cake ? <Flower id={cake.id} tag={tag} eager /> : <span className="gr-flower gr-flower--art"><Petals tag={tag} /><Art id={order.category} /></span> : k > 0 && <svg className="gr-bud" viewBox="-40 -50 80 90"><path d="M0-46C-30-20-26 20 0 28 26 20 30-20 0-46Z" fill={cake ? KIND[tag][0] : '#8ddb3a'} /><path d="M-26 4C-30 30-14 38 0 38S30 30 26 4C14 12 8 4 0-8-8 4-14 12-26 4Z" fill="#46b02f" /></svg>}</span></div></div>
  );
}

export default function Garden() {
  const { t, x } = useApp(); const { list } = useFillings(); const [tags] = useState(() => Object.fromEntries(list.map((k) => [k.id, k.tags[0]])));
  return (
    <div className="gr"><Hero tags={tags} />
      <main>
        <Harvest />
        <Packets />
        <section className="gr-sec gr-decor" id="decor"><h2>{x(copy.decor)}</h2><ul>{decorStyles.map((d) => <li key={d.id}><Art kind="decor" id={d.id} /><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></li>)}</ul></section>
        <section className="gr-sec gr-order" id="order"><div className="gr-headline"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div><div className="gr-plot"><OrderSteps art={artFor} /><div className="gr-pot"><Growing /><OrderSummary /></div></div><p className="gr-weight">{x(business.weightNote)}</p></section>
      </main>
      <footer className="gr-end" id="contacts"><Mole /><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c, i) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer" style={{ '--c': ROOT[[0, 2, 1][i]] }}><Tuft kind={i} /><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="gr-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
