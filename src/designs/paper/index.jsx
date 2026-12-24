import '@fontsource-variable/shantell-sans/full.css';
import '@fontsource-variable/commissioner/index.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { VersionNote } from '../../core/ui.jsx';
import { Art, artFor } from '../../core/Art.jsx';
import { business, decorStyles, tagOrder } from '../../core/catalog.js';
import { useCalm, useFillings, useNarrow } from '../../core/hooks.js';
import { isStepDone, stepsFor } from '../../core/order.js';
import { OrderSteps, OrderSummary } from '../../core/OrderBuilder.jsx';
import { contactLinks, contacts, menuData } from '../../core/parts.js';
import { Photo } from '../../core/Photo.jsx';
import { Algae, CutText, PaperCake, Scissors, hole, snip } from './cut.jsx';
import './style.css';

const copy = {
  lead: { uk: 'Папір, ножиці, торт. Перші два лишимо собі, третій спечемо вам у Дурресі.', en: 'Paper, scissors, cake. We keep the first two and bake you the third in Durrës.', sq: 'Letër, gërshërë, tortë. Dy të parat i mbajmë ne, të tretën ju pjekim në Durrës.' },
  menu: { uk: 'Що вирізати вам?', en: 'What shall we cut?', sq: 'Çfarë të presim për ju?' },
  fill: { uk: '48 клаптиків смаку', en: '48 scraps of flavour', sq: '48 copa shije' },
  fillLead: { uk: 'Переверніть клаптик: на звороті написано, що всередині торта.', en: 'Flip a scrap: the back tells you what is inside the cake.', sq: 'Kthejeni copën: prapa shkruhet çfarë ka brenda tortës.' },
  flip: { uk: 'Перевернути назад', en: 'Flip back', sq: 'Ktheje prapë' },
  decor: { uk: 'Чим прикрасити', en: 'Decorate it with', sq: 'Me se ta zbukurojmë' },
  order: { uk: 'Ріжемо по лінії', en: 'Cut along the line', sq: 'Prisni sipas vijës' },
  orderLead: { uk: 'Один крок, один надріз. Ножиці дійдуть до краю, і замовлення готове.', en: 'One step, one snip. When the scissors reach the edge, your order is ready.', sq: 'Një hap, një prerje. Kur gërshërët arrijnë në fund, porosia është gati.' },
  end: { uk: 'Напишіть нам', en: 'Write to us', sq: 'Na shkruani' },
};

// Шари від найглибшого до верхнього: колір, радіуси отвору, хвиля.
const RINGS = [['#ff9ec4', 0.62, 0.05], ['#ffb000', 0.74, 0.055], ['#ff5a3c', 0.87, 0.06], ['#08784a', 1.08, 0.05], ['#1f3fd6', 1.28, 0.055], ['#14123a', 1.52, 0.05]];

function Tunnel() {
  const { t } = useApp(); const phone = useNarrow(520); const tablet = useNarrow(900); const calm = useCalm(); const ref = useRef(null);
  const g = phone ? { w: 390, h: 760, cx: 195, cy: 330, rx: 205, ry: 268, ar: 150, ay: 186, font: 62, span: 116, cake: 0.52, cakeY: 350 } : tablet ? { w: 800, h: 860, cx: 400, cy: 440, rx: 340, ry: 372, ar: 274, ay: 286, font: 116, span: 122, cake: 0.74, cakeY: 440 } : { w: 1440, h: 860, cx: 720, cy: 470, rx: 590, ry: 392, ar: 470, ay: 322, font: 166, span: 122, cake: 0.8, cakeY: 462 };
  const box = `0 0 ${g.w} ${g.h}`; const name = [...t('brand')];
  const rings = useMemo(() => RINGS.map(([color, k, wave], i) => [color, `M-400-400H${g.w + 400}V${g.h + 400}H-400Z${hole(i * 7 + 5, g.cx, g.cy, g.rx * k, g.ry * k, wave, 12 + i * 2)}`]), [phone, tablet]);
  useEffect(() => {
    if (calm) return;
    const el = ref.current; let raf = 0; const p = { x: 0, y: 0, s: 0 };
    const draw = () => { raf = 0; el.style.setProperty('--px', p.x.toFixed(3)); el.style.setProperty('--py', p.y.toFixed(3)); el.style.setProperty('--s', p.s.toFixed(3)); };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    const move = (e) => { p.x = e.clientX / innerWidth - 0.5; p.y = e.clientY / innerHeight - 0.5; ask(); };
    const scroll = () => { if (scrollY > el.offsetHeight * 1.2) return; p.s = Math.min(1, scrollY / el.offsetHeight); ask(); };
    addEventListener('scroll', scroll, { passive: true }); el.addEventListener('pointermove', move); scroll();
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', scroll); el.removeEventListener('pointermove', move); };
  }, [calm]);
  const layer = (depth, children, key, cls = '') => <svg key={key} className={`pc-layer ${cls}`} style={{ '--d': depth, transformOrigin: `50% ${(g.cy / g.h) * 100}%` }} viewBox={box} preserveAspectRatio="xMidYMid slice" aria-hidden="true">{children}</svg>;
  return (
    <section className="pc-hero" ref={ref}>
      {layer(0.4, <g transform={`translate(${g.cx} ${g.cakeY}) scale(${g.cake})`}><PaperCake /></g>, 'cake', 'pc-layer--cake')}
      {rings.map(([color, d], i) => layer(0.7 + i * 0.32, <path d={d} fill={color} fillRule="evenodd" />, color))}
      <h1 aria-label={t('brand')}>{layer(1.5, name.map((ch, i) => { const a = ((i / (name.length - 1) - 0.5) * g.span * Math.PI) / 180; return <text key={i} className="pc-letter" style={{ '--i': i, fontVariationSettings: `'BNCE' ${i % 2 ? 24 : -24}, 'INFM' ${(i * 37) % 60}` }} transform={`translate(${(g.cx + Math.sin(a) * g.ar).toFixed(1)} ${(g.cy - Math.cos(a) * g.ay).toFixed(1)}) rotate(${((a * 180) / Math.PI * 0.72 + (i % 2 ? 4 : -4)).toFixed(1)})`} fontSize={g.font} textAnchor="middle" dominantBaseline="central">{ch}</text>; }), 'name', 'pc-layer--name')}</h1>
      <Algae seed={4} color="#ff5a3c" className="pc-hero-a" /><Algae seed={9} color="#ff9ec4" className="pc-hero-b" fingers={6} /><Algae seed={13} color="#ffb000" className="pc-hero-c" fingers={4} />
      <div className="pc-note"><div><p>{useApp().x(copy.lead)}</p><p className="pc-row"><a className="pc-btn" href="#order">{t('nav.order')}</a><a className="pc-btn pc-btn--line" href="#fillings">{t('nav.fillings')}</a></p></div></div>
    </section>
  );
}

function Sheets() {
  const app = useApp();
  return (
    <section className="pc-menu" id="menu">
      <div className="pc-menu-head"><CutText seed={8} colors={['#ffb000', '#ffffff', '#ff9ec4', '#ff7a60']}>{app.x(copy.menu)}</CutText></div>
      {menuData(app).map((c, i) => (
        <article key={c.id} className={`pc-sheet pc-sheet--${c.id}`} style={{ '--i': i }}>
          <Algae seed={i * 5 + 2} fingers={4 + (i % 3)} className="pc-sheet-a" /><Algae seed={i * 3 + 21} fingers={5} className="pc-sheet-b" />
          <div className="pc-sheet-art"><span style={{ clipPath: snip(i * 11 + 4, 13) }} /><Art id={c.id} /></div>
          <div className="pc-sheet-text">
            <h3>{c.title}</h3><p>{c.description}</p>
            {c.rows.length ? <ul>{c.rows.map((r) => <li key={r.id}><button type="button" onClick={() => app.startOrder(r.patch)}><span>{r.label}{r.note && `, ${r.note}`}</span><b>{r.price}</b></button></li>)}</ul> : <p className="pc-price">{c.price}</p>}
            <button type="button" className="pc-btn" onClick={() => app.startOrder(c.patch)}>{app.t('menu.choose')}<span className="vh">: {c.title}</span></button>
          </div>
        </article>
      ))}
    </section>
  );
}

const BACKS = ['#ffb000', '#ff9ec4', '#ffffff', '#ffd3e3', '#ffd257'];
function Scrap({ f, i, open, setOpen }) {
  const { t, x, startOrder } = useApp(); const ref = useRef(null); const on = open === f.id;
  const [shift, setShift] = useState(0); const cut = useMemo(() => snip(i * 17 + 3), [i]);
  const flip = () => { const r = ref.current.getBoundingClientRect(); const vw = document.documentElement.clientWidth; const w = Math.min(370, vw - 28); setShift(Math.min(vw - 14 - w, Math.max(14, r.left + r.width / 2 - w / 2)) - r.left); setOpen(on ? null : f.id); };
  return (
    <li ref={ref} className={on ? 'is-open' : ''} style={{ '--r': `${((i * 37) % 11) - 5}deg`, '--cut': cut, '--back': BACKS[i % BACKS.length], '--shift': `${shift}px` }}>
      <button type="button" data-filling={f.id} aria-expanded={on} onClick={flip}><span className="pc-scrap"><Photo id={f.id} sizes="300px" /></span><span className="pc-tag">{x(f.title)}</span></button>
      {on && <div className="pc-back"><div><h3>{x(f.title)}</h3><p>{x(f.description)}</p><p className="pc-row"><button type="button" className="pc-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t('fillings.order')}</button><button type="button" className="pc-flip" onClick={() => { setOpen(null); ref.current.querySelector('button').focus(); }}>{x(copy.flip)}</button></p></div></div>}
    </li>
  );
}

function Collage() {
  const { t, x } = useApp(); const { list, tag, setTag, query, setQuery, reset } = useFillings(); const [open, setOpen] = useState(null);
  useEffect(() => { if (!open) return; const close = () => setOpen(null); const key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); addEventListener('resize', close); return () => { removeEventListener('keydown', key); removeEventListener('resize', close); }; }, [open]);
  return (
    <section className="pc-sec pc-fill" id="fillings">
      <Algae seed={31} color="#ff5a3c" className="pc-fill-a" fingers={6} /><Algae seed={36} color="#08784a" className="pc-fill-b" fingers={6} /><Algae seed={42} color="#ffb000" className="pc-fill-c" />
      <CutText seed={14} colors={['#ffffff', '#ffb000', '#ff9ec4']}>{x(copy.fill)}</CutText><p className="pc-lead">{x(copy.fillLead)}</p>
      <div className="pc-filter">
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g, i) => <button key={g ?? 'all'} type="button" aria-pressed={tag === g} style={{ '--cut': snip(i + 60, 9) }} onClick={() => { setTag(g); setOpen(null); }}><span>{g ? t(`tag.${g}`) : t('fillings.all')}</span></button>)}
      </div>
      <ul className="pc-collage">{list.map((f, i) => <Scrap key={f.id} f={f} i={i} open={open} setOpen={setOpen} />)}</ul>
      {!list.length && <div className="pc-none"><p>{t('fillings.none')}</p><button type="button" className="pc-btn" onClick={reset}>{t('fillings.reset')}</button></div>}
    </section>
  );
}

function CutLine() {
  const { order } = useApp(); const steps = stepsFor(order); const done = order.category ? steps.filter((s) => isStepDone(s, order)).length / steps.length : 0;
  return <div className="pc-line" style={{ '--done': done }} aria-hidden="true"><i /><Scissors key={done} /></div>;
}

export default function Paper() {
  const { t, x } = useApp();
  return (
    <div className="pc">
      <Tunnel />
      <main>
        <Sheets />
        <Collage />
        <section className="pc-sec pc-decor" id="decor">
          <CutText seed={27} colors={['#1f3fd6', '#d8351a', '#08784a', '#14123a']}>{x(copy.decor)}</CutText>
          <ul>{decorStyles.map((d, i) => <li key={d.id} style={{ '--cut': snip(i * 9 + 71, 6) }}><span className="pc-decor-bg" /><Art kind="decor" id={d.id} /><div><h3>{x(d.title)}</h3>{d.description && <p>{x(d.description)}</p>}<p><b>{t(d.extra ? 'decor.extra' : 'decor.free')}</b></p></div></li>)}</ul>
        </section>
        <section className="pc-sec pc-order" id="order">
          <Algae seed={55} color="#ff5a3c" className="pc-order-a" fingers={6} />
          <CutText seed={33} colors={['#1f3fd6', '#14123a', '#08784a']}>{x(copy.order)}</CutText><p className="pc-lead">{x(copy.orderLead)}</p>
          <CutLine />
          <div className="pc-order-row"><div className="pc-builder"><OrderSteps art={artFor} /></div><div className="pc-coupon"><OrderSummary /></div></div>
          <p className="pc-weight">{x(business.weightNote)}</p>
        </section>
      </main>
      <footer className="pc-end" id="contacts">
        <Algae seed={61} color="#ffb000" className="pc-end-a" fingers={6} /><Algae seed={66} color="#1f3fd6" className="pc-end-b" fingers={5} /><Algae seed={72} color="#ff9ec4" className="pc-end-c" fingers={4} />
        <CutText seed={48} colors={['#ffffff', '#ffb000', '#ff9ec4']}>{x(copy.end)}</CutText>
        <ul>{contactLinks().map((c, i) => <li key={c.name} style={{ '--cut': snip(i * 5 + 90, 8) }}><a href={c.href} target="_blank" rel="noreferrer"><span>{c.name}</span>{c.label}</a></li>)}</ul>
        <div className="pc-end-text"><p>{x(business.about)}</p><p>{t('contacts.city', { city: x(contacts.city) })}. {t('contacts.pickup')}</p><VersionNote /></div>
      </footer>
    </div>
  );
}
