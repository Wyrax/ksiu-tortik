import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AppProvider } from '../core/AppContext.jsx';
import { LANGS, localize, translate } from '../core/strings.js';
import { designs } from '../designs/registry.js';
import Gallery from './Gallery.jsx';
import './shell.css';

const pages = Object.fromEntries(designs.map((d) => [d.id, lazy(d.load)]));

function readUrl() {
  const q = new URLSearchParams(location.search);
  const design = designs.some((d) => d.id === q.get('design')) ? q.get('design') : designs[0].id;
  const stored = (() => { try { return localStorage.getItem('lang'); } catch { return null; } })();
  const lang = [q.get('lang'), stored].find((l) => LANGS.some((x) => x.code === l)) ?? 'uk';
  return { design, lang };
}

class LoadGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="shell-note" role="alert">{this.props.message}</p> : this.props.children; }
}

export default function App() {
  const [{ design, lang }, setView] = useState(readUrl);
  const [open, setOpen] = useState(true);
  const [all, setAll] = useState(false);
  const tabs = useRef(null);
  const active = designs.find((d) => d.id === design);
  const t = (k, p) => translate(lang, k, p);

  const go = (patch) => {
    const next = { design, lang, ...patch };
    if (next.design === design && next.lang === lang) return;
    const url = `?design=${next.design}&lang=${next.lang}`;
    if (patch.design) { history.pushState(null, '', url); scrollTo({ top: 0, behavior: 'instant' }); } else history.replaceState(null, '', url);
    try { localStorage.setItem('lang', next.lang); } catch { /* приватний режим */ }
    setView(next);
  };

  useEffect(() => {
    const back = () => setView(readUrl());
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${t('brand')}: ${localize(active.name, lang)}`;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', active.bar.bg);
    const row = tabs.current;
    const tab = row?.querySelector('[aria-selected=true]');
    if (tab) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.clientWidth / 2, behavior: 'smooth' });
  }, [design, lang]);

  useEffect(() => {
    const row = tabs.current;
    const wheel = (e) => { if (e.deltaY && row.scrollWidth > row.clientWidth) { e.preventDefault(); row.scrollLeft += e.deltaY; } };
    row?.addEventListener('wheel', wheel, { passive: false });
    return () => row?.removeEventListener('wheel', wheel);
  }, []);

  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = designs.findIndex((d) => d.id === design);
    const next = designs[(i + step + designs.length) % designs.length].id;
    go({ design: next });
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus());
  };

  const Page = pages[design];
  return (
    <AppProvider lang={lang} fonts={active.fonts}>
      <header className={`shell${open ? '' : ' is-closed'}`} style={{ '--bar-bg': active.bar.bg, '--bar-fg': active.bar.fg, '--bar-accent': active.bar.accent }}>
        <button type="button" className="shell-toggle" aria-expanded={open} aria-controls="design-tabs" onClick={() => setOpen(!open)}
          title={t(open ? 'shell.hide' : 'shell.show')} aria-label={t(open ? 'shell.hide' : 'shell.show')}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {open && (
          <button type="button" className="shell-grid" aria-haspopup="dialog" aria-label={t('shell.all')} title={t('shell.all')} onClick={() => setAll(true)}>
            <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true"><path d="M1 1h5v5H1zM8 1h5v5H8zM1 8h5v5H1zM8 8h5v5H8z" fill="currentColor" /></svg><span>{t('shell.allShort')}</span>
          </button>
        )}
        <div className="shell-tabs" id="design-tabs" role="tablist" aria-label={t('shell.designs')} ref={tabs} onKeyDown={onKey} hidden={!open}>
          {designs.map((d, i) => (
            <button key={d.id} id={`tab-${d.id}`} type="button" role="tab" aria-selected={d.id === design} aria-controls="design" tabIndex={d.id === design ? 0 : -1}
              onClick={() => go({ design: d.id })}>
              <span className="shell-dots" aria-hidden="true">{d.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>
              <span>{i + 1}. {localize(d.name, lang)}</span>
            </button>
          ))}
        </div>
        <div className="shell-langs" role="group" aria-label={t('shell.lang')}>
          {LANGS.map((l) => (
            <button key={l.code} type="button" lang={l.code} title={l.name} aria-label={l.name} aria-pressed={l.code === lang} onClick={() => go({ lang: l.code })}>{l.label}</button>
          ))}
        </div>
      </header>
      {all && <Gallery design={design} lang={lang} t={t} onPick={(id) => go({ design: id })} onClose={() => setAll(false)} />}
      {t('shell.draftLang') && <p className="shell-draft">{t('shell.draftLang')}</p>}
      <div id="design" role="tabpanel" aria-labelledby={`tab-${design}`} data-design={design}>
        <LoadGuard key={design} message={t('shell.failed')}>
          <Suspense fallback={<p className="shell-note" role="status">{t('shell.loading')}</p>}><Page /></Suspense>
        </LoadGuard>
      </div>
    </AppProvider>
  );
}
