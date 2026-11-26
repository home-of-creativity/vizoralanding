import type { Locale } from '../i18n/types';

export type PublicPage = 'home' | 'account' | 'pricing';

/** Vite base (`/` locally, `/repo/` on a GitHub Pages project site). Always starts with `/`. */
export function siteBase(): string {
  return import.meta.env.BASE_URL.replace(/\/$/, '') || '';
}

/** Path without the Pages prefix, so `/repo/en` is read as `/en`. */
export function appPath(pathname: string): string {
  const base = siteBase();
  let path = pathname.replace(/\/+$/, '') || '/';
  if (base && (path === base || path.startsWith(`${base}/`))) {
    path = path.slice(base.length) || '/';
  }
  return path;
}

export function localeHref(locale: string): string {
  return pageHref(locale, 'home');
}

export function pageHref(locale: string, page: PublicPage): string {
  const base = siteBase();
  return page === 'home' ? `${base}/${locale}` : `${base}/${locale}/${page}`;
}

/** Locale is null on `/` so the saved or browser language can stay in place. */
export function parseRoute(pathname: string): { locale: Locale | null; page: PublicPage } {
  const path = appPath(pathname);
  const page: PublicPage =
    path === '/pricing' || path.endsWith('/pricing') ? 'pricing' : path === '/account' || path.endsWith('/account') ? 'account' : 'home';
  let locale: Locale | null = null;
  if (path === '/en' || path.startsWith('/en/')) locale = 'en';
  else if (path === '/ar' || path.startsWith('/ar/')) locale = 'ar';
  return { locale, page };
}

export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
