import '@fontsource/m-plus-rounded-1c/cyrillic-ext-900.css';
import '@fontsource/m-plus-rounded-1c/cyrillic-900.css';
import '@fontsource/m-plus-rounded-1c/latin-ext-900.css';
import '@fontsource/m-plus-rounded-1c/latin-900.css';
import '@fontsource/m-plus-rounded-1c/cyrillic-ext-500.css';
import '@fontsource/m-plus-rounded-1c/cyrillic-500.css';
import '@fontsource/m-plus-rounded-1c/latin-ext-500.css';
import '@fontsource/m-plus-rounded-1c/latin-500.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles } from '../../core/catalog.js';
import { useCalm, useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isOptional, isStepDone, pickedFilling, stepsFor } from '../../core/order.js';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { House, P, Town, dusk } from './Town.jsx';
import { STREETS, heroItems, heroRoads, homes, mapItems, mapRoads, mapView, streets } from './plan.js';
import './style.css';

const copy = {
  lead: { uk: 'Місто, де кожен будинок можна з’їсти. Домашні торти, бенто й капкейки в Дурресі.', en: 'A city where every house is edible. Homemade cakes, bento and cupcakes in Durrës.', sq: 'Një qytet ku çdo shtëpi hahet. Torta shtëpie, bento dhe cupcake në Durrës.' },
  night: { uk: 'Увімкнути ніч', en: 'Switch to night', sq: 'Ndiz natën' }, day: { uk: 'Повернути день', en: 'Back to daylight', sq: 'Kthe ditën' },
  fill: { uk: '48 будинків', en: '48 houses', sq: '48 shtëpi' }, fillLead: { uk: 'Поверхи пофарбовано в кольори справжніх коржів. Заходьте в будь-який.', en: 'The floors are painted in the colours of the real layers. Drop into any of them.', sq: 'Katet janë lyer me ngjyrat e shtresave të vërteta. Hyni në cilëndo.' },
  menu: { uk: 'П’ять площ', en: 'Five squares', sq: 'Pesë sheshe' }, decor: { uk: 'Дахи на вибір', en: 'Pick a roof', sq: 'Zgjidhni çatinë' },
  order: { uk: 'Дозвіл на будівництво', en: 'Building permit', sq: 'Leje ndërtimi' }, orderLead: { uk: 'Кожна ваша відповідь додає поверх. Останній тримає вишню.', en: 'Every answer adds a floor. The last one gets the cherry.', sq: 'Çdo përgjigje shton një kat. I fundit merr qershinë.' },
  end: { uk: 'Дорога до нас', en: 'The way to us', sq: 'Rruga drejt nesh' },
};
const TOPS = ['plain', 'berry', 'choco', 'flowers', 'photo', 'custom'];

function CityMap() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const scroller = useRef(null); const calm = useCalm(); const found = useMemo(() => new Set(f.list.map((k) => k.id)), [f.list]); const home = homes.find((h) => h.f.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  useEffect(() => { const s = scroller.current; if (s) s.scrollLeft = (s.scrollWidth - s.clientWidth) * 0.55; }, []);
  const pick = useMemo(() => Object.fromEntries(homes.map((h) => [h.f.id, () => setId((v) => (v === h.f.id ? null : h.f.id))])), []);
  const items = useMemo(() => mapItems.map((it) => (it.t !== 'house' ? it : { ...it, className: `ct-home${found.has(it.key) ? '' : ' is-off'}`, onClick: found.has(it.key) ? pick[it.key] : undefined })), [found]); const roads = useMemo(() => mapRoads(x), [x]);
  const pin = home && P(home.x, home.y, 5 * 22 + 30);
  return (
    <section className="ct-map" id="fillings" ref={box}><div className="ct-map-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <div className="ct-scroll" ref={scroller}><Town view={mapView} items={items} roads={roads} calm={calm}>{pin && <g transform={`translate(${pin[0]} ${pin[1]})`}><g className="ct-pin" key={id}><path d="M0 0C-8-22-30-32-30-56a30 30 0 0 1 60 0C30-32 8-22 0 0Z" fill="#ff3b30" stroke="#fff" strokeWidth="5" /><circle cy="-56" r="11" fill="#fff" /></g></g>}</Town></div>
      <Filter f={f} className="ct-filter" /><NothingFound f={f} className="ct-none" button="ct-btn" />
      <div className="ct-book">{streets.map((s) => { const list = s.homes.filter((h) => found.has(h.f.id)); return list.length > 0 && <div key={s.tag}><h3 className="ct-plate">{x(STREETS[s.tag])}</h3><ul>{list.map((h) => <li key={h.f.id}><button type="button" data-filling={h.f.id} aria-expanded={id === h.f.id} className={id === h.f.id ? 'is-open' : ''} onClick={pick[h.f.id]}><b>{h.n}</b>{x(h.f.title)}</button></li>)}</ul></div>; })}</div>
      {home && <div className="ct-card" key={id}><Photo id={id} sizes="420px" /><div><p className="ct-plate">{x(STREETS[home.tag])}, {home.n}</p><h3>{x(home.f.title)}</h3><p>{x(home.f.description)}</p><button type="button" className="ct-btn" data-order={id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: id })}>{t('fillings.order')}</button></div>
        <button type="button" className="ct-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg></button></div>}
    </section>
  );
}

function Squares() {
  const app = useApp(); const lawns = ['#8fd66b', '#ffc4d6', '#ffe07a', '#a9ddff', '#d9c6ff'];
  return (
    <section className="ct-sec ct-squares" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ul>{menuData(app).map((c, i) => (
        <li key={c.id}><span className="ct-tile" aria-hidden="true"><svg viewBox="-150 -10 300 180"><polygon points="-140,65 0,135 0,161 -140,91" fill={dusk('#c8bfdc')} /><polygon points="140,65 0,135 0,161 140,91" fill={dusk('#a99dc4')} /><polygon points="0,-5 140,65 0,135 -140,65" fill={dusk('#fff')} /><polygon points="0,9 112,65 0,121 -112,65" fill={dusk(lawns[i])} /><ellipse cy="68" rx="62" ry="29" fill="#0d1342" opacity=".14" /></svg><Art id={c.id} /></span>
          <h3 className="ct-plate">{c.title}</h3><p>{c.description}</p>{c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
          <button type="button" className="ct-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ul>
    </section>
  );
}

/** Будмайданчик: поверхів рівно стільки, скільки кроків уже заповнено. */
function Site() {
  const { order } = useApp(); const need = stepsFor(order).filter((s) => !isOptional(s)); const all = Math.max(5, order.category ? need.length : 5); const done = order.category ? need.filter((s) => isStepDone(s, order)).length : 0; const ready = order.category && done === need.length; const base = pickedFilling(order)?.colors ?? homes[(order.category ?? 'k').length].f.colors; const colors = Array.from({ length: all }, (_, i) => base[i % base.length]); const top = done * 21;
  return (
    <svg viewBox="-170 -215 340 330" className="ct-site" aria-hidden="true"><polygon points="0,-28 150,47 0,112 -150,47" fill="#e7c48d" /><polygon points="0,-10 112,46 0,96 -112,46" fill="#d8ae6e" />
      {done > 0 ? <House s={74} colors={colors} floors={done} fh={21} roof={ready} tag="berry" seed={4} /> : <polygon points="0,0 74,37 0,74 -74,37" fill="#f7ead2" stroke="#fff" strokeWidth="3" strokeDasharray="9 7" />}
      <g stroke="#ffb000" strokeWidth="5" fill="none" strokeLinejoin="round"><path d="M118 62V-196M134 62V-196M118 40 134 20 118 0 134-20 118-40 134-60 118-80 134-100 118-120 134-140 118-160 134-180M-120-196H160M-120-184H134M126-214-60-196M126-214 160-196" /></g><rect x="140" y="-190" width="26" height="26" rx="3" fill="#55506e" /><rect x="110" y="56" width="32" height="13" rx="3" fill="#55506e" />
      {!ready && <g style={{ transform: `translateY(${-top}px)` }} className="ct-load"><path d={`M0 ${-190 + top}V-52`} stroke="#55506e" strokeWidth="2.500" /><path d="M0-52-40-18M0-52 40-18" stroke="#55506e" strokeWidth="2" /><g transform="translate(0 -37)"><House s={42} colors={[colors[done] ?? base[0]]} floors={1} fh={14} roof={false} /></g></g>}</svg>
  );
}

export default function City() {
  const { t, x } = useApp(); const [night, setNight] = useState(false); const calm = useCalm();
  return (
    <div className={`ct${night ? ' is-night' : ''}`}>
      <section className="ct-hero"><i className="ct-sun" aria-hidden="true" /><svg className="ct-clouds" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill={dusk('#fff', 80)}><path d="M1330 262a30 30 0 0 1 6-59 44 44 0 0 1 84-10 34 34 0 0 1 42 69Z" /><path d="M28 96a17 17 0 0 1 4-34 26 26 0 0 1 48-6 19 19 0 0 1 25 40Z" /></g></svg>
        <h1 key={t('brand')}>{t('brand')}</h1>
        <Town className="ct-town" view="0 0 1440 700" fit="xMidYMin slice" items={heroItems} roads={heroRoads} calm={calm} label={<path d="M-400 96Q-120 52 180 84T700 74 1240 88 1840 70V1500H-400Z" fill={dusk('#8ed468')} />} />
        <div className="ct-sign"><p>{x(copy.lead)}</p><p className="ct-row"><a className="ct-btn" href="#order">{t('nav.order')}</a><a className="ct-btn ct-btn--ghost" href="#fillings">{t('nav.fillings')}</a></p></div>
        <button type="button" className="ct-switch" onClick={() => setNight(!night)}><svg viewBox="0 0 24 24" aria-hidden="true">{night ? <g stroke="currentColor" strokeWidth="2.600" strokeLinecap="round"><circle cx="12" cy="12" r="4.500" fill="currentColor" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5" /></g> : <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" fill="currentColor" />}</svg>{x(night ? copy.day : copy.night)}</button></section>
      <main>
        <CityMap />
        <Squares />
        <section className="ct-sec ct-roofs" id="decor"><h2>{x(copy.decor)}</h2><ul>{decorStyles.map((d, i) => <li key={d.id}><svg viewBox="-92 -128 184 218" aria-hidden="true"><House s={74} fh={23} colors={homes[i * 7 + 2].f.colors.slice(0, 4)} top={TOPS[i]} frost={['#fff', '#ffc4d6', '#6f3517', '#fff4dd', '#c9ecff', '#ffe07a'][i]} seed={i + 2} round={i % 2 === 1} /></svg><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <section className="ct-sec ct-order" id="order"><h2>{x(copy.order)}</h2><p className="ct-lead">{x(copy.orderLead)}</p><div className="ct-panel"><OrderSteps art={artFor} /><div className="ct-build"><Site /><OrderSummary /></div></div><p>{x(business.weightNote)}</p></section>
      </main>
      <footer className="ct-sec ct-end" id="contacts"><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span><b>{c.name}</b>{c.label}</span><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 54V10M12 27 30 9 48 27" fill="none" stroke="currentColor" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" /></svg></a></li>)}</ul>
        <div className="ct-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
