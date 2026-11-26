import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '../lib/motion';
import { pageHref, parseRoute, type PublicPage } from '../lib/site';
import ar from './locales/ar';
import en from './locales/en';
import type { Dictionary, Locale } from './types';

const STORAGE_KEY = 'vizora.locale';
const FADE_MS = 200;
const dictionaries: Record<Locale, Dictionary> = { ar, en };

interface LocaleValue {
  locale: Locale;
  dir: 'rtl' | 'ltr';
  t: Dictionary;
  page: PublicPage;
  switching: boolean;
  switchLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleValue | null>(null);

/** The inline script in index.html already resolved path → storage → browser → Arabic. */
function initialLocale(): Locale {
  return document.documentElement.lang === 'en' ? 'en' : 'ar';
}

/** Section closest to the top of the viewport, so the reader stays in place across a language switch. */
function currentAnchor() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
  let anchor: HTMLElement | null = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 120) anchor = section;
  }
  return anchor ? { id: anchor.id, top: anchor.getBoundingClientRect().top } : null;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [page, setPage] = useState<PublicPage>(() => parseRoute(location.pathname).page);
  const [switching, setSwitching] = useState(false);
  const anchorRef = useRef<{ id: string; top: number } | null>(null);
  const busy = useRef(false);

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = locale === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      /* storage unavailable */
    }
    const anchor = anchorRef.current;
    anchorRef.current = null;
    if (anchor) {
      const el = document.getElementById(anchor.id);
      if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - anchor.top, behavior: 'instant' });
    }
  }, [locale]);

  useEffect(() => {
    const parsed = parseRoute(location.pathname);
    if (parsed.locale !== locale) {
      history.replaceState(null, '', `${pageHref(locale, parsed.page)}${location.hash}`);
    }
    const onPop = () => {
      const next = parseRoute(location.pathname);
      if (next.locale) setLocale(next.locale);
      setPage(next.page);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const switchLocale = useCallback(
    (next: Locale) => {
      if (next === locale || busy.current) return;
      const commit = () => {
        anchorRef.current = currentAnchor();
        history.pushState(null, '', `${pageHref(next, page)}${location.hash}`);
        setLocale(next);
      };
      if (prefersReducedMotion()) {
        commit();
        return;
      }
      busy.current = true;
      setSwitching(true);
      window.setTimeout(() => {
        commit();
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setSwitching(false);
            busy.current = false;
          }),
        );
      }, FADE_MS);
    },
    [locale, page],
  );

  const value = useMemo<LocaleValue>(
    () => ({ locale, dir: locale === 'ar' ? 'rtl' : 'ltr', t: dictionaries[locale], page, switching, switchLocale }),
    [locale, page, switching, switchLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
