// Каталог Telegram-бота (YAML) → src/data/catalog.json.
// Файл бота лише читаємо. Правки для сайту живуть у src/data/site-overrides.js.
//
//   npm run data                 — шлях за замовчуванням
//   npm run data -- <шлях.yaml>  — інший файл
import { readFileSync, writeFileSync } from 'node:fs';
import { load } from 'js-yaml';

const source = process.argv[2] ?? 'D:/_CODING/telegram-chat-bot/ksiu-tortik-chat/data/catalog.yaml';
const raw = load(readFileSync(source, 'utf8'));

const stripEmoji = (s) => s?.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '');
const text = (o, key) => {
  const out = {};
  if (o[key]) out.uk = stripEmoji(String(o[key]).trim());
  if (o[`${key}_en`]) out.en = stripEmoji(String(o[`${key}_en`]).trim());
  return Object.keys(out).length ? out : undefined;
};
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

const b = raw.business;
const catalog = {
  business: {
    currency: b.base_currency,
    timezone: b.timezone,
    minDaysAhead: b.min_days_ahead,
    bookingDays: b.booking_days,
    timeSlots: b.time_slots,
    weightNote: text(b, 'weight_note'),
    about: text(b, 'about'),
  },
  decor: raw.decor_styles.map((d) => clean({
    id: d.id,
    title: text(d, 'title'),
    description: text(d, 'description'),
    question: text(d, 'question'),
    extra: Boolean(d.extra_charge),
  })),
  categories: raw.categories.map((c) => clean({
    id: c.id,
    title: text(c, 'title'),
    item: text(c, 'item_name'),
    description: text(c, 'description'),
    pricing: c.pricing,
    price: c.price,
    bundle: c.bundle,
    steps: c.steps,
    fillingLabel: text(c, 'filling_label'),
    variantLabel: text(c, 'variant_label'),
    sizeLabel: text(c, 'size_label'),
    sizes: c.sizes.map((s) => clean({ value: s.value, title: text(s, 'title'), price: s.price })),
    variants: (c.variants ?? []).map((v) => clean({
      id: v.id,
      title: text(v, 'title'),
      description: text(v, 'description'),
      price: v.price,
      minSize: v.min_size,
      chooseFilling: v.choose_filling === false ? false : undefined,
    })),
    fillings: (c.fillings ?? []).map((f) => clean({
      id: f.id,
      title: text(f, 'title'),
      description: text(f, 'description'),
      price: f.price,
      variants: f.variants,
    })),
  })),
};

writeFileSync(new URL('../src/data/catalog.json', import.meta.url), JSON.stringify(catalog, null, 2) + '\n');
for (const c of catalog.categories) console.log(c.id.padEnd(9), 'види:', c.variants.length, 'начинки:', c.fillings.length);
