import type { Locale } from '../i18n/types';

export type PublicPage = 'home' | 'account';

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
  return page === 'account' ? `${base}/${locale}/account` : `${base}/${locale}`;
}

/** Locale is null on `/` so the saved or browser language can stay in place. */
export function parseRoute(pathname: string): { locale: Locale | null; page: PublicPage } {
  const path = appPath(pathname);
  const account = path === '/account' || path.endsWith('/account');
  let locale: Locale | null = null;
  if (path === '/en' || path.startsWith('/en/')) locale = 'en';
  else if (path === '/ar' || path.startsWith('/ar/')) locale = 'ar';
  return { locale, page: account ? 'account' : 'home' };
}

export function publicUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
}
