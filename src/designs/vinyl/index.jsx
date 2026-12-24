import '@fontsource/oi/index.css';
import '@fontsource-variable/mulish/index.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { Arm, BigRecord, CakeLabel, Cover, Grooves } from './Records.jsx';
import { playTune } from './tune.js';
import './style.css';

const copy = {
  name: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  ring: { uk: 'домашні торти • бенто • капкейки • Дуррес •', en: 'homemade cakes • bento • cupcakes • Durrës •', sq: 'torta shtëpie • bento • cupcake • Durrës •' },
  lead: { uk: 'Торти, які хочеться поставити ще раз. Печемо вдома, у Дурресі.', en: 'Cakes worth playing again. Baked at home in Durrës.', sq: 'Torta që doni t’i dëgjoni sërish. Të pjekura në shtëpi, në Durrës.' },
  scratch: { uk: 'Платівку можна крутити рукою', en: 'You can spin the record by hand', sq: 'Diskun mund ta rrotulloni me dorë' },
  menu: { uk: 'Сторона А', en: 'Side A', sq: 'Ana A' }, fill: { uk: '48 альбомів', en: '48 albums', sq: '48 albume' },
  fillLead: { uk: 'У кожного смаку своя обкладинка й своя мелодія. Дістаньте платівку й послухайте.', en: 'Every flavour has its own sleeve and its own tune. Pull one out and listen.', sq: 'Çdo shije ka kopertinën dhe melodinë e vet. Nxirrni një disk dhe dëgjojeni.' },
  play: { uk: 'Слухати', en: 'Listen', sq: 'Dëgjo' }, stop: { uk: 'Зупинити', en: 'Stop', sq: 'Ndalo' },
  decor: { uk: 'Сингли', en: 'Singles', sq: 'Singlat' }, decorLead: { uk: 'Шість способів прикрасити верх.', en: 'Six ways to finish the top.', sq: 'Gjashtë mënyra për ta zbukuruar.' },
  order: { uk: 'Запишіть свій хіт', en: 'Cut your hit', sq: 'Hiti juaj' }, orderLead: { uk: 'Зберіть торт по доріжках, а ми його «зіграємо».', en: 'Put the cake together track by track and we will play it.', sq: 'Ndërtojeni tortën gjurmë pas gjurme dhe ne do ta luajmë.' },
  end: { uk: 'Виклик на біс', en: 'Encore', sq: 'Bis!' },
};

function SideA() {
  const app = useApp();
  return (
    <section className="vy-sec vy-side" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ol>{menuData(app).map((c, i) => (
        <li key={c.id}><span className="vy-no" aria-hidden="true">A{i + 1}</span><span className="vy-puck" aria-hidden="true"><Art id={c.id} /></span><div><h3>{c.title}</h3><p>{c.description}</p></div>
          <div className="vy-takes">{c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p>{c.price}</p>}</div>
          <button type="button" className="vy-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ol>
    </section>
  );
}

function Albums() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const [on, setOn] = useState(false); const box = useRef(null); const c = cakeFillings.find((k) => k.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) { setOn(false); return; } const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  useEffect(() => { if (!on || !c) return; const stop = playTune(c.id, c.tags[0]); return stop; }, [on, id]);
  return (
    <section className="vy-sec vy-shop" id="fillings" ref={box}><div className="vy-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="vy-filter" /><NothingFound f={f} className="vy-none" button="vy-btn" />
      <ul className="vy-crate">{f.list.map((k) => { const n = cakeFillings.indexOf(k); return <li key={k.id}><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={id === k.id ? 'is-open' : ''} onClick={() => setId(id === k.id ? null : k.id)}><span className="vy-sleeve"><i className="vy-peek" /><span className="vy-cover"><Cover colors={k.colors} tag={k.tags[0]} seed={n} /><Photo id={k.id} sizes="140px" /></span></span><span className="vy-title">{x(k.title)}</span></button></li>; })}</ul>
      {c && <div className={`vy-player${on ? ' is-on' : ''}`}><div className="vy-deck"><div className="vy-spin" key={id}><svg viewBox="-500 -500 1000 1000" aria-hidden="true"><Grooves /></svg><Photo id={c.id} sizes="200px" /></div><Arm /></div>
        <div className="vy-now"><h3>{x(c.title)}</h3><p>{x(c.description)}</p><p className="vy-row"><button type="button" className="vy-btn" data-order={c.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: c.id })}>{t('fillings.order')}</button><button type="button" className="vy-btn vy-btn--ghost" aria-pressed={on} onClick={() => setOn(!on)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={on ? 'M4 3h4.500v14H4ZM11.500 3H16v14h-4.500Z' : 'M4 2.500 17 10 4 17.500Z'} fill="currentColor" /></svg>{x(on ? copy.stop : copy.play)}</button></p></div>
        <button type="button" className="vy-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></button></div>}
    </section>
  );
}

export default function Vinyl() {
  const { t, x } = useApp(); const labels = ['#f5b02e', '#ff9aa6', '#f0541e', '#7fc4b4', '#ffe9c4', '#e07a3a'];
  return (
    <div className="vy">
      <section className="vy-hero"><BigRecord key={x(copy.ring)}><CakeLabel text={x(copy.ring)} /></BigRecord>
        <div className="vy-sticker"><p>{x(copy.lead)}</p><a className="vy-btn" href="#order">{t('nav.order')}</a><a className="vy-btn vy-btn--ghost" href="#fillings">{t('nav.fillings')}</a></div>
        <h1>{x(copy.name)[0]}<wbr />{x(copy.name)[1]}</h1><p className="vy-tip">{x(copy.scratch)}</p></section>
      <main>
        <SideA />
        <Albums />
        <section className="vy-sec vy-singles" id="decor"><div className="vy-head"><h2>{x(copy.decor)}</h2><p>{x(copy.decorLead)}</p></div><ul>{decorStyles.map((d, i) => <li key={d.id}><span className="vy-single" aria-hidden="true"><svg viewBox="-500 -500 1000 1000"><Grooves><circle r="268" fill={labels[i]} /></Grooves></svg><Art kind="decor" id={d.id} /></span><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <section className="vy-sec vy-studio" id="order"><div className="vy-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div><div className="vy-panel"><OrderSteps art={artFor} /><div className="vy-mine"><i className="vy-peek" aria-hidden="true" /><OrderSummary /></div></div><p className="vy-weight">{x(business.weightNote)}</p></section>
      </main>
      <footer className="vy-sec vy-end" id="contacts"><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><svg viewBox="-500 -500 1000 1000" aria-hidden="true"><Grooves /></svg><span><b>{c.name}</b>{c.label}</span></a></li>)}</ul>
        <div className="vy-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
