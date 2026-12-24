import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isComplete, isOptional, isStepDone, stepsFor } from '../../core/order.js';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { CakeIn, CakeOut, Pulse, Scribble, Stamp } from './Films.jsx';
import './style.css';

const copy = {
  lead: { uk: 'Бачимо торти наскрізь. Печемо вдома, у Дурресі.', en: 'We see right through our cakes. Baked at home in Durrës.', sq: 'I shohim tortat tejpërtej. Të pjekura në shtëpi, në Durrës.' }, tiny: { uk: 'Якщо читаєте цей рядок, вам час на торт', en: 'If you can read this line, it is time for cake', sq: 'Nëse e lexoni këtë rresht, është koha për tortë' },
  menu: { uk: 'Заходьте по одному', en: 'One at a time, please', sq: 'Një nga një, ju lutem' }, fill: { uk: '48 знімків', en: '48 X-rays', sq: '48 radiografi' }, fillLead: { uk: 'Натисніть на знімок, і торт стане кольоровим.', en: 'Press a film and the cake turns to colour.', sq: 'Shtypni një film dhe torta merr ngjyrë.' }, verdict: { uk: 'Висновок', en: 'Findings', sq: 'Përfundimi' },
  decor: { uk: 'Зовнішній огляд', en: 'External examination', sq: 'Ekzaminimi i jashtëm' }, order: { uk: 'Випишемо рецепт', en: 'Your prescription', sq: 'Receta juaj' }, orderLead: { uk: 'Приймати всередину, з друзями.', en: 'Take internally, with friends.', sq: 'Merret nga goja, me miq.' }, end: { uk: 'Реєстратура', en: 'Reception', sq: 'Recepsioni' },
};
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Торт, перед яким їздить рентгенівський екран: за курсором або сам. */
function Scanner() {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current; let to = null; let x = 0.5, y = 0.5, raf; const put = () => { el.style.setProperty('--x', x.toFixed(4)); el.style.setProperty('--y', y.toFixed(4)); };
    if (still()) { put(); return; }
    const tick = (t) => { raf = requestAnimationFrame(tick); if (el.getBoundingClientRect().bottom < 0) return; const g = to ?? [0.5 + Math.sin(t / 2600) * 0.4, 0.52 + Math.cos(t / 3700) * 0.34]; x += (g[0] - x) * 0.09; y += (g[1] - y) * 0.09; put(); };
    const move = (e) => { const r = el.getBoundingClientRect(); to = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((v) => Math.min(1, Math.max(0, v))); }; const out = () => { to = null; };
    raf = requestAnimationFrame(tick); el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); };
  }, []);
  return <div className="xr-scan" ref={box} aria-hidden="true"><CakeOut /><div className="xr-screen"><CakeIn /></div><i className="xr-frame" /></div>;
}

function Hero() {
  const { t, x } = useApp(); const name = [...t('brand')]; const rows = [[0, 1], [1, 3], [3, 6], [6, name.length]].map(([a, b]) => name.slice(a, b).join(''));
  return (
    <section className="xr-hero"><div className="xr-chart"><h1 aria-label={t('brand')}>{rows.map((r, i) => <span key={i} style={{ '--i': i }}>{r}</span>)}</h1><div className="xr-lines" aria-hidden="true">{['0,1', '0,2', '0,3', '0,4'].map((v) => <i key={v}>V={v}</i>)}</div><p className="xr-lead">{x(copy.lead)}</p><p className="xr-row"><a className="xr-btn" href="#order">{t('nav.order')}</a><a className="xr-btn xr-btn--w" href="#fillings">{t('nav.fillings')}</a></p><p className="xr-tiny">{x(copy.tiny)}</p></div><Scanner /></section>
  );
}

function Doors() {
  const app = useApp();
  return (
    <section className="xr-sec xr-doors" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ul>{menuData(app).map((c) => (
        <li key={c.id}><div className="xr-frame-door" aria-hidden="true"><span className="xr-room"><Art id={c.id} /></span><span className="xr-door"><span className="xr-port"><Art id={c.id} /></span><i /></span></div>
          <div className="xr-plate"><h3>{c.title}</h3><p>{c.description}</p>{c.rows.length ? c.rows.map((r) => <button key={r.id} type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button>) : <p><b>{c.price}</b></p>}<button type="button" className="xr-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></div></li>))}</ul>
    </section>
  );
}

function Films() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null);
  useEffect(() => {
    if (!id) return; const b = box.current?.querySelector(`[data-filling="${id}"]`); b?.closest('li').scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
    const key = (e) => { if (e.key === 'Escape') { setId(null); box.current?.querySelector(`[data-filling="${id}"]`)?.focus({ preventScroll: true }); } }; addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, [id]);
  return (
    <section className="xr-sec xr-films" id="fillings" ref={box}><div className="xr-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="xr-filter" /><NothingFound f={f} className="xr-none" button="xr-btn" />
      <ul className="xr-wall">{f.list.map((k) => { const on = id === k.id; return (
        <li key={k.id} className={on ? 'is-open' : ''}><button type="button" className="xr-film" data-filling={k.id} aria-expanded={on} onClick={() => setId(on ? null : k.id)}><span className="xr-neg"><Photo id={k.id} sizes={on ? '520px' : '240px'} />{on && <span className="xr-pos"><Photo id={k.id} sizes="520px" eager /></span>}{on && <i className="xr-beam" />}</span><span className="xr-name">{x(k.title)}</span></button>
          {on && <div className="xr-report"><p className="xr-label">{x(copy.verdict)}</p><h3>{x(k.title)}</h3><p>{x(k.description)}</p><button type="button" className="xr-btn" data-order={k.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: k.id })}>{t('fillings.order')}</button><Scribble /></div>}</li>); })}</ul>
    </section>
  );
}

function Prescription() {
  const { t, x, order } = useApp(); const need = stepsFor(order).filter((s) => !isOptional(s)); const total = order.category ? need.length : 7; const done = order.category ? need.filter((s) => isStepDone(s, order)).length : 0;
  return (
    <section className="xr-sec xr-order" id="order"><div className="xr-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div><Pulse done={done} total={total} />
      <div className="xr-desk"><OrderSteps art={artFor} /><div className="xr-rx"><b aria-hidden="true">Rp.</b><OrderSummary />{isComplete(order) ? <Stamp name={t('brand').toUpperCase()} city={x(contacts.city).toUpperCase()} /> : <Scribble />}</div></div><p className="xr-weight">{x(business.weightNote)}</p></section>
  );
}

export default function Xray() {
  const { t, x } = useApp();
  return (
    <div className="xr"><Hero />
      <main>
        <Doors />
        <Films />
        <section className="xr-sec xr-decor" id="decor"><h2>{x(copy.decor)}</h2><ul>{decorStyles.map((d) => <li key={d.id}><Art kind="decor" id={d.id} /><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p className="xr-label">{t(d.extra ? 'decor.extra' : 'decor.free')}</p></li>)}</ul></section>
        <Prescription />
      </main>
      <footer className="xr-sec xr-end" id="contacts"><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="xr-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
