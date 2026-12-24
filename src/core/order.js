// Правила замовлення (без React). Порядок кроків той самий, що в боті.
import { business, decorStyles, getCategory, sizePrice, unitPrice } from './catalog.js';

export const emptyOrder = {
  category: null, variant: null, filling: null, size: null,
  decor: null, decorNote: '', inscription: '',
  receive: null, date: null, time: null, comment: '',
};

export const LIMITS = { inscription: 60, decorNote: 100, comment: 500 };
const OPTIONAL = new Set(['inscription', 'comment']);

export function pickedCategory(o) { return o.category ? getCategory(o.category) : null; }
export function pickedVariant(o) { return pickedCategory(o)?.variants.find((v) => v.id === o.variant) ?? null; }
export function pickedFilling(o) { return pickedCategory(o)?.fillings.find((f) => f.id === o.filling) ?? null; }
export function pickedDecor(o) { return decorStyles.find((d) => d.id === o.decor) ?? null; }
export function pickedSize(o) { return sizesFor(pickedCategory(o), o.variant).find((s) => s.value === o.size) ?? null; }

export function usesFilling(o) { return pickedVariant(o)?.chooseFilling !== false; }

export function sizesFor(category, variantId) {
  const min = category?.variants.find((v) => v.id === variantId)?.minSize ?? 0;
  return (category?.sizes ?? []).filter((s) => s.value >= min)
    // Мінімальна вага виду (наполеон від 1,7 кг) стає першим варіантом, навіть якщо її немає у списку.
    .concat(min && !category.sizes.some((s) => s.value === min) ? [{ value: min }] : [])
    .sort((a, b) => a.value - b.value);
}

export function fillingsFor(category, variantId) {
  return (category?.fillings ?? []).filter((f) => !f.variants || f.variants.includes(variantId));
}

/** Кроки, актуальні для поточного вибору. */
export function stepsFor(o) {
  const c = pickedCategory(o);
  if (!c) return ['category'];
  const steps = ['category'];
  if (c.steps.includes('variant')) steps.push('variant');
  if (c.steps.includes('filling') && usesFilling(o)) steps.push('filling');
  // Сет: порядок «начинка бенто → смак капкейків», як у боті.
  if (c.bundle) steps.sort((a, b) => order(a) - order(b));
  if (sizesFor(c, o.variant).length > 1) steps.push('size');
  if (c.steps.includes('decor')) steps.push('decor');
  if (c.steps.includes('inscription')) steps.push('inscription');
  steps.push('receive', 'when', 'comment');
  return steps;
}
const order = (s) => ['category', 'filling', 'variant'].indexOf(s);

export function isStepDone(step, o) {
  switch (step) {
    case 'when': return Boolean(o.date && o.time);
    case 'decor': return Boolean(o.decor) && (!pickedDecor(o)?.question || Boolean(o.decorNote.trim()));
    case 'inscription': return true;
    case 'comment': return true;
    default: return o[step] != null;
  }
}
export const isOptional = (step) => OPTIONAL.has(step);
export const missingSteps = (o) => stepsFor(o).filter((s) => !isStepDone(s, o));
export const isComplete = (o) => Boolean(o.category) && missingSteps(o).length === 0;

/** Змінює поле й скидає те, що від нього залежить. */
export function update(o, patch) {
  let next = { ...o, ...patch };
  if ('category' in patch && patch.category !== o.category) {
    next = { ...emptyOrder, receive: o.receive, date: o.date, time: o.time, comment: o.comment, ...patch };
  }
  const c = pickedCategory(next);
  if (c) {
    if (next.variant && !c.variants.some((v) => v.id === next.variant)) next.variant = null;
    if (next.filling && (!usesFilling(next) || !c.fillings.some((f) => f.id === next.filling) ||
      (next.variant && c.variants.length && !c.bundle && !fillingsFor(c, next.variant).some((f) => f.id === next.filling)))) next.filling = null;
    const sizes = sizesFor(c, next.variant);
    if (sizes.length === 1) next.size = sizes[0].value;
    else if (next.size != null && !sizes.some((s) => s.value === next.size)) next.size = null;
  }
  if ('decor' in patch && patch.decor !== o.decor) next.decorNote = patch.decorNote ?? '';
  return next;
}

/** Орієнтовна сума або null, якщо підтвердженої ціни немає. */
export function estimate(o) {
  if (!o.category || o.size == null) return null;
  const fixed = sizePrice(o.category, o.size);
  if (fixed != null) return fixed;
  const unit = unitPrice(o.category, o.variant, o.filling);
  return unit == null ? null : Math.round(unit * o.size);
}

export const timeSlots = business.timeSlots;
