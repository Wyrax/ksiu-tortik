import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { emptyOrder, update } from './order.js';
import { formatMoney, formatNumber, localize, translate } from './strings.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ lang, fonts, children }) {
  // Замовлення спільне: не губиться, коли перемикають дизайн чи мову.
  const [order, setOrder] = useState(emptyOrder);
  const change = useCallback((patch) => setOrder((o) => update(o, patch)), []);
  const reset = useCallback(() => setOrder(emptyOrder), []);

  const value = useMemo(() => ({
    lang, fonts,
    t: (key, params) => translate(lang, key, params),
    /** Текст із каталогу або зі словника дизайну { uk, en, sq }. */
    x: (text) => localize(text, lang),
    money: (n) => formatMoney(n, lang),
    num: (n) => formatNumber(n, lang),
    order, change, reset,
    /** Кладе вибір у замовлення й веде до конструктора. */
    startOrder(patch) {
      change(patch);
      window.dispatchEvent(new CustomEvent('order:start'));
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      document.getElementById('order')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    },
  }), [lang, fonts, order, change, reset]);

  return <Ctx value={value}>{children}</Ctx>;
}
