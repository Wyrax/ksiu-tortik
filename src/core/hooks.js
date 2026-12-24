import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { cakeFillings, filterFillings } from './catalog.js';
import { useApp } from './AppContext.jsx';

function useMedia(query) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(query).matches,
  );
}
export const useCalm = () => useMedia('(prefers-reduced-motion: reduce)');
export const useNarrow = (px = 760) => useMedia(`(max-width: ${px}px)`);

/** Пошук і фільтр 48 начинок. */
export function useFillings(source = cakeFillings) {
  const { lang } = useApp();
  const [tag, setTag] = useState(null);
  const [query, setQuery] = useState('');
  const list = useMemo(() => filterFillings(source, { tag, query, lang }), [source, tag, query, lang]);
  return { list, tag, setTag, query, setQuery, reset: () => { setTag(null); setQuery(''); } };
}

/** true, щойно елемент з'явився на екрані (один раз). */
export function useSeen(options = { rootMargin: '0px 0px -12% 0px' }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current || seen) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, options);
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
}

/** Викликає cb(частка прокрутки 0…1) раз на кадр. */
export function useScrollProgress(cb) {
  const saved = useRef(cb);
  saved.current = cb;
  useEffect(() => {
    let raf = 0;
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      saved.current(max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0);
    };
    const ask = () => { raf ||= requestAnimationFrame(run); };
    run();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
}
