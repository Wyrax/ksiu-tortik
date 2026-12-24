// Дати замовлення: від завтра (за часом Тірани) до +30 днів, як у боті.
export function todayIn(timeZone, now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(now).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export function addDays(iso, days) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function availableDates(business, now = new Date()) {
  const today = todayIn(business.timezone, now);
  const out = [];
  for (let i = business.minDaysAhead; i <= business.bookingDays; i++) out.push(addDays(today, i));
  return out;
}

const WEEKDAYS = {
  uk: ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  sq: ['Die', 'Hën', 'Mar', 'Mër', 'Enj', 'Pre', 'Sht'],
};
const MONTHS = {
  uk: ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  sq: ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'],
};

export function dateParts(iso, lang) {
  const d = new Date(`${iso}T00:00:00Z`);
  return { day: d.getUTCDate(), month: MONTHS[lang][d.getUTCMonth()], weekday: WEEKDAYS[lang][d.getUTCDay()] };
}

/** 2026-12-28 → «28 грудня (пн)» */
export function formatDate(iso, lang) {
  const { day, month, weekday } = dateParts(iso, lang);
  return `${day} ${month} (${weekday})`;
}
