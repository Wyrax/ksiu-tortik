// Каталог сайту: дані бота + правки з site-overrides.js.
import raw from '../data/catalog.json';
import photos from '../data/photos.json';
import { prices, sq, tags, tagOrder, ukFixes } from '../data/site-overrides.js';

const withSq = (text, value) => (text || value ? { ...text, ...(value ? { sq: value } : {}) } : undefined);

function makeFilling(category, f) {
  const [sqTitle, sqDescription] = sq.fillings[`${category.id}/${f.id}`] ?? sq.fillings[f.id] ?? [];
  // Картки начинок бісквітного підходять і бенто: начинки ті самі.
  const hasPhoto = Boolean(photos[f.id]) && ['cake', 'bento', 'set'].includes(category.id);
  const uk = ['cake', 'bento', 'set'].includes(category.id) ? ukFixes[f.id] : undefined;
  return {
    id: f.id,
    title: withSq(f.title, sqTitle),
    description: withSq(uk ? { ...f.description, uk } : f.description, sqDescription),
    variants: f.variants,
    photo: hasPhoto ? f.id : null,
    colors: photos[f.id]?.colors ?? null,
    tags: category.id === 'cake' ? tags[f.id] ?? [] : [],
  };
}

export const business = {
  ...raw.business,
  about: withSq(raw.business.about, sq.about),
  weightNote: withSq(raw.business.weightNote, sq.weightNote),
};

export const decorStyles = raw.decor.map((d) => {
  const [title, description, question] = sq.decor[d.id] ?? [];
  return { ...d, title: withSq(d.title, title), description: withSq(d.description, description), question: withSq(d.question, question) };
});

export const categories = raw.categories.map((c) => {
  const s = sq.categories[c.id] ?? {};
  return {
    id: c.id,
    title: withSq(c.title, s.title),
    item: withSq(c.item, s.item),
    description: withSq(c.description, s.description),
    fillingLabel: withSq(c.fillingLabel, s.fillingLabel),
    variantLabel: withSq(c.variantLabel, s.variantLabel),
    sizeLabel: withSq(c.sizeLabel, s.sizeLabel),
    pricing: c.pricing,
    bundle: Boolean(c.bundle),
    steps: c.steps,
    sizes: c.sizes.map((z) => ({ value: z.value, title: withSq(z.title, sq.sizes[`${c.id}/${z.value}`]) })),
    variants: c.variants.map((v) => {
      const [title, description] = sq.variants[v.id] ?? sq.fillings[`cupcakes/${v.id}`] ?? sq.fillings[v.id] ?? [];
      return { ...v, price: undefined, title: withSq(v.title, title), description: withSq(v.description, description) };
    }),
    fillings: c.fillings.map((f) => makeFilling(c, f)),
  };
});

export const getCategory = (id) => categories.find((c) => c.id === id);
export const cakeFillings = getCategory('cake').fillings;
export { tagOrder };

/** Ціна за 1 кг або 1 шт, якщо її підтверджено. */
export function unitPrice(categoryId, variantId, fillingId) {
  const p = prices.perUnit;
  return p[`${categoryId}//${fillingId}`] ?? p[`${categoryId}/${variantId}`] ?? p[categoryId] ?? null;
}

/** Фіксована ціна розміру (бенто, сет), якщо вона є. */
export const sizePrice = (categoryId, size) => prices.sizes[`${categoryId}/${size}`] ?? null;

/** Найменша відома ціна категорії: для підпису «від …» у меню. */
export function priceFrom(category) {
  const fixed = category.sizes.map((s) => sizePrice(category.id, s.value)).filter((v) => v != null);
  if (fixed.length) return { value: Math.min(...fixed), exact: fixed.length === 1, unit: null };
  return null;
}

export function filterFillings(list, { tag = null, query = '', lang = 'uk' } = {}) {
  const q = query.trim().toLocaleLowerCase();
  return list.filter((f) => (!tag || f.tags.includes(tag)) && (!q ||
    [f.title[lang], f.title.uk, f.description?.[lang]].some((s) => s?.toLocaleLowerCase().includes(q))));
}

export const photoSrc = (id, width = 480) => `./photos/${id}-${width}.webp`;
