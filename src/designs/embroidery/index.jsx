import '@fontsource-variable/handjet/full.css';
import '@fontsource/alegreya-sans/cyrillic-400.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-ext-400.css';
import '@fontsource/alegreya-sans/cyrillic-700.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya-sans/latin-ext-700.css';
import '@fontsource/alegreya-sans/cyrillic-800.css';
import '@fontsource/alegreya-sans/latin-800.css';
import '@fontsource/alegreya-sans/latin-ext-800.css';
import { useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings, useNarrow } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Band, PhotoStitch, Stitched, StitchedArt, textGrid } from './stitch.jsx';
import './style.css';

const copy = {
  lead: {
    uk: 'Торти, над якими працюють, як над вишивкою: шар за шаром, без поспіху. Дуррес.',
    en: 'Cakes made the way embroidery is made: layer by layer, without hurry. Durrës.',
    sq: 'Torta të bëra si qëndisma: shtresë pas shtrese, pa nxitim. Durrës.',
  },
  key: { uk: 'Умовні позначки: усе, що печемо', en: 'Key to the pattern: everything we bake', sq: 'Çelësi i modelit: gjithçka që pjekim' },
  photos: { uk: '48 вишитих начинок', en: '48 stitched fillings', sq: '48 mbushje të qëndisura' },
  photosLead: { uk: 'Наведіть або торкніться, і вишивка стане справжнім тортом.', en: 'Hover or tap, and the embroidery turns into a real cake.', sq: 'Kaloni mbi të ose prekeni, dhe qëndisma bëhet tortë e vërtetë.' },
  decor: { uk: 'Оздоблення', en: 'Trimmings', sq: 'Zbukurime' },
  order: { uk: 'Візерунок вашого торта', en: 'The pattern for your cake', sq: 'Modeli i tortës suaj' },
  yours: { uk: 'Ваш напис', en: 'Your words', sq: 'Fjalët tuaja' },
};

function Brand() {
  const { t } = useApp();
  const narrow = useNarrow(760);
  const name = t('brand');
  const lines = narrow ? (name === 'Ксютортик' ? ['Ксю', 'тортик'] : ['Ksiu', 'tortik']) : [name];
  const [w, h, size] = narrow ? [88, 54, 30] : [158, 36, 36];
  return <h1 aria-label={name}><Stitched key={name + narrow} make={() => textGrid(lines, w, h, size, '#c81e5a')} w={w} h={h} duration={1900} className="em-brand" /></h1>;
}

function Hoop({ children, big }) {
  return <div className={`em-hoop${big ? ' em-hoop--big' : ''}`}><i aria-hidden="true" /><div>{children}</div></div>;
}

function Hero() {
  const { t, x } = useApp();
  return (
    <section className="em-hero">
      <Brand />
      <div className="em-hero-text"><p>{x(copy.lead)}</p><div><a className="em-btn" href="#order">{t('nav.order')}</a><a className="em-btn em-btn--line" href="#fillings">{t('nav.fillings')}</a></div></div>
      <Hoop big><StitchedArt id="cake" w={72} /></Hoop>
      <svg className="em-needle" viewBox="0 0 420 300" aria-hidden="true">
        <path className="em-thread" d="M414 18C330 2 300 92 214 96 128 100 150 196 78 214 40 224 22 190 12 160" />
        <path d="M2 128 12 162 18 126Q10 104 2 128Z" fill="#dfe9e6" stroke="#59786f" strokeWidth="1.500" /><path d="M9 118v12" stroke="#59786f" strokeWidth="2.500" strokeLinecap="round" />
      </svg>
    </section>
  );
}

function Key() {
  const app = useApp();
  return (
    <section className="em-sec" id="menu">
      <h2>{app.x(copy.key)}</h2>
      <div className="em-key">
        {menuData(app).map((c) => (
          <article key={c.id} className={`em-cell em-cell--${c.id}`}>
            <div className="em-chart"><StitchedArt id={c.id} w={c.id === 'cake' ? 64 : 48} /></div>
            <div className="em-cell-text">
              <h3>{c.title}</h3><p>{c.description}</p>
              {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
              <button type="button" className="em-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Filling({ f, open, toggle }) {
  const { t, x, startOrder } = useApp();
  const img = useRef(null);
  return (
    <li className={`em-photo${open ? ' is-open' : ''}`}>
      <button type="button" data-filling={f.id} aria-expanded={open} onClick={toggle}>
        <span className="em-pic"><span><Photo id={f.id} ref={img} sizes={open ? '560px' : '280px'} /><PhotoStitch img={img} /></span></span>
        <span className="em-photo-name">{x(f.title)}</span>
      </button>
      {open && <div className="em-photo-more"><p>{x(f.description)}</p><button type="button" className="em-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button></div>}
    </li>
  );
}

function Fillings() {
  const { t, x } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [open, setOpen] = useState('orange_in_blueberry');
  return (
    <section className="em-sec em-fill" id="fillings">
      <h2>{x(copy.photos)}</h2><p className="em-lead">{x(copy.photosLead)}</p>
      <div className="em-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      <ul className="em-photos">{list.map((f) => <Filling key={f.id} f={f} open={open === f.id} toggle={() => setOpen(open === f.id ? null : f.id)} />)}</ul>
      {!list.length && <div className="em-none"><p>{t('fillings.none')}</p><button type="button" className="em-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
    </section>
  );
}

/** Напис на торті одразу вишивається в підсумку. */
function Sampler() {
  const { order, t, x } = useApp();
  const words = (order.inscription.trim() || t('brand')).split(/\s+/);
  const lines = words.reduce((a, w) => { const last = a.at(-1); if (last && (last + ' ' + w).length <= 13) a[a.length - 1] = `${last} ${w}`; else a.push(w); return a; }, []);
  const w = Math.max(64, Math.max(...lines.map((l) => l.length)) * 8 + 10); const h = lines.length * 17 + 4;
  return <figure className="em-sampler"><Stitched key={lines.join('|')} make={() => textGrid(lines, w, h, 16, '#c81e5a')} w={w} h={h} duration={700} label={lines.join(' ')} /><figcaption>{x(copy.yours)}</figcaption></figure>;
}

export default function MintEmbroidery() {
  const { t, x } = useApp();
  return (
    <div className="em">
      <Band motif="rose" />
      <Hero />
      <Band motif="vine" />
      <main>
        <Key /><Band motif="rose" /><Fillings /><Band motif="cakes" />
        <section className="em-sec" id="decor">
          <h2>{x(copy.decor)}</h2>
          <ul className="em-decor">{decorStyles.map((d) => <li key={d.id}><Hoop><StitchedArt kind="decor" id={d.id} w={44} /></Hoop><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul>
        </section>
        <Band motif="vine" />
        <section className="em-sec em-order" id="order">
          <h2>{x(copy.order)}</h2>
          <div className="em-order-row"><OrderSteps art={artFor} /><OrderSummary><Sampler /></OrderSummary></div>
          <p className="em-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="em-end" id="contacts">
        <div className="em-sec">
          <h2>{t('contacts.title')}</h2>
          <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
          <p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote />
        </div>
        <Band motif="rose" /><div className="em-fringe" aria-hidden="true" />
      </footer>
    </div>
  );
}
