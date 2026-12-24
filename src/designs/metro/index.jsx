import '@fontsource-variable/wix-madefor-display/index.css';
import '@fontsource/tiny5/400.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useCalm, useFillings, useNarrow } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { H, W, linePath, lines, route, stations } from './network.js';
import './style.css';

const copy = {
  lead: { uk: 'У Дурресі немає метро. Зате є карта смаків: 6 ліній, 48 начинок, і кожна поїздка закінчується тортом.', en: 'Durrës has no metro. It does have a map of flavours: 6 lines, 48 fillings, and every trip ends with cake.', sq: 'Durrësi nuk ka metro. Por ka një hartë shijesh: 6 linja, 48 mbushje, dhe çdo udhëtim mbaron me tortë.' },
  board: { uk: 'Наступний торт', en: 'Next cake', sq: 'Torta tjetër' }, soon: { uk: 'за 1 день', en: 'in 1 day', sq: 'pas 1 dite' },
  menu: { uk: 'П’ять виходів у місто', en: 'Five ways out', sq: 'Pesë dalje' }, exit: { uk: 'Вихід', en: 'Exit', sq: 'Dalja' },
  map: { uk: 'Карта начинок', en: 'Map of fillings', sq: 'Harta e mbushjeve' },
  mapLead: { uk: 'Лінія — це смак. Де лінії перетинаються, смаки зустрічаються в одному торті. Оберіть станцію, і потяг під’їде.', en: 'A line is a flavour. Where lines cross, the flavours meet in one cake. Pick a station and the train will come.', sq: 'Çdo linjë është një shije. Ku kryqëzohen linjat, shijet takohen në një tortë. Zgjidhni stacionin dhe treni vjen.' },
  change: { uk: 'Пересадка', en: 'Change here for', sq: 'Ndërrim për' },
  decor: { uk: 'Знаки на платформі', en: 'Signs on the platform', sq: 'Shenjat në platformë' },
  order: { uk: 'Квиток на торт', en: 'A ticket for cake', sq: 'Bileta për tortë' },
  orderLead: { uk: 'Автомат приймає лише побажання. Квиток надішлете в чат.', en: 'The machine only takes wishes. You send the ticket in a chat.', sq: 'Automati pranon vetëm dëshira. Biletën e dërgoni në bisedë.' },
  end: { uk: 'Кінцева. Пишіть нам', en: 'Last stop. Write to us', sq: 'Stacioni i fundit. Na shkruani' },
};
const WINDOWS = ['red_velvet', 'lemon_cherry', 'kiwi', 'blueberry', 'rainbow', 'tiramisu', 'peach', 'pistachio_rasp', 'fruity', 'berry_lemon', 'oreo', 'carrot'];
const Arrow = ({ to = 'down' }) => <svg className={`mt-arrow is-${to}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="3.4" /></svg>;

function Train() {
  return (
    <div className="mt-track" aria-hidden="true"><div className="mt-train">
      {[0, 1, 2].map((c) => <div key={c} className="mt-car">{[0, 1, 2, 3].map((w) => <span key={w} className={w === 1 ? 'mt-door' : 'mt-window'}><Photo id={WINDOWS[c * 4 + w]} eager={c === 0} sizes="260px" /></span>)}<i /></div>)}
    </div></div>
  );
}

function Hero() {
  const { t, x } = useApp(); const [n, setN] = useState(0); const calm = useCalm();
  useEffect(() => { if (calm) return; const id = setInterval(() => setN((k) => (k + 7) % stations.length), 3200); return () => clearInterval(id); }, [calm]);
  return (
    <section className="mt-hero">
      <svg className="mt-stripes" viewBox="0 0 1440 620" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">{tagOrder.map((g, i) => <path key={g} d={`M-20 ${46 + i * 22}H${1010 - i * 9}q26 0 45 19L${1226 - i * 9} ${236 + i * 22}q19 19 19 45V700`} transform={`translate(${i * -13} 0)`} stroke={lines[g].color} style={{ '--i': i }} />)}</svg>
      <div className="mt-signs">
        <a className="mt-sign" href="#order"><Arrow /><span>{t('nav.order')}</span></a>
        <a className="mt-sign mt-sign--dark" href="#fillings"><span>{x(copy.map)}</span><Arrow to="right" /></a>
        <p className="mt-led"><span>{x(copy.board)}</span><b key={n}>{x(stations[(n + 34) % 48].title)}</b><span>{x(copy.soon)}</span></p>
      </div>
      <h1>{t('brand')}</h1>
      <p className="mt-hero-lead">{x(copy.lead)}</p>
      <Train />
    </section>
  );
}

function Exits() {
  const app = useApp();
  return (
    <section className="mt-sec mt-exits" id="menu">
      <h2>{app.x(copy.menu)}</h2>
      <ul>{menuData(app).map((c, i) => (
        <li key={c.id}>
          <div className="mt-exit-head"><span className="mt-exit-n" aria-hidden="true">{i + 1}</span><h3>{c.title}</h3><Arrow to={i % 2 ? 'right' : 'left'} /></div>
          <div className="mt-exit-body">
            <Art id={c.id} />
            <div><p>{c.description}</p>
              {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
              <button type="button" className="mt-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></div>
          </div>
        </li>))}</ul>
    </section>
  );
}

const Badge = ({ line }) => { const { t } = useApp(); return <span className="mt-badge" style={{ background: lines[line].color, color: lines[line].ink }}>{t(`tag.${line}`)}</span>; };

/** Потяг на схемі: їде рейками до обраної станції. */
function TrainDot({ station, paths }) {
  const calm = useCalm(); const dot = useRef(null); const last = useRef(null);
  useLayoutEffect(() => {
    const path = paths.current[station.line]; if (!path) return;
    const total = path.getTotalLength(); let to = 0; let best = Infinity;
    for (let s = 0; s <= total; s += 4) { const p = path.getPointAtLength(s); const d = Math.hypot(p.x - station.x, p.y - station.y); if (d < best) { best = d; to = s; } }
    const from = last.current?.line === station.line ? last.current.at : Math.max(0, to - 420); last.current = { line: station.line, at: to };
    const put = (s) => { const p = path.getPointAtLength(s); const q = path.getPointAtLength(Math.min(total, s + 3)); const q0 = path.getPointAtLength(Math.max(0, s - 3)); dot.current?.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - q0.y, q.x - q0.x) * 57.3})`); };
    if (calm) { put(to); return; }
    let raf; const t0 = performance.now(); const time = Math.min(1500, 500 + Math.abs(to - from) * 0.9);
    const tick = (now) => { const k = Math.min(1, (now - t0) / time); put(from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2)); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [station, calm]);
  return <g ref={dot} className="mt-dot"><rect x="-30" y="-15" width="60" height="30" rx="9" fill="#111" /><rect x="-24" y="-9" width="48" height="6" fill="#ffd9ea" /><rect x="-24" y="-3" width="48" height="6" fill={lines[station.line].color} /><rect x="-24" y="3" width="48" height="6" fill="#fff3d6" /></g>;
}

function MapView({ found, tag, open, onOpen }) {
  const { x } = useApp(); const paths = useRef({});
  return (
    <div className="mt-map" style={{ aspectRatio: `${W} / ${H}` }}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        {Object.entries(lines).map(([id, l]) => <path key={id} ref={(e) => { paths.current[id] = e; }} d={linePath(l)} stroke={l.color} className={tag && tag !== id ? 'is-dim' : ''} />)}
        {open && <TrainDot station={open} paths={paths} />}
      </svg>
      <ul>{stations.map((s) => (
        <li key={s.id} className={`mt-st is-${s.side}${s.on.length > 1 ? ' is-cross' : ''}${found.has(s.id) ? '' : ' is-off'}${open?.id === s.id ? ' is-open' : ''}`} style={{ left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%`, '--c': lines[s.line].color }}>
          <button type="button" data-filling={s.id} aria-expanded={open?.id === s.id} disabled={!found.has(s.id)} onClick={() => onOpen(open?.id === s.id ? null : s.id)}><i aria-hidden="true" /><span>{x(s.title)}</span></button>
        </li>))}</ul>
    </div>
  );
}

function Strips({ found, tag, open, onOpen }) {
  const { x, t } = useApp();
  return (
    <div className="mt-strips">{tagOrder.filter((g) => !tag || g === tag).map((g) => {
      const list = (tag ? route[g].map(([, s]) => s) : route[g].map(([, s]) => s).filter((s) => s.line === g)).filter((s) => found.has(s.id));
      return !!list.length && <section key={g} style={{ '--c': lines[g].color, '--ink': lines[g].ink }}><h3>{t(`tag.${g}`)}</h3><ul>{list.map((s) => (
        <li key={s.id} className={open?.id === s.id ? 'is-open' : ''}><button type="button" data-filling={s.id} aria-expanded={open?.id === s.id} onClick={() => onOpen(open?.id === s.id ? null : s.id)}><i aria-hidden="true" /><span>{x(s.title)}</span><small aria-hidden="true">{s.tags.filter((q) => q !== g).map((q) => <b key={q} style={{ background: lines[q].color }} />)}</small></button></li>))}</ul></section>;
    })}</div>
  );
}

function Fillings() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const narrow = useNarrow(1000); const [id, setId] = useState(null); const box = useRef(null);
  const found = new Set(f.list.map((c) => c.id)); const s = stations.find((c) => c.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  const stops = s ? route[s.line].map(([, c]) => c) : []; const i = stops.findIndex((c) => c.id === id); const View = narrow ? Strips : MapView;
  return (
    <section className="mt-sec mt-network" id="fillings" ref={box}>
      <div className="mt-head"><h2>{x(copy.map)}</h2><p>{x(copy.mapLead)}</p></div>
      <Filter f={f} className="mt-filter" tagStyle={(g) => (g ? { '--c': lines[g].color, '--ink': lines[g].ink } : undefined)} />
      <NothingFound f={f} className="mt-none" button="mt-btn" />
      <View found={found} tag={f.tag} open={s} onOpen={setId} />
      {s && <div className="mt-plate" key={s.id} style={{ '--c': lines[s.line].color }}>
        <Photo id={s.id} sizes="360px" />
        <div className="mt-plate-text"><h3>{x(s.title)}</h3><p>{x(s.description)}</p><p className="mt-badges"><Badge line={s.line} />{s.tags.length > 1 && <><span>{x(copy.change)}</span>{s.tags.slice(1).map((g) => <Badge key={g} line={g} />)}</>}</p></div>
        <div className="mt-plate-go"><button type="button" className="mt-btn" data-order={s.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: s.id })}>{t('fillings.order')}</button>
          <p>{[-1, 1].map((d) => stops[i + d] && <button key={d} type="button" onClick={() => setId(stops[i + d].id)}>{d < 0 && <Arrow to="left" />}<span><span className="vh">{t(d < 0 ? 'fillings.prev' : 'fillings.next')}: </span>{x(stops[i + d].title)}</span>{d > 0 && <Arrow to="right" />}</button>)}</p></div>
        <button type="button" className="mt-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="2.6" /></svg></button>
      </div>}
    </section>
  );
}

export default function Metro() {
  const { t, x } = useApp();
  return (
    <div className="mt">
      <Hero />
      <main>
        <Exits />
        <Fillings />
        <section className="mt-sec mt-decor" id="decor"><h2>{x(copy.decor)}</h2>
          <ul>{decorStyles.map((d) => <li key={d.id}><span><Art kind="decor" id={d.id} /></span><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <section className="mt-sec mt-order" id="order"><div className="mt-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div>
          <div className="mt-machine"><div className="mt-screen"><OrderSteps art={artFor} /></div><div className="mt-slot"><i aria-hidden="true" /><OrderSummary className="mt-ticket" /></div></div>
          <p className="mt-weight">{x(business.weightNote)}</p></section>
      </main>
      <footer className="mt-sec mt-end" id="contacts"><h2>{x(copy.end)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><i aria-hidden="true" /><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="mt-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
