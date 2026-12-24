import '@fontsource/lobster/cyrillic-400.css';
import '@fontsource/lobster/latin-400.css';
import '@fontsource/lobster/latin-ext-400.css';
import '@fontsource-variable/golos-text/wght.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, photoSrc, tagOrder } from '../../core/catalog.js';
import { useCalm, useFillings, useNarrow } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Glitter } from './Glitter.jsx';
import logo from './logo.webp';
import logoSmall from './logo-640.webp';
import './style.css';

const copy = {
  bite: { uk: 'Відкусіть перші', en: 'Take the first bite', sq: 'Kafshoni të parët' },
  lead: { uk: 'Торти, після яких на губах лишається трохи золота. Печемо вдома в Дурресі, до вашої дати.', en: 'Cakes that leave a little gold on your lips. Home-baked in Durrës for your date.', sq: 'Torta që ju lënë pak ar në buzë. Të pjekura në shtëpi në Durrës, për datën tuaj.' },
  menu: { uk: 'Меню', en: 'Menu', sq: 'Menyja' },
  sheet: { uk: 'Плівка: 48 кадрів', en: 'The film: 48 frames', sq: 'Filmi: 48 kuadro' },
  sheetLead: { uk: 'Ведіть лупою, щоб побачити колір. Натисніть на кадр, і ми його надрукуємо.', en: 'Move the loupe to see the colour. Click a frame and we’ll print it.', sq: 'Lëvizni lupën për të parë ngjyrën. Klikoni një kuadër dhe ne e printojmë.' },
  sheetTouch: { uk: 'Торкніться кадру, і ми його надрукуємо в кольорі.', en: 'Tap a frame and we’ll print it in colour.', sq: 'Prekni një kuadër dhe ne e printojmë me ngjyra.' },
  decor: { uk: 'Останній штрих', en: 'The finishing touch', sq: 'Prekja e fundit' },
  order: { uk: 'Ваш торт', en: 'Your cake', sq: 'Torta juaj' },
  end: { uk: 'До смачної зустрічі', en: 'See you over cake', sq: 'Shihemi me tortë' },
};

/** Відблиск на лаку ходить за курсором. */
function useGloss(ref) {
  const calm = useCalm();
  useEffect(() => {
    if (calm) return;
    const move = (e) => { ref.current?.style.setProperty('--mx', `${e.clientX}px`); ref.current?.style.setProperty('--my', `${e.clientY}px`); };
    addEventListener('pointermove', move, { passive: true });
    return () => removeEventListener('pointermove', move);
  }, [calm]);
}

function Hero() {
  const { t, x } = useApp();
  return (
    <section className="gd-hero">
      <div className="gd-hero-text"><h1><span className="vh">{t('brand')}. </span>{x(copy.bite)}</h1><p>{x(copy.lead)}</p><div><a className="gd-btn" href="#order">{t('nav.order')}</a><a className="gd-btn gd-btn--line" href="#fillings">{t('nav.fillings')}</a></div></div>
      <img className="gd-logo" src={logo} srcSet={`${logoSmall} 640w, ${logo} 1200w`} sizes="(max-width: 800px) 100vw, 60vw" width="1200" height="1200" alt="Ksiutortik" />
      <Glitter />
      <svg className="gd-splash" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true"><path fill="#0b0b10" d="M0 220V150C70 150 96 96 150 104c46 7 40 62 88 62 60 0 58-120 132-120 62 0 54 96 116 104 74 10 92-58 156-50 56 7 60 60 120 58 84-3 86-112 176-122 74-8 80 74 140 80 66 7 78-60 142-62 70-2 92 70 220 60v136Z" /><path fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.85" d="M330 74c14-14 32-16 50-6M906 84c18-22 38-34 66-36M136 122c8-4 16-4 24 2M1192 92c14-10 28-14 46-12" /></svg>
    </section>
  );
}

/** П'ять навскісних смуг, як шари торта на логотипі; обрана розсувається. */
function Menu() {
  const app = useApp();
  const [open, setOpen] = useState('cake');
  const flat = useNarrow(1160);
  return (
    <section className="gd-menu" id="menu">
      <h2 className="vh">{app.x(copy.menu)}</h2>
      <ul>
        {menuData(app).map((c) => {
          const on = flat || open === c.id;
          return (
            <li key={c.id} className={on ? 'is-on' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(c.id)}>
              <div className="gd-slab">
                <Art id={c.id} />
                <h3>{flat ? c.title : <button type="button" aria-expanded={on} onClick={() => setOpen(c.id)} onFocus={() => setOpen(c.id)}>{c.title}</button>}</h3>
                {on ? (
                  <div className="gd-slab-more">
                    <p>{c.description}</p>
                    {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
                    <button type="button" className="gd-btn gd-btn--self" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
                  </div>
                ) : <p className="gd-slab-hint">{c.hint}</p>}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Print({ f }) {
  const { t, x, startOrder } = useApp();
  return (
    <div className="gd-print">
      <div className="gd-paper" key={f.id}><Photo id={f.id} alt={x(f.title)} sizes="(max-width: 1000px) 92vw, 440px" /></div>
      <h3>{x(f.title)}</h3><p>{x(f.description)}</p>
      <button type="button" className="gd-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button>
    </div>
  );
}

function Film() {
  const { t, x } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [pick, setPick] = useState(() => list.find((f) => f.id === 'truffle') ?? list[0]);
  const tablet = useNarrow(1160); const phone = useNarrow(620);
  const per = phone ? 2 : tablet ? 3 : 4;
  const strips = useMemo(() => Array.from({ length: Math.ceil(list.length / per) }, (_, i) => list.slice(i * per, i * per + per)), [list, per]);
  const lens = useRef(null); const sheet = useRef(null);
  const look = (e) => {
    const el = lens.current; const frame = e.pointerType === 'mouse' && e.target.closest?.('[data-filling]');
    if (!frame) { el.classList.remove('is-on'); return; }
    const pic = frame.querySelector('img').getBoundingClientRect(); const box = sheet.current.getBoundingClientRect(); const zoom = 2.1;
    const u = Math.min(1, Math.max(0, (e.clientX - pic.left) / pic.width)), v = Math.min(1, Math.max(0, (e.clientY - pic.top) / pic.height));
    el.style.translate = `${e.clientX - box.left - 95}px ${e.clientY - box.top - 95}px`;
    el.style.backgroundImage = `url("${photoSrc(frame.dataset.filling, 940)}")`; el.style.backgroundSize = `${pic.width * zoom}px ${pic.height * zoom}px`;
    el.style.backgroundPosition = `${95 - u * pic.width * zoom}px ${95 - v * pic.height * zoom}px`; el.classList.add('is-on');
  };
  return (
    <section className="gd-film" id="fillings">
      <div className="gd-film-head"><h2>{x(copy.sheet)}</h2><p>{x(tablet ? copy.sheetTouch : copy.sheetLead)}</p>
        <div className="gd-filter">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
          {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
        </div></div>
      <div className="gd-table">
        <div className="gd-sheet" ref={sheet} onPointerMove={look} onPointerLeave={() => lens.current.classList.remove('is-on')}>
          {strips.map((s, i) => (
            <div key={i}>
              <ul className="gd-strip" style={{ '--n': per, '--tilt': `${[0.35, -0.25, 0.15, -0.4][i % 4]}deg` }}>
                {s.map((f) => <li key={f.id}><button type="button" data-filling={f.id} aria-pressed={f.id === pick.id} onClick={() => setPick(f)}><Photo id={f.id} sizes="240px" /><span>{x(f.title)}</span>
                  {f.id === pick.id && <svg className="gd-pencil" viewBox="0 0 200 130" preserveAspectRatio="none" aria-hidden="true"><path d="M30 24C70 2 160 2 186 44c22 40-34 76-96 78C36 124 2 98 10 60 16 34 50 14 104 12c30-1 54 4 70 14" /></svg>}</button></li>)}
              </ul>
              {tablet && s.some((f) => f.id === pick.id) && <Print f={pick} />}
            </div>
          ))}
          {!list.length && <div className="gd-none"><p>{t('fillings.none')}</p><button type="button" className="gd-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
          <div className="gd-loupe" ref={lens} aria-hidden="true" />
        </div>
        {!tablet && <Print f={pick} />}
      </div>
    </section>
  );
}

export default function BlackGold() {
  const { t, x } = useApp();
  const root = useRef(null);
  useGloss(root);
  return (
    <div className="gd" ref={root}>
      <Hero />
      <main>
        <Menu />
        <Film />
        <section className="gd-decor" id="decor">
          <h2>{x(copy.decor)}</h2>
          <ul>{decorStyles.map((d) => <li key={d.id}><Art kind="decor" id={d.id} /><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul>
        </section>
        <section className="gd-order" id="order">
          <h2>{x(copy.order)}</h2>
          <div className="gd-order-row"><OrderSteps art={artFor} /><OrderSummary /></div>
          <p className="gd-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="gd-end" id="contacts">
        <h2>{x(copy.end)}</h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <div><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote /></div>
      </footer>
    </div>
  );
}
