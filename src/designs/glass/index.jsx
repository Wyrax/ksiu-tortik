import '@fontsource/philosopher/700.css';
import '@fontsource/alegreya/400.css';
import '@fontsource/alegreya/700.css';
import '@fontsource/alegreya/400-italic.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { HUES, HeroWindow, Lancet, Quatrefoil, Rose } from './Windows.jsx';
import './style.css';

const copy = {
  name: { uk: ['КСЮ', 'ТОРТИК'], en: ['KSIU', 'TORTIK'], sq: ['KSIU', 'TORTIK'] },
  lead: { uk: 'Вітраж найкрасивіший проти світла, а торт у розрізі. Домашні торти, бенто й капкейки в Дурресі.', en: 'Stained glass is at its best against the light, and a cake when it is sliced. Homemade cakes, bento and cupcakes in Durrës.', sq: 'Vitrazhi është më i bukur kundër dritës, kurse torta kur pritet. Torta shtëpie, bento dhe cupcake në Durrës.' },
  menu: { uk: 'П’ять вікон', en: 'Five windows', sq: 'Pesë dritare' }, fill: { uk: '48 скелець', en: '48 panes', sq: '48 xhama' }, panes: { uk: 'скелець', en: 'panes', sq: 'xhama' },
  fillLead: { uk: 'Кожне скельце має свій смак. Оберіть одне, і вікно-троянда повернеться до нього.', en: 'Every pane is a flavour. Pick one and the rose window turns to it.', sq: 'Çdo xham ka shijen e vet. Zgjidhni një dhe rozeta kthehet nga ai.' },
  decor: { uk: 'Шість візерунків', en: 'Six patterns', sq: 'Gjashtë motive' }, order: { uk: 'Засвітіть свій торт', en: 'Light up your cake', sq: 'Ndizni tortën tuaj' },
  orderLead: { uk: 'З кожною відповіддю світиться ще одне скельце. Наприкінці лишиться надіслати замовлення.', en: 'Each answer lights one more pane. At the end you just send the order.', sq: 'Çdo përgjigje ndez një xham tjetër. Në fund mbetet vetëm të dërgoni porosinë.' },
  end: { uk: 'Вікно відчинене', en: 'The window is open', sq: 'Dritarja është e hapur' },
};
const JEWELS = ['#b0103a', '#1c4fd6', '#0b7f58', '#6a2aa8', '#b3480a'];

function Menu() {
  const app = useApp(); const hues = [HUES.berry, HUES.coffee, HUES.fruit, HUES.nuts, HUES.citrus];
  return (
    <section className="sg-sec sg-pale" id="menu"><i className="sg-cast" aria-hidden="true" /><h2>{app.x(copy.menu)}</h2>
      <ul className="sg-menu">{menuData(app).map((c, i) => (
        <li key={c.id}><Lancet hues={hues[i]}><Art id={c.id} /></Lancet><h3>{c.title}</h3><p>{c.description}</p>
          {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
          <button type="button" className="sg-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ul>
    </section>
  );
}

function RoseWindow() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const c = cakeFillings.find((k) => k.id === id); const found = useMemo(() => new Set(f.list.map((k) => k.id)), [f.list]);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  return (
    <section className={`sg-sec sg-nave${c ? ' has-card' : ''}`} id="fillings" ref={box} style={{ '--glow': c ? HUES[c.tags[0]][0] : '#1c4fd6' }}>
      <Rose items={cakeFillings} found={found} current={id} onPick={(k) => setId(k === id ? null : k)}>{c ? <Photo key={c.id} id={c.id} sizes="400px" /> : <p><b>48</b>{x(copy.panes)}</p>}</Rose>
      <div className="sg-index"><h2>{x(copy.fill)}</h2><p className="sg-lead">{x(copy.fillLead)}</p><Filter f={f} className="sg-filter" /><NothingFound f={f} className="sg-none" button="sg-btn" />
        <ul>{f.list.map((k) => <li key={k.id}><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={id === k.id ? 'is-open' : ''} style={{ '--c': HUES[k.tags[0]][0] }} onClick={() => setId(id === k.id ? null : k.id)}><i aria-hidden="true" />{x(k.title)}</button></li>)}</ul></div>
      {c && <div className="sg-card" key={c.id}><Photo id={c.id} sizes="380px" /><div><h3>{x(c.title)}</h3><p>{x(c.description)}</p><button type="button" className="sg-btn" data-order={c.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: c.id })}>{t('fillings.order')}</button></div>
        <button type="button" className="sg-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="2.4" /></svg></button></div>}
    </section>
  );
}

export default function Glass() {
  const { t, x } = useApp(); let n = 0;
  return (
    <div className="sg">
      <section className="sg-hero"><HeroWindow />
        <h1><span className="vh">{t('brand')}</span><span className="sg-name" aria-hidden="true">{x(copy.name).map((w) => <span key={w} style={{ flexGrow: w.length }}>{[...w].map((l) => <b key={n} style={{ background: JEWELS[n++ % 5] }}>{l}</b>)}</span>)}</span></h1>
        <div className="sg-sill"><p>{x(copy.lead)}</p><p className="sg-row"><a className="sg-btn" href="#order">{t('nav.order')}</a><a className="sg-btn sg-btn--ghost" href="#fillings">{t('nav.fillings')}</a></p></div></section>
      <main>
        <Menu />
        <RoseWindow />
        <section className="sg-sec sg-pale" id="decor"><i className="sg-cast sg-cast--b" aria-hidden="true" /><h2>{x(copy.decor)}</h2><ul className="sg-decor">{decorStyles.map((d, i) => <li key={d.id}><Quatrefoil hue={[...JEWELS, '#ffc52e'][i]}><Art kind="decor" id={d.id} /></Quatrefoil><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <section className="sg-sec sg-order" id="order"><h2>{x(copy.order)}</h2><p className="sg-lead">{x(copy.orderLead)}</p><div className="sg-panel"><OrderSteps art={artFor} /><OrderSummary /></div><p>{x(business.weightNote)}</p></section>
      </main>
      <footer className="sg-sec sg-end" id="contacts"><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="sg-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
