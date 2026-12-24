import '@fontsource/forum/index.css';
import '@fontsource/spectral/400.css';
import '@fontsource/spectral/600.css';
import '@fontsource/spectral/400-italic.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { HeroMosaic, Tile } from './Mosaic.jsx';
import './style.css';

const copy = {
  name: { uk: ['КСЮ', 'ТОРТИК'], en: ['KSIU', 'TORTIK'], sq: ['KSIU', 'TORTIK'] },
  lead: { uk: 'У IV столітті до нашої ери в цьому місті виклали з гальки «Красуню Дурреса». Ми продовжуємо традицію, тільки викладаємо коржі.', en: 'In the 4th century BC someone in this city laid “The Beauty of Durrës” out of pebbles. We carry on the tradition, only we lay sponge layers.', sq: 'Në shekullin IV para Krishtit, në këtë qytet u shtrua me guralecë “Bukuroshja e Durrësit”. Ne e vazhdojmë traditën, por me shtresa torte.' },
  menu: { uk: 'П’ять ніш', en: 'Five niches', sq: 'Pesë kamare' }, fill: { uk: '48 мозаїк', en: '48 mosaics', sq: '48 mozaikë' },
  fillLead: { uk: 'Здалеку це камінці. Наведіть або натисніть, і під ними виявиться торт.', en: 'From afar these are pebbles. Hover or tap to find the cake underneath.', sq: 'Nga larg janë guralecë. Prekini dhe poshtë tyre do të gjeni tortën.' },
  decor: { uk: 'Медальйони', en: 'Medallions', sq: 'Medalione' }, order: { uk: 'Викарбуйте замовлення', en: 'Carve your order', sq: 'Gdhendni porosinë' },
  orderLead: { uk: 'Дев’ять рядків на мармурі, і торт увійде в історію вашого свята.', en: 'Nine lines in marble, and the cake goes down in the history of your party.', sq: 'Nëntë rreshta në mermer dhe torta hyn në historinë e festës suaj.' },
  end: { uk: 'Пишіть, поки не скам’яніло', en: 'Write before it turns to stone', sq: 'Shkruani para se të ngurtësohet' },
};

function Niches() {
  const app = useApp();
  return (
    <section className="mz-sec mz-wall" id="menu"><h2>{app.x(copy.menu)}</h2>
      <ul>{menuData(app).map((c) => (
        <li key={c.id}><Tile className="mz-arch" cell={7}><Art id={c.id} /></Tile><h3>{c.title}</h3><p>{c.description}</p>
          {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p className="mz-price">{c.price}</p>}
          <button type="button" className="mz-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ul>
    </section>
  );
}

function Floor() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const c = cakeFillings.find((k) => k.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  return (
    <section className="mz-sec mz-floor" id="fillings" ref={box}><div className="mz-head"><h2>{x(copy.fill)}</h2><p>{x(copy.fillLead)}</p></div>
      <Filter f={f} className="mz-filter" /><NothingFound f={f} className="mz-none" button="mz-btn" />
      <ul className="mz-grid">{f.list.map((k) => <li key={k.id}><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={id === k.id ? 'is-open' : ''} onClick={() => setId(id === k.id ? null : k.id)}><span className="mz-pic"><Tile id={k.id} cell={6.6} /><Photo id={k.id} sizes="220px" /></span><span className="mz-cap">{x(k.title)}</span></button></li>)}</ul>
      {c && <div className="mz-slab" key={c.id}><Photo id={c.id} sizes="380px" /><div><h3>{x(c.title)}</h3><p>{x(c.description)}</p><button type="button" className="mz-btn" data-order={c.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: c.id })}>{t('fillings.order')}</button></div>
        <button type="button" className="mz-close" aria-label={t('fillings.close')} onClick={close}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4 16 16M16 4 4 16" stroke="currentColor" strokeWidth="2" /></svg></button></div>}
    </section>
  );
}

export default function Mosaic() {
  const { t, x } = useApp();
  return (
    <div className="mz">
      <section className="mz-hero"><div className="mz-canvas"><h1><span className="vh">{t('brand')}</span></h1><HeroMosaic words={x(copy.name)} /></div>
        <div className="mz-plaque"><p>{x(copy.lead)}</p><p className="mz-row"><a className="mz-btn" href="#order">{t('nav.order')}</a><a className="mz-btn mz-btn--ghost" href="#fillings">{t('nav.fillings')}</a></p></div></section>
      <main>
        <Niches />
        <Floor />
        <section className="mz-sec mz-marble" id="decor"><h2>{x(copy.decor)}</h2><ul>{decorStyles.map((d, i) => <li key={d.id}><Tile className="mz-round" cell={6} ground={['#2b6f73', '#7d2433', '#c98a2b', '#5f6d33', '#20272d', '#a8432a'][i]}><Art kind="decor" id={d.id} /></Tile><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></section>
        <section className="mz-sec mz-forum" id="order"><div className="mz-head"><h2>{x(copy.order)}</h2><p>{x(copy.orderLead)}</p></div><div className="mz-stele"><OrderSteps art={artFor} /><OrderSummary /></div><p className="mz-weight">{x(business.weightNote)}</p></section>
      </main>
      <footer className="mz-sec mz-end" id="contacts"><h2>{x(copy.end)}</h2><ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul>
        <div className="mz-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><p>{t('footer.version', { v: __VERSION__ })}</p></div></footer>
    </div>
  );
}
