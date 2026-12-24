import '@fontsource/rubik-mono-one/cyrillic-400.css';
import '@fontsource/rubik-mono-one/latin-400.css';
import '@fontsource/rubik-mono-one/latin-ext-400.css';
import '@fontsource/balsamiq-sans/cyrillic-400.css';
import '@fontsource/balsamiq-sans/latin-400.css';
import '@fontsource/balsamiq-sans/latin-ext-400.css';
import '@fontsource/balsamiq-sans/cyrillic-700.css';
import '@fontsource/balsamiq-sans/latin-700.css';
import '@fontsource/balsamiq-sans/latin-ext-700.css';
import { useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useFillings } from '../../core/hooks.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Boom, Bubble, Face } from './bits.jsx';
import './style.css';

const copy = {
  lines: { uk: ['Ксю', 'тортик'], en: ['Ksiu', 'tortik'], sq: ['Ksiu', 'tortik'] },
  crunch: { uk: 'Хрум!', en: 'Crunch!', sq: 'Krrak!' }, yum: { uk: 'Ням!', en: 'Yum!', sq: 'Njam!' }, wow: { uk: 'Ого!', en: 'Wow!', sq: 'Uau!' }, bam: { uk: 'Бабах!', en: 'Bam!', sq: 'Bam!' },
  hello: { uk: 'Не дивись так. Замовляй!', en: 'Don’t just stare. Order!', sq: 'Mos më shiko kështu. Porosit!' },
  once: { uk: 'Тим часом у Дурресі…', en: 'Meanwhile, in Durrës…', sq: 'Ndërkohë, në Durrës…' },
  lead: { uk: 'Домашня кухня, гаряча духовка й торт, який устигне до вашого свята.', en: 'A home kitchen, a hot oven and a cake that will make it to your party.', sq: 'Një kuzhinë shtëpie, një furrë e nxehtë dhe një tortë që arrin në festën tuaj.' },
  menu: { uk: 'Дійові особи', en: 'The cast', sq: 'Personazhet' },
  fill: { uk: '48 серій', en: '48 episodes', sq: '48 episode' },
  fillLead: { uk: 'У кожній своя начинка. Натисніть на кадр, і він оживе.', en: 'Each has its own filling. Tap a panel to bring it to life.', sq: 'Secili ka mbushjen e vet. Prekni një kuadër dhe ai merr jetë.' },
  decor: { uk: 'Спецефекти', en: 'Special effects', sq: 'Efekte speciale' },
  order: { uk: 'Далі буде… торт!', en: 'To be continued… with cake!', sq: 'Vazhdon… me tortë!' },
  end: { uk: 'Агов! Хочу торт!', en: 'Hey! I want cake!', sq: 'Hej! Dua tortë!' },
};
const lines = {
  cake: { uk: 'Ріжте мене більшими шматками!', en: 'Cut me into bigger slices!', sq: 'Më prisni në feta më të mëdha!' },
  bento: { uk: 'Маленький, зате весь ваш.', en: 'I’m small, but all yours.', sq: 'I vogël, por i gjithi yti.' },
  cupcakes: { uk: 'Нас завжди мало!', en: 'There’s never enough of us!', sq: 'S’jemi kurrë mjaftueshëm!' },
  mousse: { uk: 'Я тану від компліментів.', en: 'Compliments make me melt.', sq: 'Shkrihem nga komplimentet.' },
  set: { uk: 'Разом веселіше!', en: 'It’s more fun together!', sq: 'Së bashku është më bukur!' },
};
const faces = { cake: [38, 48, 26], bento: [36, 62, 30], cupcakes: [38, 60, 25], mousse: [36, 34, 28], set: [16, 52, 22] };

function Hero() {
  const { lang, t, x } = useApp();
  return (
    <section className="pp-hero">
      <div className="pp-panel pp-splash"><div>
        <div className="pp-rays" aria-hidden="true" />
        <h1 aria-label={t('brand')}>{copy.lines[lang].map((s) => <span key={s} aria-hidden="true">{s}</span>)}</h1>
        <div className="pp-star"><Art id="cake" /><Face place={[40, 50, 25]} mouth="open" /></div>
        <Boom className="pp-boom--hero" fill="#e4002b">{x(copy.crunch)}</Boom>
      </div></div>
      <div className="pp-panel pp-say"><div><p className="pp-caption">{x(copy.once)}</p><p>{x(copy.lead)}</p></div></div>
      <div className="pp-panel pp-cta"><div>
        <Bubble tail="left"><p>{x(copy.hello)}</p></Bubble>
        <div className="pp-cta-row"><a className="pp-btn" href="#order">{t('nav.order')}</a><a className="pp-btn pp-btn--white" href="#fillings">{t('nav.fillings')}</a></div>
      </div></div>
    </section>
  );
}

function Cast() {
  const app = useApp();
  return (
    <section className="pp-sec" id="menu">
      <h2>{app.x(copy.menu)}</h2>
      <ul className="pp-cast">
        {menuData(app).map((c) => (
          <li key={c.id} className={`pp-panel pp-cast--${c.id}`}><div>
            <Bubble tail={c.id === 'cake' ? 'left' : 'center'}><p>{app.x(lines[c.id])}</p></Bubble>
            <div className="pp-actor"><Art id={c.id} /><Face place={faces[c.id]} mouth={c.id === 'cupcakes' || c.id === 'set' ? 'open' : 'smile'} /></div>
            <div className="pp-role">
              <h3>{c.title}</h3><p>{c.description}</p>
              {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p><b>{c.price}</b></p>}
              <button type="button" className="pp-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
            </div>
          </div></li>
        ))}
      </ul>
    </section>
  );
}

function Episodes() {
  const { t, x, startOrder } = useApp();
  const { list, tag, setTag, query, setQuery, reset } = useFillings();
  const [open, setOpen] = useState('drunken_cherry');
  return (
    <section className="pp-sec pp-fill" id="fillings">
      <h2>{x(copy.fill)}</h2><p className="pp-lead">{x(copy.fillLead)}</p>
      <div className="pp-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      <ul className="pp-strip">
        {list.map((f, i) => {
          const on = open === f.id;
          return (
            <li key={f.id} className={`pp-ink-${i % 4}${on ? ' is-open' : ''}`}>
              <button type="button" data-filling={f.id} aria-expanded={on} onClick={() => setOpen(on ? null : f.id)}>
                <span className="pp-print"><span className="pp-dots"><Photo id={f.id} sizes="320px" /></span></span>
                <Photo id={f.id} className="pp-real" sizes={on ? '(max-width: 760px) 96vw, 760px' : '320px'} />
                <span className="pp-caption">{x(f.title)}</span>
              </button>
              {on && <div className="pp-story"><Bubble tail="side"><p>{x(f.description)}</p></Bubble><button type="button" className="pp-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button><Boom fill="#ffe600" className="pp-boom--dark">{x(copy.yum)}</Boom></div>}
            </li>
          );
        })}
      </ul>
      {!list.length && <div className="pp-none"><p>{t('fillings.none')}</p><button type="button" className="pp-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
    </section>
  );
}

export default function PopArt() {
  const { t, x } = useApp();
  return (
    <div className="pp">
      <Hero />
      <main>
        <Cast />
        <Episodes />
        <section className="pp-sec pp-fx" id="decor">
          <h2>{x(copy.decor)}</h2><Boom className="pp-boom--fx" fill="#ffe600">{x(copy.wow)}</Boom>
          <ul>{decorStyles.map((d) => <li key={d.id}><Art kind="decor" id={d.id} /><div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></div></li>)}</ul>
        </section>
        <section className="pp-sec pp-next" id="order">
          <h2>{x(copy.order)}</h2>
          <div className="pp-next-row"><OrderSteps art={artFor} /><OrderSummary /></div>
          <p className="pp-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="pp-end" id="contacts">
        <div className="pp-rays" aria-hidden="true" />
        <h2><Bubble tail="center">{x(copy.end)}</Bubble></h2>
        <ul>{contactLinks().map((c) => <li key={c.name}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <div className="pp-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote /></div>
      </footer>
    </div>
  );
}
