import { tagOrder } from './catalog.js';
import { useApp } from './AppContext.jsx';

/** Пошук і смакові групи над каталогом. f — результат useFillings(). */
export function Filter({ f, className, tagStyle }) {
  const { t } = useApp();
  return (
    <div className={className}>
      <input type="search" value={f.query} onChange={(e) => f.setQuery(e.target.value)} placeholder={t('fillings.search')} aria-label={t('fillings.search')} />
      {[null, ...tagOrder].map((g) => (
        <button key={g ?? 'all'} type="button" aria-pressed={f.tag === g} onClick={() => f.setTag(g)} style={tagStyle?.(g)}>{g ? t(`tag.${g}`) : t('fillings.all')}</button>
      ))}
    </div>
  );
}

/** Коли пошук нічого не знайшов. */
export function NothingFound({ f, className, button }) {
  const { t } = useApp();
  if (f.list.length) return null;
  return <div className={className}><p>{t('fillings.none')}</p><button type="button" className={button} onClick={f.reset}>{t('fillings.reset')}</button></div>;
}

/** Версія, а під нею шрифти макета: де стоїть, назва й зразок самим шрифтом. Список потрібен, доки обирають дизайн. */
export function VersionNote({ as: Tag = 'p', className }) {
  const { t, fonts } = useApp();
  const where = (roles) => { const s = roles.map((r) => t(`font.${r}`)).join(', '); return s[0].toUpperCase() + s.slice(1); };
  return (
    <>
      <Tag className={className}>{t('footer.version', { v: __VERSION__ })}</Tag>
      <Tag className="font-note">{Object.entries(fonts).map(([name, roles]) => <span key={name}>{where(roles)}: <b>{name}</b> <i aria-hidden="true" style={{ fontFamily: `'${name} Variable', '${name}'`, fontWeight: roles[0] === 'head' ? 800 : 400 }}>{t('font.sample')}</i></span>)}</Tag>
    </>
  );
}
