import { useEffect, useState } from 'react';
import { useApp } from '../../core/AppContext.jsx';
import { cakeFillings, tagOrder } from '../../core/catalog.js';
import { useFillings, useNarrow } from '../../core/hooks.js';
import { Photo } from '../../core/Photo.jsx';
import { Reel } from './Reel.jsx';
import { CandyBox } from './CandyBox.jsx';
import { Lipsticks } from './Lipsticks.jsx';
import { CakeWheel } from './CakeWheel.jsx';
import { Bubbles } from './Bubbles.jsx';
import { Necklace } from './Necklace.jsx';
import { Magazine } from './Magazine.jsx';
import { DiscoBall } from './DiscoBall.jsx';
import { Solitaire } from './Solitaire.jsx';
import { Kisses } from './Kisses.jsx';
import { Words } from './Words.jsx';
import { Wall } from './Wall.jsx';
import './flavours.css';
import './flavours-more.css';
import './flavours-last.css';

// Дванадцять варіантів блока начинок на вибір. Обраний лишається, решту разом із перемикачем прибрати.
const variants = {
  1: { View: Reel, label: { uk: 'Золота плівка', en: 'Golden film', sq: 'Filmi i artë' }, title: { uk: 'Кіно в кольорі', en: 'Now in colour', sq: 'Film me ngjyra' },
    lead: { uk: '48 кадрів, і кожен можна з’їсти. Оберіть кадр, і він вийде на екран.', en: '48 frames, all of them edible. Pick one and it goes up on the screen.', sq: '48 kuadro, të gjitha për t’u ngrënë. Zgjidhni një dhe del në ekran.' } },
  2: { View: CandyBox, label: { uk: 'Коробка цукерок', en: 'Box of sweets', sq: 'Kutia me ëmbëlsira' }, title: { uk: 'Коробка з 48 смаків', en: 'A box of 48 flavours', sq: 'Kutia me 48 shije' },
    lead: { uk: 'Кожна цукерка тут — начинка для вашого торта. Оберіть одну й подивіться на неї в розрізі.', en: 'Every sweet here is a filling for your cake. Pick one to see it sliced open.', sq: 'Çdo ëmbëlsirë këtu është një mbushje për tortën tuaj. Zgjidhni një dhe shihni prerjen.' } },
  3: { View: Lipsticks, label: { uk: 'Помади', en: 'Lipsticks', sq: 'Buzëkuqët' }, title: { uk: '48 відтінків смаку', en: '48 shades of flavour', sq: '48 nuanca shijeje' },
    lead: { uk: 'Кожна помада пофарбована справжнім тортом. Який відтінок вам пасує?', en: 'Every lipstick is coloured by a real cake. Which shade suits you?', sq: 'Çdo buzëkuq ka ngjyrën e një torte të vërtetë. Cila nuancë ju shkon?' } },
  4: { View: CakeWheel, label: { uk: 'Торт, що крутиться', en: 'Spinning cake', sq: 'Torta që rrotullohet' }, title: { uk: 'Торт на 48 шматків', en: 'A cake in 48 slices', sq: 'Torta me 48 feta' },
    lead: { uk: 'У кожного шматка своя начинка. Крутіть торт, доки не зупинитеся на своїй.', en: 'Every slice has its own filling. Spin the cake until you land on yours.', sq: 'Çdo fetë ka mbushjen e vet. Rrotullojeni tortën derisa të gjeni tuajën.' } },
  5: { View: Bubbles, label: { uk: 'Шампанське', en: 'Champagne', sq: 'Shampanja' }, title: { uk: 'За смак!', en: 'Cheers to flavour!', sq: 'Gëzuar shijet!' },
    lead: { uk: '48 начинок спливають, мов бульбашки в келиху. Торкніться тієї, що сподобалася, і вона виросте.', en: '48 fillings rise like bubbles in a glass. Touch the one you like and watch it grow.', sq: '48 mbushje ngjiten si flluskat në gotë. Prekni atë që ju pëlqen dhe do të rritet.' } },
  6: { View: Necklace, label: { uk: 'Намисто', en: 'Necklace', sq: 'Gjerdani' }, title: { uk: 'Коштовні смаки', en: 'Precious flavours', sq: 'Shije të çmuara' },
    lead: { uk: '48 каменів, і кожен огранений із фото справжнього торта. Приміряйте свій.', en: '48 jewels, each cut from a photo of a real cake. Try yours on.', sq: '48 gurë, secili i prerë nga fotoja e një torte të vërtetë. Provoni tuajin.' } },
  7: { View: Magazine, label: { uk: 'Глянець', en: 'Magazine', sq: 'Revista' }, title: { uk: 'Свіжий номер', en: 'The cake issue', sq: 'Numri i tortave' },
    lead: { uk: '48 розворотів, і на кожному нова начинка. Гортайте або шукайте в змісті.', en: '48 spreads, each with its own filling. Leaf through or use the contents.', sq: '48 hapje, secila me mbushjen e vet. Shfletojeni ose kërkoni te përmbajtja.' } },
  8: { View: DiscoBall, label: { uk: 'Дискокуля', en: 'Disco ball', sq: 'Topi i diskos' }, title: { uk: 'Танці з тортами', en: 'Dancing with cakes', sq: 'Vallëzim me torta' },
    lead: { uk: 'У кожному дзеркальці своя начинка. Крутіть кулю й торкайтеся тієї, що сподобалася.', en: 'Every mirror holds a filling. Spin the ball and touch the one you like.', sq: 'Çdo pasqyrë ka mbushjen e vet. Rrotullojeni topin dhe prekni atë që ju pëlqen.' } },
  9: { View: Solitaire, label: { uk: 'Пасьянс', en: 'Solitaire', sq: 'Letrat' }, title: { uk: 'Солодкий пасьянс', en: 'Sweet solitaire', sq: 'Letra të ëmbla' },
    lead: { uk: '48 карт і шість мастей: від шоколаду до кави. Відкрийте свою.', en: '48 cards in six suits, from chocolate to coffee. Turn over yours.', sq: '48 letra në gjashtë grupe, nga çokollata te kafeja. Hapni tuajën.' } },
  10: { View: Kisses, label: { uk: 'Поцілунки', en: 'Kisses', sq: 'Puthjet' }, title: { uk: '48 поцілунків', en: '48 kisses', sq: '48 puthje' },
    lead: { uk: 'Кожні губи щойно скуштували свій торт. Торкніться, і побачите який.', en: 'Each pair of lips has just tasted a cake. Touch one to see which.', sq: 'Çdo palë buzë sapo ka shijuar një tortë. Prekni një dhe shihni cilën.' } },
  11: { View: Words, label: { uk: 'Від А до Я', en: 'A to Z', sq: 'Nga A te Zh' }, title: { uk: 'Начинки від А до Я', en: 'Fillings from A to Z', sq: 'Mbushjet nga A te Zh' },
    lead: { uk: 'Усі назви одразу. Торкніться слова, і побачите торт.', en: 'All the names at once. Touch a word to see the cake.', sq: 'Të gjithë emrat njëherësh. Prekni një fjalë dhe shihni tortën.' } },
  12: { View: Wall, label: { uk: 'Безкрая стіна', en: 'Endless wall', sq: 'Muri pa fund' }, title: { uk: 'Торти до обрію', en: 'Cakes to the horizon', sq: 'Torta deri në horizont' },
    lead: { uk: 'Тягніть стіну, краю в неї немає. Що стало в золоту рамку, те й ваше.', en: 'Drag the wall, it has no edge. Whatever lands in the golden frame is yours.', sq: 'Tërhiqeni murin, nuk ka fund. Ajo që hyn në kornizën e artë është juaja.' } },
};
const choose = { uk: 'Який варіант блока лишити?', en: 'Which version of this block to keep?', sq: 'Cilin variant të bllokut të mbajmë?' };

const KEY = 'gold-flavours';
const known = (v) => (variants[v] ? String(v) : null);
/** Вибір пам'ятає браузер; подія storage передає його сусідньому вікну на сторінці порівняння. */
function useVariant() {
  const [v, setV] = useState(() => { let saved = null; try { saved = localStorage.getItem(KEY); } catch { /* приватний режим */ } return known(new URLSearchParams(location.search).get('block')) ?? known(saved) ?? '1'; });
  useEffect(() => { const other = (e) => e.key === KEY && known(e.newValue) && setV(e.newValue); addEventListener('storage', other); return () => removeEventListener('storage', other); }, []);
  return [v, (n) => { try { localStorage.setItem(KEY, n); } catch { /* приватний режим */ } setV(n); }];
}

/** М'який перенос у найдовшому слові, щоб воно влазило під маленьке фото. */
export const soft = (s) => s.replace('Карамелізований', 'Карамелі\u00ADзований');

/** Якщо фільтр сховав обрану начинку, обраною стає перша з тих, що лишилися. */
export function useFirst(list, pick, setId) { useEffect(() => { if (list.length && !list.includes(pick)) setId(list[0].id); }, [list]); }

/** Назва, опис і кнопка обраної начинки. */
export function Picked({ f, className, short }) {
  const { t, x, startOrder } = useApp();
  return (
    <div className={className} key={f.id}><h3>{x(f.title)}</h3><p>{x(f.description)}</p>
      <button type="button" className="gd-btn" data-order={f.id} onClick={() => startOrder({ category: 'cake', variant: 'biscuit', filling: f.id })}>{t(short ? 'nav.order' : 'fillings.order')}</button></div>
  );
}
/** На телефоні обране їде внизу екрана, поки гортаєш список. */
export function Pocket({ f, children }) {
  return <div className="gd-pocket">{children ?? <Photo id={f.id} sizes="120px" />}<Picked f={f} short /></div>;
}

export function Flavours() {
  const { t, x } = useApp(); const f = useFillings(); const [v, setV] = useVariant(); const compact = useNarrow(1100);
  const [id, setId] = useState('orange_in_blueberry'); const pick = cakeFillings.find((c) => c.id === id); const { View, title, lead } = variants[v];
  return (
    <section className={`gd-fl gd-fl--${v}`} id="fillings">
      <div className="gd-choice" role="group" aria-label={x(choose)}><span>{x(choose)}</span>{Object.keys(variants).map((n) => <button key={n} type="button" aria-pressed={n === v} onClick={() => setV(n)}>{n}<span className="gd-choice-name">. {x(variants[n].label)}</span></button>)}</div>
      <div className="gd-fl-head"><h2>{x(title)}</h2><p>{x(lead)}</p></div>
      <div className="gd-filter">
        <input type="search" value={f.query} onChange={(e) => f.setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
        {[null, ...tagOrder].map((g) => <button key={g ?? 'all'} type="button" data-tag={g ?? 'all'} aria-pressed={f.tag === g} onClick={() => f.setTag(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>)}
      </div>
      {!f.list.length && <div className="gd-none"><p>{t('fillings.none')}</p><button type="button" className="gd-btn" onClick={f.reset}>{t('fillings.reset')}</button></div>}
      <View f={f} pick={pick} setId={setId} compact={compact} />
    </section>
  );
}
