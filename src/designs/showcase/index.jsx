import '@fontsource/kurale/cyrillic-400.css';
import '@fontsource/kurale/latin-400.css';
import '@fontsource/kurale/latin-ext-400.css';
import '@fontsource-variable/manrope/wght.css';
import { useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import './style.css';

const copy = {
  sign: { uk: 'Домашня кондитерська', en: 'Home bakery', sq: 'Pastiçeri shtëpie' },
  lead: {
    uk: 'Заходьте до вітрини. Торт до вашої дати спечемо в Дурресі.',
    en: 'Come up to the window. We’ll bake your cake in Durrës for the date you choose.',
    sq: 'Ejani te vitrina. Tortën tuaj e pjekim në Durrës për datën që zgjidhni.',
  },
  board: { uk: 'Ціни на торти', en: 'Cake prices', sq: 'Çmimet e tortave' },
  shelves: { uk: 'На полицях 48 начинок', en: '48 fillings on the shelves', sq: '48 mbushje në rafte' },
  shelvesLead: { uk: 'Торкніться ковпака, щоб роздивитися торт ближче.', en: 'Tap a glass dome to take a closer look.', sq: 'Prekni një kupolë qelqi për ta parë nga afër.' },
  jars: { uk: 'Прикраси в баночках', en: 'Decorations in jars', sq: 'Dekorime në kavanoza' },
  till: { uk: 'Каса', en: 'At the till', sq: 'Te arka' },
  door: { uk: 'Заходьте ще', en: 'Come again', sq: 'Ejani sërish' },
};

const Awning = ({ n = 17 }) => <div className="sc-awning" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;

const Stand = ({ tall }) => (
  <svg className="sc-stand" viewBox={`0 0 200 ${tall ? 96 : 46}`} aria-hidden="true">
    <ellipse cx="100" cy="9" rx="96" ry="9" fill="#fff" /><path d="M4 9q96 22 192 0v5q-96 22-192 0Z" fill="#cfe5dc" />
    <path d={tall ? 'M91 20h18l-3 52q26 6 30 18H64q4-12 30-18Z' : 'M91 20h18l3 8q20 5 24 14H64q4-9 24-14Z'} fill="#f4fffb" /><path d={tall ? 'M103 20h6l-3 52q26 6 30 18h-26Z' : 'M103 20h6l3 8q20 5 24 14h-26Z'} fill="#bfdcd0" />
  </svg>
);

/** Фасад: вітрина і є меню, кожен виріб стоїть на своїй підставці. */
function Front() {
  const app = useApp();
  const { t, x } = app;
  const glass = useRef(null);
  const shine = (e) => {
    const r = glass.current.getBoundingClientRect();
    glass.current.style.setProperty('--gx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  };
  const menu = menuData(app);
  return (
    <section className="sc-front" id="menu">
      <div className="sc-signboard">
        <h1>{t('brand')}</h1>
        <p>{x(copy.sign)}</p>
      </div>
      <Awning />
      <div className="sc-window" ref={glass} onPointerMove={shine}>
        <h2 className="vh">{t('menu.title')}</h2>
        <ul>
          {menu.map((c, i) => (
            <li key={c.id} style={{ '--i': i }}>
              <button type="button" onClick={() => app.startOrder(c.patch)} aria-label={`${t('menu.choose')}: ${c.title}`}>
                <Art id={c.id} /><Stand tall={i % 2 === 0} />
                <span className="sc-tag"><b>{c.title}</b><span>{c.hint}</span></span>
              </button>
            </li>
          ))}
        </ul>
        <div className="sc-glare" aria-hidden="true" />
      </div>
      <div className="sc-sill">
        <p>{x(copy.lead)}</p>
        <a className="sc-btn" href="#order">{t('nav.order')}</a><a className="sc-btn sc-btn--line" href="#fillings">{t('nav.fillings')}</a>
      </div>
    </section>
  );
}

function Board() {
  const app = useApp();
  const rows = menuData(app);
  return (
    <section className="sc-tiles sc-boardwrap">
      <div className="sc-board">
        <h2>{app.x(copy.board)}</h2>
        <ul>{rows[0].rows.map((r) => (
          <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}>
            <Art id={r.id} /><span><strong>{r.label}</strong><span>{r.text}</span></span><b>{r.price}<small>{r.note}</small></b>
          </button></li>
        ))}</ul>
        <ul className="sc-board-rest">{rows.slice(1).map((c) => <li key={c.id}><h3>{c.title}</h3><p>{c.description}</p>{c.rows.length ? c.rows.map((r) => <p key={r.id}><span>{r.label}</span> <b>{r.price}</b></p>) : <p><b>{c.price}</b></p>}</li>)}</ul>
      </div>
    </section>
  );
}

function Shelf({ tag, items, open, setOpen }) {
  const { t, x, startOrder } = useApp();
  const row = useRef(null);
  const f = items.find((k) => k.id === open);
  const slide = (d) => row.current.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="sc-shelf" id={`shelf-${tag}`}>
      <div className="sc-shelf-head"><h3>{t(`tag.${tag}`)}</h3>
        <div><button type="button" onClick={() => slide(-1)} aria-label={t('fillings.prev')}>←</button><button type="button" onClick={() => slide(1)} aria-label={t('fillings.next')}>→</button></div></div>
      <ul ref={row}>
        {items.map((k) => (
          <li key={k.id}>
            <button type="button" className={`sc-dome${k.id === open ? ' is-open' : ''}`} data-filling={k.id} aria-expanded={k.id === open} onClick={() => setOpen(k.id === open ? null : k.id)}>
              <span className="sc-glass"><Photo id={k.id} sizes="220px" /></span>
              <span className="sc-plate" aria-hidden="true" />
              <span className="sc-name">{x(k.title)}</span>
            </button>
          </li>
        ))}
      </ul>
      {f && (
        <div className="sc-close">
          <Photo id={f.id} alt={x(f.title)} sizes="(max-width: 760px) 100vw, 560px" />
          <div><h4>{x(f.title)}</h4><p>{x(f.description)}</p>
            <button type="button" className="sc-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button>
            <button type="button" className="sc-btn sc-btn--line" onClick={() => setOpen(null)}>{t('fillings.close')}</button></div>
        </div>
      )}
    </div>
  );
}

function Shelves() {
  const { t, x } = useApp();
  const { list, query, setQuery, reset } = useFillings();
  const [open, setOpen] = useState('mint_straw');
  const groups = useMemo(() => tagOrder.map((tag) => [tag, list.filter((f) => f.tags[0] === tag)]).filter(([, l]) => l.length), [list]);
  return (
    <section className="sc-shelves" id="fillings">
      <div className="sc-shelves-head">
        <h2>{x(copy.shelves)}</h2><p>{x(copy.shelvesLead)}</p>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        <nav aria-label={t('nav.fillings')}>{groups.map(([tag]) => <a key={tag} href={`#shelf-${tag}`}>{t(`tag.${tag}`)}</a>)}</nav>
      </div>
      {groups.map(([tag, items]) => <Shelf key={tag} tag={tag} items={items} open={open} setOpen={setOpen} />)}
      {!list.length && <div className="sc-none"><p>{t('fillings.none')}</p><button type="button" className="sc-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
    </section>
  );
}

function Jars() {
  const { t, x } = useApp();
  return (
    <section className="sc-tiles sc-jars" id="decor">
      <h2>{x(copy.jars)}</h2>
      <ul>{decorStyles.map((d) => (
        <li key={d.id}><div className="sc-jar"><Art kind="decor" id={d.id} /></div>
          <h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p className="sc-extra">{t(d.extra ? 'decor.extra' : 'decor.free')}</p></li>
      ))}</ul>
    </section>
  );
}

export default function MintShowcase() {
  const { t, x } = useApp();
  return (
    <div className="sc">
      <Front />
      <main>
        <Board /><Shelves /><Jars />
        <section className="sc-till" id="order">
          <h2>{x(copy.till)}</h2>
          <div className="sc-till-row"><OrderSteps art={artFor} /><div className="sc-receipt"><OrderSummary /></div></div>
          <p className="sc-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="sc-door" id="contacts">
        <Awning />
        <div className="sc-door-row">
          <div><h2>{x(copy.door)}</h2><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p></div>
          <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        </div>
        <div className="sc-floor"><VersionNote /></div>
      </footer>
    </div>
  );
}
