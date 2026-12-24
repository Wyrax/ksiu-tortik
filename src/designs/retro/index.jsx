import '@fontsource/press-start-2p/index.css';
import '@fontsource/arimo/400.css';
import '@fontsource/arimo/700.css';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, cakeFillings, decorStyles } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Filter, NothingFound } from '../../core/ui.jsx';
import { Paint } from './Paint.jsx';
import { Cherry, Sapper } from './Sapper.jsx';
import { Win } from './Window.jsx';
import './style.css';

const copy = {
  start: { uk: 'Пуск', en: 'Start', sq: 'Fillo' }, welcome: { uk: 'Вітаємо у Ксютортик 95', en: 'Welcome to Ksiutortik 95', sq: 'Mirë se vini në Ksiutortik 95' },
  lead: { uk: 'Кондитерська з Дурреса. Встановлюється за 9 кроків, зникає зі столу за один вечір.', en: 'A home bakery in Durrës. Installs in 9 steps, gone from the table in one evening.', sq: 'Ëmbëltore shtëpie në Durrës. Instalohet me 9 hapa, zhduket nga tavolina brenda një mbrëmjeje.' },
  tip: { uk: 'Порада дня', en: 'Tip of the day', sq: 'Këshilla e ditës' }, tipNext: { uk: 'Наступна порада', en: 'Next tip', sq: 'Këshilla tjetër' }, tipTry: { uk: 'Спробуйте «{f}».', en: 'Try “{f}”.', sq: 'Provoni “{f}”.' },
  errTitle: { uk: 'Стіл.exe', en: 'Table.exe', sq: 'Tavolina.exe' }, err: { uk: 'На вашому столі не знайдено торта. Виправити?', en: 'No cake was found on your table. Fix this?', sq: 'Nuk u gjet asnjë tortë në tavolinën tuaj. Ta rregulloj?' },
  fix: { uk: 'Виправити', en: 'Fix it', sq: 'Rregulloje' }, later: { uk: 'Пізніше', en: 'Later', sq: 'Më vonë' },
  paint: { uk: 'торт.bmp', en: 'cake.bmp', sq: 'torta.bmp' }, sapper: { uk: 'Вишневий сапер', en: 'Cherry sweeper', sq: 'Fusha me vishnje' },
  menu: { uk: 'Мої торти', en: 'My Cakes', sq: 'Tortat e mia' }, objects: { uk: 'Об’єктів: {n}', en: '{n} object(s)', sq: '{n} objekte' },
  fill: { uk: 'C:\\Начинки', en: 'C:\\Fillings', sq: 'C:\\Mbushjet' }, props: { uk: 'Властивості: {f}', en: '{f} Properties', sq: 'Vetitë: {f}' },
  type: { uk: 'Тип', en: 'Type', sq: 'Lloji' }, typeV: { uk: 'Начинка бісквітного торта', en: 'Sponge cake filling', sq: 'Mbushje për tortë pandispanje' }, taste: { uk: 'Смаки', en: 'Flavours', sq: 'Shijet' }, about: { uk: 'Вміст', en: 'Contents', sq: 'Përmbajtja' },
  decor: { uk: 'Панель декору', en: 'Decor Panel', sq: 'Paneli i dekorit' }, order: { uk: 'Майстер встановлення торта', en: 'Cake Setup Wizard', sq: 'Magjistari i instalimit të tortës' },
  note: { uk: 'замовлення.txt', en: 'order.txt', sq: 'porosia.txt' }, net: { uk: 'З’єднання з Дурресом', en: 'Connecting to Durrës', sq: 'Lidhja me Durrësin' }, netLead: { uk: 'Модем уже пищить. Оберіть, куди подзвонити.', en: 'The modem is already beeping. Choose where to dial.', sq: 'Modemi po bie. Zgjidhni ku të telefononi.' },
  bye: { uk: 'Тепер комп’ютер можна вимкнути й іти по торт', en: 'It’s now safe to turn off your computer and go get cake', sq: 'Tani mund ta fikni kompjuterin dhe të shkoni për tortë' },
};
const fillIn = (s, v) => s.replace(/\{\w\}/, v);
const nav = [['menu', 'cake'], ['fillings', 'medovik'], ['decor', 'cupcakes'], ['order', 'bento'], ['contacts', 'heart']];

const Filters = () => <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>{[[3, 1], [5, 2]].map(([s, r]) => <filter key={s} id={`os-px${s}`} x="0" y="0" width="100%" height="100%"><feFlood x={r} y={r} width="1" height="1" /><feComposite width={s} height={s} /><feTile result="t" /><feComposite in="SourceGraphic" in2="t" operator="in" /><feMorphology operator="dilate" radius={r} /></filter>)}</svg>;

function Desktop() {
  const { t, x } = useApp(); const [tip, setTip] = useState(34); const [err, setErr] = useState(true); const f = cakeFillings[tip];
  return (
    <section className="os-desk">
      <ul className="os-icons">{nav.map(([id, art]) => <li key={id}><a href={`#${id}`}><Art id={art} /><span>{t(`nav.${id}`)}</span></a></li>)}</ul>
      <Win drag className="os-w-welcome" title={x(copy.welcome)} heading="p" icon={<Cherry />}>
        <h1>{t('brand')}<sup aria-hidden="true">95</sup></h1>
        <p className="os-lead">{x(copy.lead)}</p>
        <div className="os-tip"><p><b>{x(copy.tip)}</b></p><p>{fillIn(x(copy.tipTry), x(f.title))} {x(f.description)}</p></div>
        <p className="os-row"><a className="os-btn is-main" href="#order">{t('nav.order')}</a><a className="os-btn" href="#fillings">{t('nav.fillings')}</a><button type="button" className="os-btn" onClick={() => setTip((k) => (k + 11) % 48)}>{x(copy.tipNext)}</button></p>
      </Win>
      <Win drag className="os-w-paint" title={x(copy.paint)}><Paint /></Win>
      <Win drag className="os-w-sapper" title={x(copy.sapper)} icon={<Cherry />}><Sapper /></Win>
      {err && <Win drag className="os-w-err" title={x(copy.errTitle)} onClose={() => setErr(false)} closeLabel={t('fillings.close')}>
        <div className="os-err"><svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#e00000" /><path d="m9 9 14 14M23 9 9 23" stroke="#fff" strokeWidth="4" /></svg><p>{x(copy.err)}</p></div>
        <p className="os-row"><a className="os-btn is-main" href="#order">{x(copy.fix)}</a><button type="button" className="os-btn" onClick={() => setErr(false)}>{x(copy.later)}</button></p>
      </Win>}
    </section>
  );
}

function Taskbar() {
  const { t, x } = useApp(); const [open, setOpen] = useState(false); const [now, setNow] = useState(() => new Date()); const box = useRef(null);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 15000); return () => clearInterval(id); }, []);
  useEffect(() => { if (!open) return; const off = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current?.contains(e.target))) setOpen(false); }; addEventListener('keydown', off); addEventListener('pointerdown', off); return () => { removeEventListener('keydown', off); removeEventListener('pointerdown', off); }; }, [open]);
  return (
    <nav className="os-bar" ref={box} aria-label={x(copy.start)}>
      {open && <div className="os-start"><p aria-hidden="true">{t('brand')}<b>95</b></p><ul>{nav.map(([id, art]) => <li key={id}><a href={`#${id}`} onClick={() => setOpen(false)}><Art id={art} />{t(`nav.${id}`)}</a></li>)}</ul></div>}
      <button type="button" className={`os-btn os-go${open ? ' is-down' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}><Cherry />{x(copy.start)}</button>
      <ul>{nav.slice(0, 4).map(([id]) => <li key={id}><a className="os-btn" href={`#${id}`}>{t(`nav.${id}`)}</a></li>)}</ul>
      <time>{now.toTimeString().slice(0, 5)}</time>
    </nav>
  );
}

function MyCakes() {
  const app = useApp(); const list = menuData(app);
  return (
    <div className="os-sec" id="menu"><Win title={app.x(copy.menu)} heading="h2" icon={<Cherry />} status={<span>{fillIn(app.x(copy.objects), list.length)}</span>}>
      <ul className="os-files">{list.map((c) => (
        <li key={c.id}><Art id={c.id} /><h3>{c.title}</h3><p>{c.description}</p>
          {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
          <button type="button" className="os-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button></li>))}</ul>
    </Win></div>
  );
}

function Explorer() {
  const { t, x, startOrder } = useApp(); const f = useFillings(); const [id, setId] = useState(null); const box = useRef(null); const c = cakeFillings.find((k) => k.id === id);
  const close = () => { const b = box.current?.querySelector(`[data-filling="${id}"]`); setId(null); b?.focus({ preventScroll: true }); };
  useEffect(() => { if (!id) return; const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); return () => removeEventListener('keydown', key); }, [id]);
  return (
    <div className="os-sec" id="fillings" ref={box}>
      <Win title={x(copy.fill)} heading="h2" icon={<Folder />} status={<><span>{fillIn(x(copy.objects), f.list.length)}</span><span aria-hidden="true">{c ? `${c.id}.tort` : '48 × 480'}</span></>}>
        <div className="os-explorer"><Filter f={f} className="os-tree" />
          <div className="os-pane"><NothingFound f={f} className="os-none" button="os-btn" />
            <ul>{f.list.map((k) => <li key={k.id}><button type="button" data-filling={k.id} aria-expanded={id === k.id} className={id === k.id ? 'is-on' : ''} onClick={() => setId(id === k.id ? null : k.id)}><Photo id={k.id} sizes="150px" /><span>{x(k.title)}</span></button></li>)}</ul></div></div>
      </Win>
      {c && <Win key={c.id} className="os-props" heading="h3" title={fillIn(x(copy.props), x(c.title))} onClose={close} closeLabel={t('fillings.close')}>
        <Photo id={c.id} sizes="320px" />
        <dl><div><dt>{x(copy.about)}</dt><dd>{x(c.description)}</dd></div><div><dt>{x(copy.type)}</dt><dd>{x(copy.typeV)}</dd></div><div><dt>{x(copy.taste)}</dt><dd>{c.tags.map((g) => t(`tag.${g}`)).join(', ')}</dd></div></dl>
        <p className="os-row"><button type="button" className="os-btn is-main" data-order={c.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: c.id })}>{t('fillings.order')}</button><button type="button" className="os-btn" onClick={close}>{t('fillings.close')}</button></p>
      </Win>}
    </div>
  );
}
const Folder = () => <svg viewBox="0 0 13 11" shapeRendering="crispEdges" aria-hidden="true"><path d="M1 1h4v1h7v8H1Z" fill="#ffd84a" /><path d="M0 1h1V0h4v1h1v1h6v1h1v7h-1v1H1v-1H0Zm1 0v9h11V2H5V1Z" fill="#000" /></svg>;

export default function Retro() {
  const { t, x } = useApp();
  return (
    <div className="os">
      <Filters />
      <Desktop />
      <main>
        <MyCakes />
        <Explorer />
        <div className="os-sec" id="decor"><Win title={x(copy.decor)} heading="h2"><ul className="os-panel">{decorStyles.map((d) => <li key={d.id}><Art kind="decor" id={d.id} /><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></li>)}</ul></Win></div>
        <div className="os-sec os-setup" id="order">
          <Win title={x(copy.order)} heading="h2" icon={<Cherry />} className="os-wizard"><div className="os-side" aria-hidden="true"><b>{t('brand')}</b><Art id="cake" /></div><OrderSteps art={artFor} /></Win>
          <Win title={x(copy.note)} className="os-note" status={<span>{x(business.weightNote)}</span>}><OrderSummary /></Win>
        </div>
      </main>
      <footer className="os-sec" id="contacts">
        <Win title={x(copy.net)} heading="h2" className="os-net"><p>{x(copy.netLead)}</p><ul>{contactLinks().map((c) => <li key={c.name}><a className="os-btn" href={c.href} target="_blank" rel="noreferrer"><b>{c.name}</b><span>{c.label}</span></a></li>)}</ul><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p></Win>
        <div className="os-bye"><p>{x(copy.bye)}</p><small>{t('footer.version', { v: __VERSION__ })}</small></div>
      </footer>
      <Taskbar />
    </div>
  );
}
