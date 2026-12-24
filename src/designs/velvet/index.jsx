import '@fontsource/yeseva-one/cyrillic-400.css';
import '@fontsource/yeseva-one/latin-400.css';
import '@fontsource/yeseva-one/latin-ext-400.css';
import '@fontsource-variable/commissioner/wght.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { StageCake } from './StageCake.jsx';
import './style.css';

const copy = {
  lead: {
    uk: 'Домашні торти в Дурресі. Сьогодні в головній ролі ваш.',
    en: 'Homemade cakes in Durrës. Tonight yours has the leading role.',
    sq: 'Torta shtëpie në Durrës. Sonte rolin kryesor e ka e juaja.',
  },
  toList: { uk: 'Дивитися репертуар', en: 'See the repertoire', sq: 'Shihni repertorin' },
  spin: { uk: 'Торт можна покрутити', en: 'Drag the cake to spin it', sq: 'Tërhiqeni tortën për ta rrotulluar' },
  menu: { uk: 'У програмі', en: 'On the programme', sq: 'Në program' },
  list: { uk: 'Репертуар: 48 начинок', en: 'The repertoire: 48 fillings', sq: 'Repertori: 48 mbushje' },
  decor: { uk: 'Гримерка', en: 'The dressing room', sq: 'Dhoma e grimit' },
  decorLead: { uk: 'У що вдягнемо торт перед виходом.', en: 'What your cake will wear on stage.', sq: 'Çfarë do të veshë torta para daljes.' },
  order: { uk: 'Квиток на ваш торт', en: 'A ticket for your cake', sq: 'Bileta për tortën tuaj' },
  end: { uk: 'До зустрічі після вистави', en: 'See you after the show', sq: 'Shihemi pas shfaqjes' },
};

function Hero() {
  const { t, x } = useApp();
  const box = useRef(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { const id = setTimeout(() => setOpen(true), 250); return () => clearTimeout(id); }, []);
  // Промінь іде за курсором.
  const aim = (e) => {
    const r = box.current.getBoundingClientRect();
    box.current.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    box.current.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };
  return (
    <section className={`vn-hero${open ? ' is-open' : ''}`} ref={box} onPointerMove={aim}>
      <h1 className="vn-brand" data-text={t('brand')}>{t('brand')}</h1>
      <div className="vn-beam" aria-hidden="true" />
      <StageCake className="vn-cake" />
      <div className="vn-floor" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <i key={i} />)}</div>
      <div className="vn-hero-text">
        <p>{x(copy.lead)}</p>
        <div><a className="vn-btn" href="#order">{t('nav.order')}</a><a className="vn-link" href="#fillings">{x(copy.toList)}</a></div>
      </div>
      <p className="vn-spin">{x(copy.spin)}</p>
      <div className="vn-curtain vn-curtain--l" aria-hidden="true" /><div className="vn-curtain vn-curtain--r" aria-hidden="true" />
      <div className="vn-valance" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
    </section>
  );
}

function Programme() {
  const app = useApp();
  return (
    <section className="vn-sec vn-programme" id="menu">
      <h2>{app.x(copy.menu)}</h2>
      <div className="vn-acts">
        {menuData(app).map((c) => (
          <article key={c.id} className={`vn-act vn-act--${c.id}`}>
            <div className="vn-medal"><Art id={c.id} /></div>
            <h3>{c.title}</h3>
            <p>{c.description}</p>
            {c.rows.length ? <ul>{c.rows.map((r) => (
              <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && <small>, {r.note}</small>}</span><i /><b>{r.price}</b></button></li>
            ))}</ul> : <p className="vn-ask">{c.price}</p>}
            <button type="button" className="vn-link" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
          </article>
        ))}
      </div>
    </section>
  );
}

function Repertoire() {
  const { t, x, startOrder } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [id, setId] = useState('red_velvet');
  const f = cakeFillings.find((k) => k.id === id);
  const step = (d) => {
    const row = list.length ? list : cakeFillings;
    const i = row.findIndex((k) => k.id === id);
    setId(row[(i + d + row.length) % row.length].id);
  };
  return (
    <section className="vn-sec vn-rep" id="fillings">
      <h2>{x(copy.list)}</h2>
      <div className="vn-rep-row">
        <div className="vn-stage" aria-live="polite">
          <div className="vn-frame"><Photo key={f.id} id={f.id} alt={x(f.title)} sizes="(max-width: 900px) 100vw, 620px" /></div>
          <div className="vn-now">
            <h3>{x(f.title)}</h3>
            <p>{x(f.description)}</p>
            <div className="vn-now-nav">
              <button type="button" className="vn-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button>
              <button type="button" className="vn-round" onClick={() => step(-1)} aria-label={t('fillings.prev')}>‹</button>
              <button type="button" className="vn-round" onClick={() => step(1)} aria-label={t('fillings.next')}>›</button>
            </div>
          </div>
        </div>
        <div className="vn-bill">
          <div className="vn-filter">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
            <div>{[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}</div>
          </div>
          <ul>{list.map((k) => <li key={k.id}><button type="button" data-filling={k.id} aria-pressed={k.id === id} onClick={() => setId(k.id)}>{x(k.title)}</button></li>)}</ul>
          {!list.length && <p>{t('fillings.none')} <button type="button" className="vn-link" onClick={reset}>{t('fillings.reset')}</button></p>}
        </div>
      </div>
    </section>
  );
}

function DressingRoom() {
  const { t, x } = useApp();
  return (
    <section className="vn-sec vn-dress" id="decor">
      <h2>{x(copy.decor)}</h2><p className="vn-sub">{x(copy.decorLead)}</p>
      <ul>{decorStyles.map((d) => (
        <li key={d.id}>
          <div className="vn-mirror"><Art kind="decor" id={d.id} /></div>
          <h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p className="vn-ask">{t(d.extra ? 'decor.extra' : 'decor.free')}</p>
        </li>
      ))}</ul>
    </section>
  );
}

export default function VelvetNight() {
  const { t, x } = useApp();
  return (
    <div className="vn">
      <Hero />
      <main>
        <Programme /><Repertoire /><DressingRoom />
        <section className="vn-sec vn-order" id="order">
          <h2>{x(copy.order)}</h2>
          <div className="vn-order-row"><OrderSteps art={artFor} /><OrderSummary /></div>
          <p className="vn-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="vn-end" id="contacts">
        <h2>{x(copy.end)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <p>{x(business.about)}</p>
        <p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p>
        <VersionNote />
        <div className="vn-floor" aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <i key={i} />)}</div>
      </footer>
    </div>
  );
}
