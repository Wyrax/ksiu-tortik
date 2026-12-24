import { useEffect, useRef } from 'react';
import { localize } from '../core/strings.js';
import { designs } from '../designs/registry.js';

const thumbs = import.meta.glob('./thumbs/*.webp', { eager: true, query: '?url', import: 'default' });

/** Усі дизайни мініатюрами. Відкрита панель живе у <dialog>, тож Escape і фокус працюють самі. */
export default function Gallery({ design, lang, t, onPick, onClose }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    el.showModal();
    el.querySelector('[aria-current]')?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog className="shell-all" ref={box} aria-label={t('shell.all')} onClose={onClose} onClick={(e) => e.target === box.current && box.current.close()}>
      <div className="shell-all-in">
        <header><strong>{t('shell.all')}</strong><button type="button" onClick={() => box.current.close()}>{t('fillings.close')}</button></header>
        <ul>
          {designs.map((d, i) => (
            <li key={d.id}>
              <button type="button" aria-current={d.id === design || undefined} onClick={() => { box.current.close(); onPick(d.id); }}>
                <img src={thumbs[`./thumbs/${d.id}.webp`]} width="544" height="322" alt="" />
                <span>{i + 1}. {localize(d.name, lang)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
