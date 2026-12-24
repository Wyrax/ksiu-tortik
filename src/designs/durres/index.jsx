import '@fontsource-variable/sofia-sans-extra-condensed/index.css';
import '@fontsource-variable/literata/index.css';
import '@fontsource-variable/literata/wght-italic.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles, photoSrc, tagOrder } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { isComplete, pickedFilling } from '../../core/order.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Evening } from './Evening.jsx';
import './style.css';

const copy = {
  name: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  hello: { uk: 'Солодкий привіт із Дурреса', en: 'Sweet greetings from Durrës', sq: 'Përshëndetje të ëmbla nga Durrësi' },
  lead: { uk: 'Печемо торти вдома, у місті біля моря. Оберіть начинку, а ми спечемо її до вашої дати.', en: 'We bake at home, in a city by the sea. Pick a filling and we will have it ready for your date.', sq: 'Pjekim në shtëpi, në një qytet buzë detit. Zgjidhni mbushjen dhe ne e bëjmë gati për datën tuaj.' },
  menu: { uk: 'П’ять листівок', en: 'Five postcards', sq: 'Pesë kartolina' },
  fill: { uk: 'Аркуш із 48 марок', en: 'A sheet of 48 stamps', sq: 'Fletë me 48 pulla' },
  fillLead: { uk: 'Відірвіть марку, і вам прийде листівка про цю начинку.', en: 'Tear off a stamp to get a postcard about that filling.', sq: 'Shkëputni një pullë dhe do të merrni një kartolinë për atë mbushje.' },
  drop: { uk: 'Прибрати листівку', en: 'Put the postcard away', sq: 'Hiqe kartolinën' },
  decor: { uk: 'Наліпки на торт', en: 'Stickers for the cake', sq: 'Ngjitëse për tortën' },
  order: { uk: 'Напишіть листівку', en: 'Write your postcard', sq: 'Shkruani kartolinën' },
  orderLead: { uk: 'Ви обираєте, а текст на листівці пишеться сам. Лишиться надіслати.', en: 'You choose and the postcard writes itself. Then just send it.', sq: 'Ju zgjidhni, kartolina shkruhet vetë. Pastaj vetëm e dërgoni.' },
  to: { uk: 'Кому: Ксютортик, Дуррес', en: 'To: Ksiutortik, Durrës', sq: 'Për: Ksiutortik, Durrës' },
  end: { uk: 'Вікно ще світиться', en: 'The window is still lit', sq: 'Drita ende është ndezur' },
  endLead: { uk: 'Пишіть, розкажемо про торти й порахуємо ціну.', en: 'Write to us about cakes and we will work out the price.', sq: 'Na shkruani për tortat dhe ne do t’ju llogarisim çmimin.' },
};
const LETTERS = ['rainbow', 'red_velvet', 'lemon_cherry', 'blueberry', 'mint_lemon', 'berry_lemon', 'kiwi', 'fruity', 'peach', 'pistachio_rasp'];
const MARKS = [['.dr-hero', 0], ['#menu', 0.2], ['#fillings', 0.42], ['#decor', 0.68], ['#order', 0.8], ['#contacts', 0.93]];

const Postmark = ({ className = '' }) => {
  const { x } = useApp(); const city = x(contacts.city).toUpperCase();
  return <svg className={`dr-mark ${className}`} viewBox="0 0 230 110" aria-hidden="true"><g fill="none" stroke="currentColor" strokeWidth="3.500"><circle cx="55" cy="55" r="50" /><circle cx="55" cy="55" r="33" strokeWidth="2" />{[22, 40, 58, 76].map((y) => <path key={y} d={`M108 ${y}q15-12 30 0t30 0 30 0 30 0`} />)}</g><text x="55" y="63" textAnchor="middle" fontSize="23" fontWeight="800" fill="currentColor">{city}</text></svg>;
};

function Hero() {
  const { lang, t, x } = useApp(); let n = 0;
  return (
    <section className="dr-hero">
      <p className="dr-hello">{x(copy.hello)}</p>
      <h1 aria-label={t('brand')}>{copy.name[lang].map((part) => <span key={part} className="dr-word" aria-hidden="true">{[...part].map((ch, i) => { const k = n++; return <span key={i} className="dr-letter" style={{ '--i': k }}><b>{ch}</b><i style={{ backgroundImage: `url(${photoSrc(LETTERS[k % LETTERS.length], 480)})` }}>{ch}</i></span>; })}</span>)}</h1>
      <div className="dr-hero-text"><p>{x(copy.lead)}</p><p className="dr-row"><a className="dr-btn" href="#order">{t('nav.order')}</a><a className="dr-btn dr-btn--ghost" href="#fillings">{t('nav.fillings')}</a></p></div>
    </section>
  );
}

function Posters() {
  const app = useApp();
  return (
    <section className="dr-sec" id="menu">
      <h2>{app.x(copy.menu)}</h2>
      <ul className="dr-posters">
        {menuData(app).map((c) => (
          <li key={c.id} className={`dr-poster dr-poster--${c.id}`}>
            <div className="dr-view"><h3>{c.title}</h3><Art id={c.id} /></div>
            <div className="dr-about">
              <p>{c.description}</p>
              {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p className="dr-price">{c.price}</p>}
              <button type="button" className="dr-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Stamps() {
  const { t, x, startOrder } = useApp(); const { list, tag, setTag, query, setQuery, reset } = useFillings(); const [open, setOpen] = useState(null); const box = useRef(null);
  const f = cakeFillings.find((c) => c.id === open);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${open}"]`); setOpen(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!open) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [open]);
  return (
    <section className="dr-sec" id="fillings" ref={box}>
      <h2>{x(copy.fill)}</h2><p className="dr-lead">{x(copy.fillLead)}</p>
      <div className="dr-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      <ul className="dr-stamps">
        {list.map((c) => <li key={c.id} className={open === c.id ? 'is-open' : ''}><button type="button" data-filling={c.id} aria-expanded={open === c.id} onClick={() => setOpen(open === c.id ? null : c.id)}><span className="dr-stamp"><Photo id={c.id} sizes="200px" /><span>{x(c.title)}</span></span>{open === c.id && <Postmark />}</button></li>)}
      </ul>
      {!list.length && <div className="dr-none"><p>{t('fillings.none')}</p><button type="button" className="dr-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
      {f && <div className="dr-card" key={f.id}><div className="dr-card-in">
        <div className="dr-card-text"><h3>{x(f.title)}</h3><p>{x(f.description)}</p></div>
        <div className="dr-card-side"><span className="dr-stamp"><Photo id={f.id} sizes="200px" /></span><Postmark /><button type="button" className="dr-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button></div>
        <button type="button" className="dr-close" aria-label={x(copy.drop)} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" /></svg></button>
      </div></div>}
    </section>
  );
}

function OrderCard() {
  const { t, x, order } = useApp(); const f = pickedFilling(order); const done = isComplete(order);
  return (
    <section className="dr-sec" id="order">
      <h2>{x(copy.order)}</h2><p className="dr-lead">{x(copy.orderLead)}</p>
      <div className="dr-letter-card"><div className="dr-sheet">
        <OrderSteps art={artFor} />
        <div className="dr-address">
          <div className="dr-corner"><span className="dr-stamp">{f && order.category === 'cake' ? <Photo id={f.id} sizes="200px" /> : <span className="dr-stamp-art"><Art id={order.category ?? 'cake'} /></span>}</span>{done && <Postmark />}</div>
          <p className="dr-to">{x(copy.to)}</p>
          <OrderSummary />
        </div>
      </div></div>
      <p className="dr-weight">{x(business.weightNote)}</p>
      <span className="vh">{t('brand')}</span>
    </section>
  );
}

const SHAPES = ['circle(49%)', 'polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)', 'polygon(50% 0, 96% 18%, 90% 68%, 50% 100%, 10% 68%, 4% 18%)', 'ellipse(50% 42%)', 'polygon(30% 0, 70% 0, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0 70%, 0 30%)', 'inset(8% 0 round 22%)'];

export default function Durres() {
  const { t, x } = useApp();
  return (
    <div className="dr">
      <Evening marks={MARKS} />
      <div className="dr-page">
        <Hero />
        <main>
          <Posters />
          <Stamps />
          <section className="dr-sec" id="decor">
            <h2>{x(copy.decor)}</h2>
            <ul className="dr-labels">{decorStyles.map((d, i) => <li key={d.id}><div className="dr-label" style={{ '--shape': SHAPES[i % SHAPES.length] }}><span><Art kind="decor" id={d.id} /></span></div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul>
          </section>
          <OrderCard />
        </main>
        <footer className="dr-sec dr-end" id="contacts">
          <h2>{x(copy.end)}</h2><p className="dr-lead">{x(copy.endLead)}</p>
          <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
          <div className="dr-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote /></div>
        </footer>
      </div>
    </div>
  );
}
