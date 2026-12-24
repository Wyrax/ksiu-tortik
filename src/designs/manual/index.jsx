import '@fontsource-variable/rubik/index.css';
import '@fontsource-variable/rubik/wght-italic.css';
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isComplete } from '../../core/order.js';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { Baker, Exploded, Hatches, Helpline, PANELS, Slice } from './Drawings.jsx';
import './style.css';

const copy = {
  name: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  lead: { uk: 'Торт приїжджає вже зібраним. Печемо вдома, у Дурресі.', en: 'Cakes come fully assembled. Baked at home in Durrës.', sq: 'Tortat vijnë të montuara. Të pjekura në shtëpi, në Durrës.' },
  build: { uk: 'Зібрати торт', en: 'Assemble', sq: 'Monto tortën' }, apart: { uk: 'Розібрати торт', en: 'Take it apart', sq: 'Çmonto tortën' },
  how: [{ uk: 'Не печіть самі о другій ночі.', en: 'Do not bake alone at 2 a.m.', sq: 'Mos piqni vetëm në orën 2 të natës.' }, { uk: 'Напишіть нам, який торт хочете.', en: 'Tell us which cake you want.', sq: 'Na shkruani çfarë torte doni.' }, { uk: 'Заберіть готовий або замовте доставку.', en: 'Pick it up or have it delivered.', sq: 'Merreni vetë ose porositni dërgesë.' }],
  menu: { uk: 'Комплектація', en: 'In the box', sq: 'Në kuti' }, fill: { uk: '48 креслень', en: '48 drawings', sq: '48 skica' },
  fillLead: { uk: 'Що густіше штрихування, то темніший шар. Колір з’являється, коли обираєте торт.', en: 'The denser the hatching, the darker the layer. Colour appears once you pick a cake.', sq: 'Sa më e dendur vijëzimi, aq më e errët shtresa. Ngjyra shfaqet kur zgjidhni tortën.' },
  decor: { uk: 'Верхній шар', en: 'Top layer', sq: 'Shtresa e sipërme' }, order: { uk: 'Збираємо разом', en: 'Assembly', sq: 'Montojmë bashkë' }, orderLead: { uk: 'Шестигранник не знадобиться.', en: 'No hex key required.', sq: 'Nuk ju duhet çelës heksagonal.' },
  end: { uk: 'Лишилися зайві деталі?', en: 'Any parts left over?', sq: 'Ju tepruan pjesë?' },
};

function Hero() {
  const { t, x } = useApp(); const [open, setOpen] = useState(true);
  return (
    <section className="mn-hero"><div className="mn-cover"><h1>{x(copy.name)[0]}<wbr />{x(copy.name)[1]}</h1><p>{x(copy.lead)}</p><p className="mn-row"><a className="mn-btn" href="#order">{t('nav.order')}</a><a className="mn-btn mn-btn--ghost" href="#fillings">{t('nav.fillings')}</a></p></div>
      <div className="mn-stage"><Exploded open={open} /><button type="button" className="mn-turn" onClick={() => setOpen(!open)}><svg viewBox="0 0 40 40" aria-hidden="true"><path d={open ? 'M20 3V16M13 10 20 17 27 10M20 37V24M13 30 20 23 27 30' : 'M20 17V4M13 10 20 3 27 10M20 23V36M13 30 20 37 27 30'} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>{x(open ? copy.build : copy.apart)}</button><svg viewBox="-6 -6 146 220" className={`mn-guy${open ? '' : ' is-up'}`} aria-hidden="true"><Baker mood={open ? 'puzzled' : 'happy'} pose={open ? 'scratch' : 'up'} /></svg></div>
    </section>
  );
}

function Box() {
  const app = useApp();
  return (
    <section className="mn-sec" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ul className="mn-box">{menuData(app).map((c) => (
        <li key={c.id}><span className="mn-draw"><Art id={c.id} /></span><h3>{c.title}</h3><p>{c.description}</p>{c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
          <button type="button" className="mn-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ul>
    </section>
  );
}

function Drawings() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const card = useRef(null);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  useLayoutEffect(() => { // Стрілка картки показує на обране креслення.
    if (!id || !card.current) return; const place = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); if (b && card.current) card.current.style.setProperty('--x', `${b.getBoundingClientRect().left + b.offsetWidth / 2 - card.current.getBoundingClientRect().left}px`); };
    place(); addEventListener('resize', place); return () => removeEventListener('resize', place);
  }, [id, f.list]);
  return (
    <section className="mn-sec" id="fillings" ref={box}><div className="mn-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="mn-filter" /><NothingFound f={f} className="mn-none" button="mn-btn" />
      <ul className="mn-grid">{f.list.map((k, i) => (
        <Fragment key={k.id}><li><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={id === k.id ? 'is-open' : ''} onClick={() => setId(id === k.id ? null : k.id)}><Slice colors={k.colors} tag={k.tags[0]} seed={k.id.length * 3 + k.id.charCodeAt(1)} /><span>{x(k.title)}</span></button></li>
          {id === k.id && <li className="mn-card" ref={card}><span className="mn-lens"><Photo id={k.id} sizes="380px" /></span><div><h3>{x(k.title)}</h3><p>{x(k.description)}</p><button type="button" className="mn-btn" data-order={k.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: k.id })}>{t('fillings.order')}</button></div>
            <button type="button" className="mn-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3 17 17M17 3 3 17" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></button></li>}</Fragment>))}</ul>
    </section>
  );
}

function Assembly() {
  const { t, x, order } = useApp(); const done = isComplete(order);
  return (
    <section className="mn-sec" id="order"><div className="mn-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div>
      <div className="mn-bench"><OrderSteps art={artFor} /><div className="mn-list"><svg viewBox="0 -4 126 128" aria-hidden="true"><Baker mood={done ? 'happy' : order.category ? 'puzzled' : 'sad'} pose={done ? 'up' : 'scratch'} /></svg><OrderSummary /></div></div><p className="mn-weight">{x(business.weightNote)}</p></section>
  );
}

export default function Manual() {
  const { t, x } = useApp();
  return (
    <div className="mn"><Hatches />
      <Hero />
      <main>
        <section className="mn-how"><ol>{PANELS.map((p, i) => <li key={i}>{p}<p><b>{i + 1}</b>{x(copy.how[i])}</p></li>)}</ol></section>
        <Box />
        <Drawings />
        <section className="mn-sec" id="decor"><h2>{x(copy.decor)}</h2><ul className="mn-tops">{decorStyles.map((d) => <li key={d.id}><span className="mn-draw"><Art kind="decor" id={d.id} /></span><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <Assembly />
      </main>
      <footer className="mn-sec mn-end" id="contacts"><h2>{x(copy.end)}</h2><Helpline /><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="mn-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
