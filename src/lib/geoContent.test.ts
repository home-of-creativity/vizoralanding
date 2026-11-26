import { describe, expect, it } from 'vitest';
import ar from '../i18n/locales/ar';
import en from '../i18n/locales/en';
import { jsonLd, llmsFullTxt, llmsTxt, pageUrl, renderDocument, robotsTxt, sitemapXml, type GeoPage } from './geoContent';
import type { Locale } from '../i18n/types';

const TEMPLATE = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<!--vz:head:start-->
<title>old</title>
<!--vz:head:end-->
</head>
<body>
<!--vz:crawl:start-->
<p>old</p>
<!--vz:crawl:end-->
<script type="module" src="/src/main.tsx"></script>
</body></html>`;

const PAGES: GeoPage[] = ['home', 'account'];
const LOCALES: Locale[] = ['ar', 'en'];

describe('static documents', () => {
  it.each(LOCALES.flatMap((locale) => PAGES.map((page) => [locale, page] as const)))(
    'publishes a crawlable %s %s page with its own title and canonical URL',
    (locale, page) => {
      const copy = page === 'account' ? (locale === 'ar' ? ar.account : en.account) : null;
      const title = copy ? copy.metaTitle : (locale === 'ar' ? ar : en).meta.title;
      const html = renderDocument(TEMPLATE, locale, page);
      expect(html).toContain(`<html lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">`);
      expect(html).toContain(`<title>${title}</title>`);
      expect(html).toContain(`<link rel="canonical" href="${pageUrl(locale, page)}" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="ar" href="${pageUrl('ar', page)}" />`);
      expect(html).toContain(`<link rel="alternate" hreflang="en" href="${pageUrl('en', page)}" />`);
      expect(html).toContain('href="https://vizorabi.com/llms.txt"');
      expect(html).toContain('<h1>');
      expect(html).not.toContain('<title>old</title>');
      expect(html).not.toContain('<p>old</p>');
      expect(html).toContain('<script type="module" src="/src/main.tsx"></script>');
    },
  );

  it('puts the services, questions, and account link in the home text', () => {
    const html = renderDocument(TEMPLATE, 'ar', 'home');
    expect(html).toContain(ar.services.items[0].title);
    expect(html).toContain(ar.faq.items[0].question);
    expect(html).toContain(ar.faq.items[0].answer);
    expect(html).toContain(`href="${pageUrl('ar', 'account')}"`);
  });

  it('puts the request steps in the account text', () => {
    const html = renderDocument(TEMPLATE, 'en', 'account');
    for (const step of en.account.steps) expect(html).toContain(step);
    expect(html).toContain('https://vizorabi.com/privacy.html');
  });
});

describe('structured data', () => {
  it('describes the organization and the home questions', () => {
    const graph = JSON.parse(jsonLd('ar', 'home'))['@graph'] as { '@type': string; mainEntity?: unknown[] }[];
    expect(graph.map((node) => node['@type'])).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'WebPage', 'FAQPage']));
    const faq = graph.find((node) => node['@type'] === 'FAQPage');
    expect(faq?.mainEntity).toHaveLength(ar.faq.items.length);
  });

  it('describes the account page with a breadcrumb and without repeating the home questions', () => {
    const graph = JSON.parse(jsonLd('en', 'account'))['@graph'] as { '@type': string }[];
    const types = graph.map((node) => node['@type']);
    expect(types).toContain('BreadcrumbList');
    expect(types).not.toContain('FAQPage');
  });
});

describe('files an assistant can fetch directly', () => {
  it('lists every public page and the full text', () => {
    const summary = llmsTxt();
    for (const locale of LOCALES) {
      for (const page of PAGES) expect(summary).toContain(pageUrl(locale, page));
    }
    expect(summary).toContain('https://vizorabi.com/llms-full.txt');
    const full = llmsFullTxt();
    expect(full).toContain(ar.meta.title);
    expect(full).toContain(en.account.metaTitle);
    expect(full).toContain(ar.account.lead);
  });

  it('allows assistant crawlers and lists four sitemap URLs', () => {
    const robots = robotsTxt();
    for (const bot of ['GPTBot', 'ChatGPT-User', 'Google-Extended', 'PerplexityBot', 'ClaudeBot']) {
      expect(robots).toContain(`User-agent: ${bot}`);
      expect(robots).toContain('Allow: /');
    }
    expect(robots).toContain('Sitemap: https://vizorabi.com/sitemap.xml');
    const xml = sitemapXml('2026-11-26');
    const locs = xml.match(/<loc>/g) ?? [];
    expect(locs).toHaveLength(4);
    expect(xml).toContain('<lastmod>2026-11-26</lastmod>');
    expect(xml).toContain(pageUrl('en', 'account'));
  });
});
