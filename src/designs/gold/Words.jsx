import { useMemo } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { Photo } from '../../core/Photo.jsx';
import { Picked, Pocket, useFirst } from './Flavours.jsx';

/** Варіант 11: самі назви великими літерами, за абеткою обраної мови. Фото сховані в словах, а обране лежить круглою тарілкою, яку текст обтікає. */
export function Words({ f, pick, setId, compact }) {
  const { x, lang } = useApp(); const { list } = f; useFirst(list, pick, setId);
  const words = useMemo(() => { const by = new Intl.Collator(lang); const bare = (s) => s.replace(/['’]/g, ''); let last = ''; return list.map((c) => ({ c, word: x(c.title) })).sort((a, b) => by.compare(bare(a.word), bare(b.word))).map((w) => { const letter = w.word[0].toUpperCase(); const first = letter !== last; last = letter; return { ...w, letter: first ? letter : null }; }); }, [list, lang]);
  return (
    <div className="gt">
      {!compact && list.length > 0 && <><div className="gt-plate" key={pick.id}><Photo id={pick.id} alt={x(pick.title)} sizes="540px" /></div><Picked f={pick} className="gt-text" /></>}
      <ul className="gt-words">{words.map(({ c, word, letter }) => <li key={c.id}>{letter && <i aria-hidden="true">{letter}</i>}<button type="button" data-filling={c.id} aria-pressed={c.id === pick.id} onClick={() => setId(c.id)}><span className="gt-pill"><Photo id={c.id} sizes="190px" /></span>{word}</button> </li>)}</ul>
      {compact && <Pocket f={pick} />}
    </div>
  );
}
