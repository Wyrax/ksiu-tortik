// Конструктор замовлення: логіка й розмітка. Вигляд задає кожен дизайн через класи .ob-*.
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useApp } from './AppContext.jsx';
import { business, categories, decorStyles, filterFillings, priceFrom, sizePrice, tagOrder, unitPrice } from './catalog.js';
import { availableDates, dateParts } from './dates.js';
import {
  LIMITS, estimate, fillingsFor, isComplete, isStepDone, missingSteps, pickedCategory, pickedDecor, sizesFor, stepsFor, timeSlots,
} from './order.js';
import { orderLines, orderMessage, sizeLabel, telegramLink, whatsappLink } from './message.js';
import { Photo } from './Photo.jsx';
import './order-base.css';

/** Група варіантів. Мишею чи пальцем — одразу до наступного кроку, з клавіатури — лише вибір. */
function Options({ name, label, items, value, onPick, onAdvance, className = '' }) {
  const id = useId();
  const byPointer = useRef(false);
  return (
    <div className={`ob-options ${className}`} role="radiogroup" aria-label={label}>
      {items.map((it) => (
        <label key={String(it.value)} className={`ob-opt${value === it.value ? ' is-on' : ''}`} data-value={it.value}
          onPointerUp={() => { byPointer.current = true; }}>
          <input type="radio" name={`${id}-${name}`} checked={value === it.value} onChange={() => onPick(it.value)}
            onClick={() => { if (byPointer.current) { byPointer.current = false; onPick(it.value); onAdvance?.(it.value); } }} />
          {it.media && <span className="ob-opt-media" aria-hidden="true">{it.media}</span>}
          <span className="ob-opt-text">
            <span className="ob-opt-title">{it.title}</span>
            {it.note && <span className="ob-opt-note">{it.note}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}

function FillingStep({ category, order, onPick, onAdvance }) {
  const { t, x, lang } = useApp();
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');
  const all = fillingsFor(category, category.bundle ? null : order.variant);
  const list = useMemo(() => filterFillings(all, { tag, query, lang }), [all, tag, query, lang]);
  const big = all.length > 12;
  return (
    <>
      {big && (
        <div className="ob-filter">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
          <div className="ob-tags">
            {[null, ...tagOrder].map((g) => (
              <button key={g ?? 'all'} type="button" aria-pressed={tag === g} onClick={() => setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>
            ))}
          </div>
        </div>
      )}
      <Options name="filling" label={t('step.filling')} className={big ? 'ob-options--many' : ''} value={order.filling} onPick={onPick} onAdvance={onAdvance}
        items={list.map((f) => ({
          value: f.id, title: x(f.title), note: big ? null : x(f.description),
          media: f.photo ? <Photo id={f.photo} sizes="160px" /> : null,
        }))} />
      {!list.length && <p className="ob-none">{t('fillings.none')}</p>}
    </>
  );
}

function WhenStep({ order, change }) {
  const { t, lang } = useApp();
  const dates = useMemo(() => availableDates(business), []);
  return (
    <div className="ob-when">
      <p className="ob-hint">{t('order.lead')}</p>
      <h4 className="ob-sub">{t('order.date')}</h4>
      <Options name="date" label={t('order.date')} className="ob-options--dates" value={order.date} onPick={(date) => change({ date })}
        items={dates.map((d) => { const p = dateParts(d, lang); return { value: d, title: p.day, note: `${p.month.slice(0, 3)}, ${p.weekday}` }; })} />
      <h4 className="ob-sub">{t('order.time')}</h4>
      <Options name="time" label={t('order.time')} className="ob-options--times" value={order.time} onPick={(time) => change({ time })}
        items={timeSlots.map((s) => ({ value: s, title: s }))} />
    </div>
  );
}

/**
 * Кроки замовлення.
 *   art(kind, id) — ілюстрація дизайну: kind 'category' | 'variant' | 'decor' | 'receive'
 *   onDone        — після останнього кроку (типово переносить до підсумку)
 */
export function OrderSteps({ art = () => null, onDone, className = '' }) {
  const app = useApp();
  const { t, x, money, num, order, change, lang } = app;
  const [step, setStep] = useState('category');
  const box = useRef(null);
  const touched = useRef(false);
  const steps = stepsFor(order);
  const current = steps.includes(step) ? step : steps.find((s) => !isStepDone(s, order)) ?? steps.at(-1);
  const index = steps.indexOf(current);
  const c = pickedCategory(order);

  // Прийшли з меню чи каталогу: відкриваємо перший незаповнений крок.
  const latest = useRef(order);
  latest.current = order;
  useEffect(() => {
    const open = () => setTimeout(() => setStep(missingSteps(latest.current)[0] ?? 'inscription'), 0);
    addEventListener('order:start', open);
    return () => removeEventListener('order:start', open);
  }, []);

  useEffect(() => {
    if (touched.current) box.current?.querySelector('.ob-q')?.focus({ preventScroll: true });
  }, [current]);

  const go = (s) => { touched.current = true; setStep(s); };
  const advance = (patch) => {
    // Наступний крок рахуємо вже з новим вибором: він може змінити список кроків.
    setTimeout(() => {
      const o = latest.current;
      const list = stepsFor(o);
      const next = list[list.indexOf(current) + 1];
      if (patch !== undefined && !isStepDone(current, o)) return;
      if (next) go(next);
    }, 160);
  };
  const next = () => {
    if (index < steps.length - 1) return go(steps[index + 1]);
    if (onDone) return onDone();
    const el = document.querySelector('.ob-summary');
    el?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  };
  const pick = (key) => (value) => change({ [key]: value });
  const title = (s) => {
    if (s === 'variant' && c?.variantLabel && c.bundle) return x(c.variantLabel);
    if (s === 'filling' && c?.fillingLabel) return x(c.fillingLabel);
    return t(`step.${s}`);
  };
  const priceNote = (cat) => { const p = priceFrom(cat); return p ? (p.exact ? money(p.value) : t('price.from', { p: money(p.value) })) : null; };

  let body = null;
  if (current === 'category') {
    body = <Options name="category" label={t('step.category')} value={order.category} onPick={pick('category')} onAdvance={advance}
      items={categories.map((k) => ({ value: k.id, title: x(k.title), note: priceNote(k), media: art('category', k.id) }))} />;
  } else if (current === 'variant') {
    body = <Options name="variant" label={title('variant')} value={order.variant} onPick={pick('variant')} onAdvance={advance}
      items={c.variants.map((v) => {
        const p = c.bundle ? null : unitPrice(c.id, v.id, null);
        const bits = [p && t('price.perKg', { p: money(p) }), v.minSize && t('unit.fromKg', { n: num(v.minSize) })].filter(Boolean);
        return { value: v.id, title: x(v.title), note: bits.join(', ') || x(v.description), media: art('variant', v.id) };
      })} />;
  } else if (current === 'filling') {
    body = <FillingStep category={c} order={order} onPick={pick('filling')} onAdvance={advance} />;
  } else if (current === 'size') {
    body = <Options name="size" label={t('step.size')} className="ob-options--sizes" value={order.size} onPick={pick('size')} onAdvance={advance}
      items={sizesFor(c, order.variant).map((s) => {
        const p = sizePrice(c.id, s.value) ?? (unitPrice(c.id, order.variant, order.filling) != null ? Math.round(unitPrice(c.id, order.variant, order.filling) * s.value) : null);
        return { value: s.value, title: sizeLabel(c, s, lang), note: p == null ? null : money(p) };
      })} />;
  } else if (current === 'decor') {
    const d = pickedDecor(order);
    body = <>
      <Options name="decor" label={t('step.decor')} value={order.decor} onPick={pick('decor')} onAdvance={advance}
        items={decorStyles.map((k) => ({ value: k.id, title: x(k.title), note: t(k.extra ? 'decor.extra' : 'decor.free'), media: art('decor', k.id) }))} />
      {d?.question && (
        <label className="ob-field"><span>{x(d.question)}</span>
          <input type="text" autoFocus maxLength={LIMITS.decorNote} value={order.decorNote} onChange={(e) => change({ decorNote: e.target.value })} /></label>
      )}
    </>;
  } else if (current === 'inscription') {
    body = <label className="ob-field"><span>{t('order.inscriptionHint')}</span>
      <input type="text" maxLength={LIMITS.inscription} value={order.inscription} onChange={(e) => change({ inscription: e.target.value })} /></label>;
  } else if (current === 'receive') {
    body = <Options name="receive" label={t('step.receive')} value={order.receive} onPick={pick('receive')} onAdvance={advance}
      items={['pickup', 'delivery'].map((k) => ({ value: k, title: t(`order.${k}`), note: t(`order.${k}Note`), media: art('receive', k) }))} />;
  } else if (current === 'when') {
    body = <WhenStep order={order} change={change} />;
  } else if (current === 'comment') {
    body = <label className="ob-field"><span>{t('order.commentHint')}</span>
      <textarea rows={4} maxLength={LIMITS.comment} value={order.comment} onChange={(e) => change({ comment: e.target.value })} /></label>;
  }

  return (
    <div className={`ob ${className}`} ref={box} data-step={current}>
      <ol className="ob-progress">
        {steps.map((s, i) => (
          <li key={s} className={`${s === current ? 'is-current' : ''} ${isStepDone(s, order) && i < index ? 'is-done' : ''}`}>
            <button type="button" onClick={() => go(s)} aria-current={s === current ? 'step' : undefined}
              disabled={i > index && steps.slice(0, i).some((p) => !isStepDone(p, order))}>
              <span className="ob-progress-n">{i + 1}</span><span className="ob-progress-t">{t(`field.${s === 'size' && c?.pricing === 'per_piece' ? 'count' : s}`)}</span>
            </button>
          </li>
        ))}
      </ol>
      <section className="ob-step" key={current}>
        <h3 className="ob-q" tabIndex={-1}>{title(current)}</h3>
        {body}
      </section>
      <div className="ob-nav">
        <button type="button" className="ob-back" onClick={() => go(steps[index - 1])} disabled={index === 0}>{t('order.back')}</button>
        <button type="button" className="ob-next" onClick={next} disabled={!isStepDone(current, order)}>
          {c && index === steps.length - 1 ? t('order.done') : t('order.next')}
        </button>
      </div>
    </div>
  );
}

/** Підсумок і кнопки надсилання. */
export function OrderSummary({ className = '', children }) {
  const { t, money, order, reset, lang } = useApp();
  const [copied, setCopied] = useState(null);
  const lines = orderLines(order, lang);
  const ready = isComplete(order);
  const text = ready ? orderMessage(order, lang) : '';
  const sum = estimate(order);
  const c = pickedCategory(order);
  useEffect(() => setCopied(null), [text]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied('yes'); } catch { setCopied('no'); }
  };
  return (
    <aside className={`ob-summary ${ready ? 'is-ready' : ''} ${className}`} tabIndex={-1} aria-label={t('summary.title')}>
      <h3 className="ob-summary-title">{t('summary.title')}</h3>
      {children}
      {!lines.length ? <p className="ob-empty">{t('summary.empty')}</p> : <>
        <dl className="ob-lines">
          {lines.map((l) => <div key={l.key} data-line={l.key}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
        </dl>
        <p className="ob-total"><span>{t('summary.estimate')}</span> <strong>{sum == null ? t('price.ask') : money(sum)}</strong></p>
        <p className="ob-fine">{pickedDecor(order)?.extra && `${t('summary.decorExtra')} `}{t('summary.final')}</p>
        {ready ? (
          <div className="ob-send">
            <a className="ob-send-main" href={telegramLink(text)} target="_blank" rel="noreferrer">{t('summary.telegram')}</a>
            <a className="ob-send-main ob-send-wa" href={whatsappLink(text)} target="_blank" rel="noreferrer">{t('summary.whatsapp')}</a>
            <button type="button" className="ob-copy" onClick={copy} aria-live="polite">{t(copied === 'yes' ? 'summary.copied' : 'summary.copy')}</button>
            {copied === 'no' && <><p className="ob-fine" role="alert">{t('summary.copyFailed')}</p><textarea className="ob-raw" readOnly rows={8} value={text} /></>}
            <p className="ob-fine">{t('summary.ready')}</p>
          </div>
        ) : (
          <p className="ob-missing">{t('summary.missing', {
            list: missingSteps(order).map((s) => t(`field.${s === 'size' && c?.pricing === 'per_piece' ? 'count' : s}`).toLocaleLowerCase()).join(', '),
          })}</p>
        )}
        <button type="button" className="ob-reset" onClick={reset}>{t('summary.reset')}</button>
      </>}
    </aside>
  );
}
