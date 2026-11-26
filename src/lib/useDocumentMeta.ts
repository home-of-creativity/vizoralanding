import { useEffect } from 'react';
import type { Dictionary, Locale } from '../i18n/types';
import { SITE_ORIGIN, jsonLd, pageCopy, pageUrl, type GeoPage } from './geoContent';

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selector = hreflang ? `link[rel="${rel}"][hreflang="${hreflang}"]` : `link[rel="${rel}"]:not([hreflang])`;
  let el = document.head.querySelector<HTMLLinkElement>(selector);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    if (hreflang) el.hreflang = hreflang;
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Keeps the visible page's title, canonical URL and JSON-LD aligned with the static document. */
export function useDocumentMeta(locale: Locale, t: Dictionary, page: GeoPage) {
  useEffect(() => {
    const copy = pageCopy(locale, page);
    document.title = copy.title;
    setMeta('meta[name="description"]', 'name', 'description', copy.description);
    setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow, max-image-preview:large');
    setMeta('meta[property="og:title"]', 'property', 'og:title', copy.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', copy.description);
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', t.meta.ogLocale);
    setMeta('meta[property="og:url"]', 'property', 'og:url', pageUrl(locale, page));
    setLink('canonical', pageUrl(locale, page));
    setLink('alternate', pageUrl('ar', page), 'ar');
    setLink('alternate', pageUrl('en', page), 'en');
    setLink('alternate', pageUrl('ar', page), 'x-default');

    let plain = document.head.querySelector<HTMLLinkElement>('link[rel="alternate"][type="text/plain"]');
    if (!plain) {
      plain = document.createElement('link');
      plain.rel = 'alternate';
      plain.type = 'text/plain';
      plain.title = 'LLM-readable site summary';
      document.head.appendChild(plain);
    }
    plain.href = `${SITE_ORIGIN}/llms.txt`;

    let ld = document.getElementById('geo-jsonld');
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'geo-jsonld';
      ld.setAttribute('type', 'application/ld+json');
      document.head.appendChild(ld);
    }
    ld.textContent = jsonLd(locale, page);
  }, [locale, page, t]);
}
