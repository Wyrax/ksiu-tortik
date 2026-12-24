import '@fontsource/oswald/500.css';
import '@fontsource/oswald/700.css';
import '@fontsource/anonymous-pro/400.css';
import '@fontsource/anonymous-pro/700.css';
import '@fontsource-variable/caveat/index.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { isComplete } from '../../core/order.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { Scene } from './Scene.jsx';
import './style.css';

const copy = {
  case: { uk: 'Справа № 48', en: 'Case No. 48', sq: 'Çështja nr. 48' }, who: { uk: 'Хто з’їв торт?', en: 'Who ate the cake?', sq: 'Kush e hëngri tortën?' },
  lead: { uk: 'Свідків немає, лише крихти. Слідство встановило одне: торт пекли вдома, у Дурресі.', en: 'No witnesses, only crumbs. The investigation knows one thing: the cake was baked at home, in Durrës.', sq: 'S’ka dëshmitarë, vetëm thërrime. Hetimi di një gjë: torta u poq në shtëpi, në Durrës.' },
  tape: { uk: 'Свіжий торт. Не проходьте повз', en: 'Fresh cake. Do not walk past', sq: 'Tortë e freskët. Mos kaloni pa ndaluar' },
  marks: { uk: ['крихти', 'виделка', 'вишенька'], en: ['crumbs', 'fork', 'cherry'], sq: ['thërrime', 'pirun', 'vishnjë'] },
  board: { uk: 'До дошки', en: 'To the board', sq: 'Te tabela' }, buy: { uk: 'Замовити новий', en: 'Order a new one', sq: 'Porosit një të re' },
  menu: { uk: 'П’ятеро підозрюваних', en: 'Five suspects', sq: 'Pesë të dyshuar' }, fill: { uk: '48 облич у справі', en: '48 faces in the case', sq: '48 fytyra në çështje' },
  fillLead: { uk: 'Натисніть на фото. Червона нитка покаже спільників за смаком.', en: 'Tap a photo. The red thread will lead to its accomplices in flavour.', sq: 'Shtypni një foto. Filli i kuq tregon bashkëpunëtorët sipas shijes.' },
  file: { uk: 'Особова справа', en: 'Personal file', sq: 'Dosja personale' }, gang: { uk: 'Помічений у компанії', en: 'Seen in the company of', sq: 'Parë në shoqërinë e' }, stamp: { uk: 'Смачно', en: 'Delicious', sq: 'E shijshme' },
  decor: { uk: 'Речові докази', en: 'Physical evidence', sq: 'Provat materiale' }, proof: { uk: 'Доказ', en: 'Exhibit', sq: 'Prova' },
  order: { uk: 'Дайте свідчення', en: 'Make a statement', sq: 'Jepni dëshminë' }, orderLead: { uk: 'Який торт ви бачили востаннє? Опишіть, і ми спечемо такий самий.', en: 'What did the cake look like? Describe it and we will bake one just like it.', sq: 'Si dukej torta? Përshkruajeni dhe ne do të pjekim një njësoj.' },
  done: { uk: 'Свідчення прийнято', en: 'Statement taken', sq: 'Dëshmia u mor' }, end: { uk: 'Зізнавайтеся в чаті', en: 'Confess in the chat', sq: 'Rrëfehuni në bisedë' }, closed: { uk: 'Торт з’їдено. Справу закрито', en: 'Cake eaten. Case closed', sq: 'Torta u hëngër. Çështja u mbyll' },
};
const turn = (i) => ((i * 37) % 11) - 5;

const Tape = ({ className, n = 10 }) => { const { x } = useApp(); return <div className={`dt-tape ${className}`} aria-hidden="true"><p>{Array.from({ length: n }, (_, i) => <span key={i}>{x(copy.tape)}</span>)}</p></div>; };

function Hero() {
  const { t, x } = useApp();
  return (
    <section className="dt-hero">
      <Scene marks={x(copy.marks)} />
      <Tape className="dt-tape--a" />
      <div className="dt-name"><h1>{t('brand')}</h1><i aria-hidden="true" /></div>
      <Tape className="dt-tape--b" />
      <div className="dt-brief"><p className="dt-case">{x(copy.case)}</p><p className="dt-who">{x(copy.who)}</p><p>{x(copy.lead)}</p><p className="dt-row"><a className="dt-btn" href="#order">{x(copy.buy)}</a><a className="dt-btn dt-btn--ghost" href="#fillings">{x(copy.board)}</a></p></div>
    </section>
  );
}

function LineUp() {
  const app = useApp();
  return (
    <section className="dt-lineup" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ol className="dt-ruler" aria-hidden="true">{[40, 30, 20, 10].map((n) => <li key={n}>{n}</li>)}</ol>
      <ul className="dt-suspects">{menuData(app).map((c) => (
        <li key={c.id}><div className="dt-stand"><Art id={c.id} /><div className="dt-placard"><h3>{c.title}</h3><p>{c.hint}</p></div></div>
          <div className="dt-notes"><p>{c.description}</p>{!!c.rows.length && <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul>}
            <button type="button" className="dt-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></div></li>))}</ul>
    </section>
  );
}

/** Червоні нитки від обраного фото до всіх із тієї ж смакової групи. */
function Threads({ from, ids }) {
  const [paths, setPaths] = useState([]); const svg = useRef(null);
  useLayoutEffect(() => {
    const el = svg.current.parentElement;
    const at = (id) => { const e = el.querySelector(`[data-pin="${id}"]`); if (!e) return null; const r = e.getBoundingClientRect(); const b = el.getBoundingClientRect(); return [r.left + r.width / 2 - b.left, r.top + r.height / 2 - b.top]; };
    const draw = () => { const a = at(from); setPaths(a ? ids.map((id) => [id, at(id)]).filter(([, p]) => p).map(([id, p]) => { const d = Math.hypot(p[0] - a[0], p[1] - a[1]); return { id, d: `M${a}Q${(a[0] + p[0]) / 2} ${(a[1] + p[1]) / 2 + d * 0.07} ${p}`, len: d * 1.05 }; }) : []); };
    draw(); const ro = new ResizeObserver(draw); ro.observe(el); return () => ro.disconnect();
  }, [from, ids.join()]);
  return <svg className="dt-threads" ref={svg} aria-hidden="true">{paths.map((p, i) => <path key={`${from}-${p.id}`} d={p.d} style={{ '--len': p.len, animationDelay: `${i * 0.05}s` }} />)}</svg>;
}

function Board() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const c = cakeFillings.find((k) => k.id === id);
  const lead = c && f.list.includes(c) ? c : f.list.find((k) => k.id === 'pistachio_rasp') ?? f.list[0]; const gang = lead ? f.list.filter((k) => k !== lead && k.tags[0] === lead.tags[0]) : [];
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  return (
    <section className="dt-cork" id="fillings"><div className="dt-cork-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="dt-filter" /><NothingFound f={f} className="dt-none" button="dt-btn" />
      <div className="dt-board" ref={box}>
        <ul>{f.list.map((k, i) => <li key={k.id} style={{ '--r': `${turn(i)}deg`, '--y': `${((i * 53) % 17) - 8}px` }} className={id === k.id ? 'is-open' : ''}><button type="button" data-filling={k.id} aria-expanded={id === k.id} onClick={() => setId(id === k.id ? null : k.id)}><i data-pin={k.id} aria-hidden="true" /><Photo id={k.id} sizes="190px" /><span>{x(k.title)}</span></button></li>)}</ul>
        {lead && <Threads from={lead.id} ids={gang.map((k) => k.id)} />}
      </div>
      {c && <div className="dt-file" key={c.id}><p className="dt-file-tab">{x(copy.file)}</p><div className="dt-file-in">
        <div className="dt-clip"><Photo id={c.id} sizes="320px" /></div>
        <div className="dt-file-text"><h3>{x(c.title)}</h3><p>{x(c.description)}</p>{!!gang.length && <p className="dt-gang"><b>{x(copy.gang)}:</b> {gang.slice(0, 3).map((k) => x(k.title)).join(', ')}.</p>}<p><button type="button" className="dt-btn" data-order={c.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: c.id })}>{t('fillings.order')}</button></p></div>
        <span className="dt-stamp" aria-hidden="true">{x(copy.stamp)}</span>
        <button type="button" className="dt-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></button></div></div>}
    </section>
  );
}

function Statement() {
  const { x, order } = useApp();
  return (
    <section className="dt-desk" id="order"><div className="dt-cork-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div>
      <div className="dt-papers"><div className="dt-form"><OrderSteps art={artFor} /></div><div className="dt-typed"><OrderSummary />{isComplete(order) && <span className="dt-stamp" aria-hidden="true">{x(copy.done)}</span>}<p className="dt-weight">{x(business.weightNote)}</p></div></div>
    </section>
  );
}

export default function Detective() {
  const { t, x } = useApp();
  return (
    <div className="dt"><Hero />
      <main><LineUp /><Board />
        <section className="dt-lab" id="decor"><h2>{x(copy.decor)}</h2><ul>{decorStyles.map((d, i) => <li key={d.id} style={{ '--r': `${turn(i + 2) * 0.6}deg` }}><div className="dt-bag"><p aria-hidden="true">{x(copy.proof)} {'ABCDEF'[i]}</p><Art kind="decor" id={d.id} /></div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <Statement /></main>
      <footer className="dt-end" id="contacts"><h2>{x(copy.end)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="dt-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div>
        <p className="dt-stamp dt-stamp--end">{x(copy.closed)}</p></footer>
    </div>
  );
}
