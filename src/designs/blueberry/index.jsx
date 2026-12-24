import '@fontsource/dela-gothic-one/cyrillic-400.css';
import '@fontsource/dela-gothic-one/latin-400.css';
import '@fontsource/dela-gothic-one/latin-ext-400.css';
import '@fontsource-variable/onest/wght.css';
import { useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { cakeFillings, categories, decorStyles, business, priceFrom, sizePrice, tagOrder, unitPrice } from '../../core/catalog.js';
import { useFillings, useScrollProgress } from '../../core/hooks.js';
import { instagramLink, telegramLink, whatsappLink } from '../../core/message.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { isStepDone, stepsFor } from '../../core/order.js';
import { Photo } from '../../core/Photo.jsx';
import { contacts } from '../../data/site-overrides.js';
import { Blueberry, Defs, Edge, Fork, HalfBerry, Mint } from './art.jsx';
import './style.css';

const copy = {
  brand: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  lead: {
    uk: 'Домашні торти в Дурресі. Сорок вісім начинок, і кожну видно наскрізь.',
    en: 'Homemade cakes in Durrës. Forty-eight fillings, and you can see right through every one.',
    sq: 'Torta shtëpie në Durrës. Dyzet e tetë mbushje, dhe secilën e shihni përbrenda.',
  },
  toCake: { uk: 'Розрізати торт', en: 'Cut the cake', sq: 'Prite tortën' },
  hint: {
    uk: 'Це один торт із 48 шарів. Натисніть на шар, щоб роздивитися начинку.',
    en: 'This is one cake with 48 layers. Tap a layer to look at the filling.',
    sq: 'Kjo është një tortë me 48 shtresa. Prekni një shtresë për të parë mbushjen.',
  },
  layers: {
    sponge: { uk: 'бісквіт', en: 'sponge', sq: 'pandispanjë' }, mousse: { uk: 'чорничний мус', en: 'blueberry mousse', sq: 'mus boronice' },
    jam: { uk: 'ягідний конфітюр', en: 'berry jam', sq: 'reçel frutash' }, base: { uk: 'шоколадна основа', en: 'chocolate base', sq: 'bazë çokollate' },
  },
};

function Hero() {
  const { t, x } = useApp();
  const berries = [[5, 84, 46, 0], [12, 52, 30, 70], [57, 66, 42, 200], [65, 124, 52, 20], [75, 88, 50, 120], [85, 148, 58, 300], [95, 78, 48, 40]];
  return (
    <section className="bb-hero">
      <Blueberry size="26vw" turn={24} className="bb-moon" />
      <h1 className="bb-brand" aria-label={t('brand')}><span aria-hidden="true">{x(copy.brand)[0]}</span><span aria-hidden="true">{x(copy.brand)[1]}</span></h1>
      <div className="bb-cream">
        <div className="bb-berries" aria-hidden="true">
          {berries.map(([left, size, sink, turn], i) => (
            <Blueberry key={left} size={size} turn={turn} style={{ left: `${left}%`, '--s': `${size}px`, '--sink': `${sink}px`, '--d': `${i * 90}ms` }} />
          ))}
          <HalfBerry size={104} style={{ left: '48%', '--s': '104px', '--sink': '52px', '--d': '520ms' }} />
          <Mint className="bb-mint" />
        </div>
        <Edge kind="wave" color="var(--ink)" seed={5} />
        <div className="bb-hero-row">
          <p className="bb-lead">{x(copy.lead)}</p>
          <div className="bb-cta">
            <a className="bb-btn" href="#order">{t('nav.order')}</a>
            <a className="bb-btn bb-btn--ghost" href="#fillings">{x(copy.toCake)}</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Menu() {
  const { t, x, money, num, startOrder } = useApp();
  return (
    <section className="bb-layer bb-sponge" id="menu">
      <Edge kind="wave" color="var(--cream)" seed={11} />
      <span className="bb-tag">{x(copy.layers.sponge)}</span>
      <h2>{t('menu.title')}</h2>
      <ul className="bb-menu">
        {categories.map((c) => {
          const from = priceFrom(c);
          return (
            <li key={c.id} className={`bb-item bb-item--${c.id}`}>
              <Art id={c.id} />
              <div>
                <h3>{x(c.title)}</h3>
                <p>{x(c.description)}</p>
                {c.id === 'cake' ? (
                  <ul className="bb-kinds">
                    {c.variants.map((v) => {
                      const p = unitPrice('cake', v.id, null);
                      return (
                        <li key={v.id}><button type="button" onClick={() => startOrder({ category: 'cake', variant: v.id })}>
                          <span>{x(v.title)}</span><span>{t('unit.fromKg', { n: num(v.minSize) })}</span><b>{p ? t('price.perKg', { p: money(p) }) : t('price.ask')}</b>
                        </button></li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="bb-price">{from ? c.sizes.map((s) => <span key={s.value}>{s.title && `${x(s.title)}: `}<b>{money(sizePrice(c.id, s.value))}</b></span>) : <b>{t('price.ask')}</b>}</p>
                )}
                <button type="button" className="bb-btn" onClick={() => startOrder({ category: c.id })}>{t('menu.choose')}<span className="vh">: {x(c.title)}</span></button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function GiantCake() {
  const { t, x, startOrder } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [open, setOpen] = useState('pistachio_rasp');
  const shown = new Set(list.map((f) => f.id));
  return (
    <section className="bb-layer bb-mousse" id="fillings">
      <Edge kind="crumb" color="var(--sponge)" seed={3} />
      <span className="bb-tag">{x(copy.layers.mousse)}</span>
      <div className="bb-cake-head">
        <h2>{t('fillings.title')}</h2>
        <p>{x(copy.hint)}</p>
        <div className="bb-filter">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
          <div className="bb-tags">
            {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
          </div>
          <p className="vh" role="status">{t('fillings.count', { n: list.length })}</p>
        </div>
      </div>
      <div className="bb-giant">
        <ul>
          {cakeFillings.map((f) => {
            const on = open === f.id;
            return (
              <li key={f.id} className={`bb-strip${on ? ' is-open' : ''}${shown.has(f.id) ? '' : ' is-gone'}`} inert={!shown.has(f.id)}>
                <button type="button" className="bb-strip-btn" data-filling={f.id} aria-expanded={on} aria-controls={`bb-${f.id}`} onClick={() => setOpen(on ? null : f.id)}>
                  <span className="bb-strip-name">{x(f.title)}</span>
                  <span className="bb-strip-photo"><Photo id={f.id} sizes="(max-width: 760px) 60vw, 900px" /></span>
                </button>
                <div className="bb-strip-more" id={`bb-${f.id}`} inert={!on}>
                  <div><div className="bb-strip-card">
                    <Photo id={f.id} alt={x(f.title)} sizes="(max-width: 760px) 90vw, 560px" />
                    <div>
                      <p>{x(f.description)}</p>
                      <button type="button" className="bb-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button>
                    </div>
                  </div></div>
                </div>
              </li>
            );
          })}
        </ul>
        {!list.length && <div className="bb-none"><p>{t('fillings.none')}</p><button type="button" className="bb-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
        <div className="bb-plate" aria-hidden="true" />
      </div>
    </section>
  );
}

function Decor() {
  const { t, x } = useApp();
  return (
    <section className="bb-layer bb-jam" id="decor">
      <Edge kind="wave" color="var(--mousse)" seed={21} />
      <span className="bb-tag">{x(copy.layers.jam)}</span>
      <h2>{t('decor.title')}</h2>
      <ul className="bb-decor">
        {decorStyles.map((d) => (
          <li key={d.id}><Art kind="decor" id={d.id} /><div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p className="bb-decor-price">{t(d.extra ? 'decor.extra' : 'decor.free')}</p></div></li>
        ))}
      </ul>
    </section>
  );
}

/** Торт у підсумку росте: один завершений крок — один шар. */
function GrowingCake() {
  const { order } = useApp();
  const steps = stepsFor(order);
  const done = order.category ? steps.filter((s) => (s === 'inscription' ? order.inscription : s === 'comment' ? order.comment : isStepDone(s, order))).length : 0;
  return <div className="bb-grow" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < done ? 'is-on' : ''} />)}</div>;
}

function Order() {
  const { t, x } = useApp();
  return (
    <section className="bb-layer bb-sponge bb-order" id="order">
      <Edge kind="wave" color="var(--jam)" seed={31} />
      <span className="bb-tag">{x(copy.layers.sponge)}</span>
      <h2>{t('order.title')}</h2>
      <div className="bb-order-row"><OrderSteps art={artFor} /><OrderSummary><GrowingCake /></OrderSummary></div>
      <p className="bb-weight">{x(business.weightNote)}</p>
    </section>
  );
}

function Base() {
  const { t, x } = useApp();
  return (
    <footer className="bb-layer bb-base" id="contacts">
      <Edge kind="crumb" color="var(--sponge)" seed={41} />
      <span className="bb-tag">{x(copy.layers.base)}</span>
      <h2>{t('contacts.title')}</h2>
      <p className="bb-about">{x(business.about)}</p>
      <ul className="bb-links">
        <li><a href={telegramLink()} target="_blank" rel="noreferrer"><span>Telegram</span>@{contacts.telegram}</a></li>
        <li><a href={whatsappLink()} target="_blank" rel="noreferrer"><span>WhatsApp</span>{contacts.whatsappLabel}</a></li>
        <li><a href={instagramLink()} target="_blank" rel="noreferrer"><span>Instagram</span>@{contacts.instagram}</a></li>
      </ul>
      <p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p>
      <VersionNote className="bb-version" />
    </footer>
  );
}

export default function Blueberries() {
  const fork = useRef(null);
  useScrollProgress((p) => fork.current?.style.setProperty('--p', p));
  return (
    <div className="bb">
      <Defs />
      <Hero /><main><Menu /><GiantCake /><Decor /><Order /></main><Base />
      <div className="bb-fork" ref={fork} aria-hidden="true"><Fork /></div>
    </div>
  );
}
