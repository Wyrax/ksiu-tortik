// Рядки підсумку й готовий текст замовлення для Telegram / WhatsApp.
import { contacts } from '../data/site-overrides.js';
import { formatDate } from './dates.js';
import { estimate, pickedCategory, pickedDecor, pickedFilling, pickedSize, pickedVariant, usesFilling } from './order.js';
import { formatMoney, formatNumber, localize, translate } from './strings.js';

export function sizeLabel(category, size, lang) {
  if (!category || !size) return '';
  if (size.title) return localize(size.title, lang);
  return translate(lang, category.pricing === 'per_piece' ? 'unit.pcs' : 'unit.kg', { n: formatNumber(size.value, lang) });
}

/** Обране замовлення списком { key, label, value, uk }. */
export function orderLines(o, lang) {
  const c = pickedCategory(o);
  if (!c) return [];
  const t = (k, p) => translate(lang, k, p);
  const x = (v) => localize(v, lang);
  const lines = [];
  const add = (key, label, value, uk) => value && lines.push({ key, label, value, uk });
  const variant = pickedVariant(o);
  const filling = pickedFilling(o);
  const decor = pickedDecor(o);
  const size = pickedSize(o);
  add('category', t('field.category'), x(c.item), c.item.uk);
  const fillingLine = () => filling && usesFilling(o) && add('filling', x(c.fillingLabel) || t('field.filling'), x(filling.title), filling.title.uk);
  const variantLine = () => variant && add('variant', x(c.variantLabel) || t('field.variant'), x(variant.title), variant.title.uk);
  if (c.bundle) { fillingLine(); variantLine(); } else { variantLine(); fillingLine(); }
  add('size', x(c.sizeLabel) || t(c.pricing === 'per_piece' ? 'field.count' : 'field.size'), sizeLabel(c, size, lang), size?.title?.uk);
  if (decor) {
    const note = o.decorNote.trim() ? `: ${o.decorNote.trim()}` : '';
    add('decor', t('field.decor'), `${x(decor.title)}${note} (${t(decor.extra ? 'decor.extra' : 'decor.free')})`, decor.title.uk);
  }
  add('inscription', t('field.inscription'), o.inscription.trim() && `«${o.inscription.trim()}»`);
  add('receive', t('field.receive'), o.receive && t(`order.${o.receive}`));
  add('when', t('field.when'), [o.date && formatDate(o.date, lang), o.time].filter(Boolean).join(', '));
  add('comment', t('field.comment'), o.comment.trim());
  return lines;
}

/** Текст мовою клієнта; назви з каталогу дублюємо українською для Оксани. */
export function orderMessage(o, lang) {
  const t = (k, p) => translate(lang, k, p);
  const lines = orderLines(o, lang).map(({ label, value, uk }) =>
    `• ${label}: ${value}${lang !== 'uk' && uk && uk !== value ? ` [${uk}]` : ''}`);
  const sum = estimate(o);
  const out = [t('msg.hello'), '', ...lines, ''];
  out.push(`${t('summary.estimate')}: ${sum == null ? t('price.ask') : formatMoney(sum, lang)}`);
  if (t('msg.lang')) out.push('', t('msg.lang'));
  return out.join('\n').replace(/\u00a0/g, ' ');
}

export const telegramLink = (text) => `https://t.me/${contacts.telegram}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const whatsappLink = (text) => `https://wa.me/${contacts.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const instagramLink = () => `https://www.instagram.com/${contacts.instagram}/`;
