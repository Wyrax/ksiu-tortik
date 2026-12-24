import '@fontsource/lobster/cyrillic-400.css';
import '@fontsource/lobster/latin-400.css';
import '@fontsource/lobster/latin-ext-400.css';
import '@fontsource-variable/golos-text/wght.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles } from '../../core/catalog.js';
import { useCalm, useNarrow } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Flavours } from './Flavours.jsx';
import { Glitter } from './Glitter.jsx';
import logo from './logo.webp';
import logoSmall from './logo-640.webp';
import './style.css';

const copy = {
  bite: { uk: 'Відкусіть перші', en: 'Take the first bite', sq: 'Kafshoni të parët' },
  lead: { uk: 'Торти, після яких на губах лишається трохи золота. Печемо вдома в Дурресі, до вашої дати.', en: 'Cakes that leave a little gold on your lips. Home-baked in Durrës for your date.', sq: 'Torta që ju lënë pak ar në buzë. Të pjekura në shtëpi në Durrës, për datën tuaj.' },
  menu: { uk: 'Меню', en: 'Menu', sq: 'Menyja' },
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

export default function BlackGold() {
  const { t, x } = useApp();
  const root = useRef(null);
  useGloss(root);
  return (
    <div className="gd" ref={root}>
      <Hero />
      <main>
        <Menu />
        <Flavours />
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
