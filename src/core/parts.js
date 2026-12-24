// Готові дані для розділів меню й контактів: дизайн вирішує лише, як їх показати.
import { categories, sizePrice, unitPrice } from './catalog.js';
import { instagramLink, telegramLink, whatsappLink } from './message.js';
import { contacts } from '../data/site-overrides.js';

/** Категорії з рядками цін: { id, title, description, rows: [{ id, label, note, price, patch }], patch } */
export function menuData({ t, x, money, num }) {
  // Короткий цінник: у тортів ціна залежить від виду, тож лише найменша вага.
  const hint = (c, rows) => (c.id === 'cake' ? t('unit.fromKg', { n: num(Math.min(...c.variants.map((v) => v.minSize))) })
    : !rows.length ? t('price.ask') : rows.length > 1 ? t('price.from', { p: rows[0].price }) : rows[0].price);
  return categories.map((c) => {
    const patch = { category: c.id };
    let rows = [];
    if (c.id === 'cake') {
      rows = c.variants.map((v) => {
        const p = unitPrice(c.id, v.id, null);
        return { id: v.id, label: x(v.title), note: t('unit.fromKg', { n: num(v.minSize) }), price: p ? t('price.perKg', { p: money(p) }) : t('price.ask'), text: x(v.description), patch: { category: c.id, variant: v.id } };
      });
    } else if (c.sizes.some((s) => sizePrice(c.id, s.value) != null)) {
      rows = c.sizes.map((s) => ({ id: String(s.value), label: x(s.title), note: '', price: money(sizePrice(c.id, s.value)), patch: { category: c.id, ...(c.sizes.length > 1 ? { size: s.value } : {}) } }));
    }
    return { id: c.id, title: x(c.title), description: x(c.description), rows, price: rows.length ? null : t('price.ask'), hint: hint(c, rows), patch };
  });
}

export const contactLinks = () => [
  { name: 'Telegram', label: `@${contacts.telegram}`, href: telegramLink() },
  { name: 'WhatsApp', label: contacts.whatsappLabel, href: whatsappLink() },
  { name: 'Instagram', label: `@${contacts.instagram}`, href: instagramLink() },
];
export { contacts };
