import { CLIENTS, CONTACT, FOUNDED_YEAR } from '../content/company';
import { PRICING, usd } from '../content/pricing';
import ar from '../i18n/locales/ar';
import en from '../i18n/locales/en';
import type { Dictionary, Locale } from '../i18n/types';

/** Public origin used in canonical URLs, the sitemap and llms.txt. */
export const SITE_ORIGIN = 'https://vizorabi.com';

export type GeoPage = 'home' | 'account' | 'pricing';

const COPY: Record<Locale, Dictionary> = { ar, en };

export function pagePath(locale: Locale, page: GeoPage): string {
  return page === 'home' ? `/${locale}` : `/${locale}/${page}`;
}

export function pageUrl(locale: Locale, page: GeoPage): string {
  return `${SITE_ORIGIN}${pagePath(locale, page)}`;
}

export function pageCopy(locale: Locale, page: GeoPage): { title: string; description: string } {
  const t = COPY[locale];
  if (page === 'account') return { title: t.account.metaTitle, description: t.account.metaDescription };
  if (page === 'pricing') return { title: t.pricing.metaTitle, description: t.pricing.metaDescription };
  return { title: t.meta.title, description: t.meta.description };
}

function esc(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function paragraphs(items: string[]): string {
  return items.map((item) => `<p>${esc(item)}</p>`).join('');
}

function homeArticle(locale: Locale): string {
  const t = COPY[locale];
  const services = t.services.items
    .map((item) => `<li><strong>${esc(item.title)}</strong>: ${esc(item.description)}</li>`)
    .join('');
  const achievements = t.achievements.items.map((item) => `<li>${esc(item)}</li>`).join('');
  const why = t.why.items.map((item) => `<li><strong>${esc(item.title)}</strong>: ${esc(item.description)}</li>`).join('');
  const clients = CLIENTS.map((name) => `<li>${esc(name)}</li>`).join('');
  const faq = t.faq.items.map((item) => `<h3>${esc(item.question)}</h3><p>${esc(item.answer)}</p>`).join('');
  const account = pageUrl(locale, 'account');
  const pricing = pageUrl(locale, 'pricing');
  const other = pageUrl(locale === 'ar' ? 'en' : 'ar', 'home');

  return `<article class="crawl" lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<h1>${esc(t.meta.title)}</h1>
<p>${esc(t.meta.description)}</p>
<h2>${esc(t.about.title)}</h2>
${paragraphs(t.about.paragraphs)}
<p>${esc(t.about.foundedLabel)}: ${FOUNDED_YEAR}. ${esc(t.about.incubatedLabel)}: ${t.about.incubators.map(esc).join(', ')}.</p>
<h2>${esc(t.vision.title)}</h2>
${paragraphs(t.vision.items)}
<h2>${esc(t.objectives.title)}</h2>
${paragraphs(t.objectives.items)}
<h2>${esc(t.mission.title)}</h2>
${paragraphs(t.mission.paragraphs)}
<h2>${esc(t.services.title)}</h2>
<ul>${services}</ul>
<h2>${esc(t.pricing.title)}</h2>
<p><strong>${esc(t.pricing.plan)}</strong>. ${esc(t.pricing.lead)}</p>
<ul>
<li>${esc(t.pricing.monthlyLabel)}: ${usd(PRICING.monthly)}</li>
<li>${esc(t.pricing.annualLabel)}: ${usd(PRICING.annualMonthly)} (${esc(t.pricing.annualNote)}, ${esc(t.pricing.yearlyLabel)} ${usd(PRICING.annualYearly)}, ${PRICING.savingsPercent}%)</li>
<li>${esc(t.pricing.seatLabel)}: ${usd(PRICING.seatMonthly)}</li>
</ul>
<p><a href="${esc(pricing)}">${esc(t.pricing.nav)}</a></p>
<h2>${esc(t.achievements.title)}</h2>
<ul>${achievements}</ul>
<h2>${esc(t.why.title)}</h2>
<ul>${why}</ul>
<h2>${esc(t.clients.title)}</h2>
<ul lang="en" dir="ltr">${clients}</ul>
<h2>${esc(t.faq.title)}</h2>
${faq}
<h2>${esc(t.contact.title)}</h2>
<p>${esc(t.contact.labels.phone)}: <a href="tel:${esc(CONTACT.phone.replace(/\s/g, ''))}" dir="ltr">${esc(CONTACT.phone)}</a><br />
${esc(t.contact.labels.email)}: <a href="mailto:${esc(CONTACT.email)}" dir="ltr">${esc(CONTACT.email)}</a><br />
${esc(t.contact.labels.location)}: ${esc(t.contact.location)}</p>
<p><a href="${esc(account)}">${esc(t.account.nav)}</a> · <a href="${esc(pricing)}">${esc(t.pricing.nav)}</a> · <a href="${esc(other)}" hreflang="${locale === 'ar' ? 'en' : 'ar'}" lang="${locale === 'ar' ? 'en' : 'ar'}">${locale === 'ar' ? 'English' : 'العربية'}</a></p>
</article>`;
}

function accountArticle(locale: Locale): string {
  const t = COPY[locale];
  const steps = t.account.steps.map((step) => `<li>${esc(step)}</li>`).join('');
  const types = Object.values(t.account.types).map((label) => `<li>${esc(label)}</li>`).join('');
  const home = pageUrl(locale, 'home');

  return `<article class="crawl" lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<h1>${esc(t.account.title)}</h1>
<p>${esc(t.account.lead)}</p>
<h2>${esc(t.account.stepsTitle)}</h2>
<ol>${steps}</ol>
<h2>${esc(t.account.businessType)}</h2>
<ul>${types}</ul>
<p>${esc(t.account.privacyBefore.trim())} <a href="https://vizorabi.com/privacy.html">${esc(t.account.privacyLink)}</a>${esc(t.account.privacyAfter)}</p>
<p><a href="${esc(home)}">${esc(t.nav.home)}</a></p>
</article>`;
}

function pricingArticle(locale: Locale): string {
  const t = COPY[locale];
  const features = t.pricing.features.map((item) => `<li>${esc(item)}</li>`).join('');
  const home = pageUrl(locale, 'home');
  const account = pageUrl(locale, 'account');

  return `<article class="crawl" lang="${locale}" dir="${locale === 'ar' ? 'rtl' : 'ltr'}">
<h1>${esc(t.pricing.title)}</h1>
<p>${esc(t.pricing.lead)}</p>
<h2>${esc(t.pricing.plan)}</h2>
<ul>
<li>${esc(t.pricing.monthlyLabel)}: ${usd(PRICING.monthly)}</li>
<li>${esc(t.pricing.annualLabel)}: ${usd(PRICING.annualMonthly)} (${esc(t.pricing.annualNote)})</li>
<li>${esc(t.pricing.yearlyLabel)}: ${usd(PRICING.annualYearly)}</li>
<li>${esc(t.pricing.seatLabel)}: ${usd(PRICING.seatMonthly)}</li>
</ul>
<ul>${features}</ul>
<p>${esc(t.pricing.paymentNote)} <a href="tel:${esc(CONTACT.phone.replace(/\s/g, ''))}" dir="ltr">${esc(CONTACT.phone)}</a> · <a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a></p>
<p><a href="${esc(PRICING.trialUrl)}">${esc(t.pricing.trial)}</a></p>
<p><a href="${esc(home)}">${esc(t.nav.home)}</a> · <a href="${esc(account)}">${esc(t.account.nav)}</a></p>
</article>`;
}

export function crawlArticle(locale: Locale, page: GeoPage): string {
  if (page === 'account') return accountArticle(locale);
  if (page === 'pricing') return pricingArticle(locale);
  return homeArticle(locale);
}

export function jsonLd(locale: Locale, page: GeoPage): string {
  const t = COPY[locale];
  const copy = pageCopy(locale, page);
  const url = pageUrl(locale, page);
  const home = pageUrl(locale, 'home');
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: 'VIZORA',
      alternateName: ['فيزورا', 'Vizora'],
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/images/vizora-mock.svg`,
      image: `${SITE_ORIGIN}/images/office-dashboard-day.webp`,
      description: COPY.ar.meta.description,
      foundingDate: String(FOUNDED_YEAR),
      email: CONTACT.email,
      telephone: CONTACT.phone,
      sameAs: [CONTACT.facebook, CONTACT.instagram],
      address: { '@type': 'PostalAddress', addressLocality: 'Damascus', addressCountry: 'SY' },
      areaServed: 'SY',
      knowsLanguage: ['ar', 'en'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      name: 'VIZORA',
      url: pageUrl('ar', 'home'),
      inLanguage: ['ar', 'en'],
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: copy.title,
      description: copy.description,
      inLanguage: locale,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      about: { '@id': `${SITE_ORIGIN}/#organization` },
      primaryImageOfPage: `${SITE_ORIGIN}/images/office-dashboard-day.webp`,
    },
  ];

  if (page === 'home') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      url,
      inLanguage: locale,
      mainEntity: t.faq.items.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  } else {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.nav.home, item: home },
        { '@type': 'ListItem', position: 2, name: page === 'pricing' ? t.pricing.nav : t.account.nav, item: url },
      ],
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
}

export function headBlock(locale: Locale, page: GeoPage): string {
  const t = COPY[locale];
  const copy = pageCopy(locale, page);
  const url = pageUrl(locale, page);
  const image = `${SITE_ORIGIN}/images/office-dashboard-day.webp`;
  return [
    `<title>${esc(copy.title)}</title>`,
    `<meta name="description" content="${esc(copy.description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<link rel="alternate" hreflang="ar" href="${esc(pageUrl('ar', page))}" />`,
    `<link rel="alternate" hreflang="en" href="${esc(pageUrl('en', page))}" />`,
    `<link rel="alternate" hreflang="x-default" href="${esc(pageUrl('ar', page))}" />`,
    `<link rel="alternate" type="text/plain" href="${SITE_ORIGIN}/llms.txt" title="LLM-readable site summary" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="VIZORA" />`,
    `<meta property="og:title" content="${esc(copy.title)}" />`,
    `<meta property="og:description" content="${esc(copy.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:locale" content="${esc(t.meta.ogLocale)}" />`,
    `<meta property="og:locale:alternate" content="${locale === 'ar' ? 'en_US' : 'ar_SY'}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${jsonLd(locale, page)}</script>`,
  ].join('\n');
}

function pagePlain(locale: Locale, page: GeoPage): string {
  const t = COPY[locale];
  const copy = pageCopy(locale, page);
  const lines = [`# ${copy.title}`, '', copy.description, '', `URL: ${pageUrl(locale, page)}`, ''];
  if (page === 'home') {
    lines.push(`## ${t.about.title}`, ...t.about.paragraphs, '', `## ${t.services.title}`);
    for (const item of t.services.items) lines.push(`- ${item.title}: ${item.description}`);
    lines.push('', `## ${t.achievements.title}`, ...t.achievements.items.map((item) => `- ${item}`));
    lines.push('', `## ${t.why.title}`);
    for (const item of t.why.items) lines.push(`- ${item.title}: ${item.description}`);
    lines.push('', `## ${t.clients.title}`, ...CLIENTS.map((name) => `- ${name}`));
    lines.push('', `## ${t.faq.title}`);
    for (const item of t.faq.items) lines.push(`### ${item.question}`, item.answer, '');
    lines.push(
      `## ${t.contact.title}`,
      `${t.contact.labels.phone}: ${CONTACT.phone}`,
      `${t.contact.labels.email}: ${CONTACT.email}`,
      `${t.contact.labels.location}: ${t.contact.location}`,
      `${t.account.nav}: ${pageUrl(locale, 'account')}`,
    );
  } else {
    lines.push(t.account.lead, '', `## ${t.account.stepsTitle}`, ...t.account.steps.map((step) => `- ${step}`));
    lines.push('', `## ${t.account.businessType}`, ...Object.values(t.account.types).map((label) => `- ${label}`));
    lines.push('', `${t.nav.home}: ${pageUrl(locale, 'home')}`);
  }
  return lines.join('\n');
}

export function llmsTxt(): string {
  const pages: GeoPage[] = ['home', 'account'];
  const locales: Locale[] = ['ar', 'en'];
  const links = locales.flatMap((locale) =>
    pages.map((page) => {
      const copy = pageCopy(locale, page);
      return `- [${copy.title}](${pageUrl(locale, page)}): ${copy.description}`;
    }),
  );
  return [
    '# VIZORA',
    '',
    `> ${COPY.en.meta.description}`,
    '',
    `${COPY.ar.meta.description}`,
    '',
    'VIZORA was founded in Damascus, Syria in 2019. It reads an Excel or CSV file, checks the columns, and builds dashboards and reports from the columns that exist in the file. File data stays inside the company account and is not sold.',
    '',
    '## Pages',
    '',
    ...links,
    '',
    '## Full text',
    '',
    `- [Arabic and English full text of every public page](${SITE_ORIGIN}/llms-full.txt)`,
    '',
    '## Contact',
    '',
    `- Email: ${CONTACT.email}`,
    `- Phone: ${CONTACT.phone}`,
    `- Location: Damascus, Syria`,
    `- Facebook: ${CONTACT.facebook}`,
    `- Instagram: ${CONTACT.instagram}`,
    `- Privacy policy: https://vizorabi.com/privacy.html`,
    '',
  ].join('\n');
}

export function llmsFullTxt(): string {
  const pages: GeoPage[] = ['home', 'account'];
  const locales: Locale[] = ['ar', 'en'];
  return locales.flatMap((locale) => pages.map((page) => pagePlain(locale, page))).join('\n\n---\n\n') + '\n';
}

export function robotsTxt(): string {
  const bots = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'Google-Extended', 'PerplexityBot', 'ClaudeBot', 'anthropic-ai', 'Applebot-Extended', 'cohere-ai'];
  return [
    '# Public pages of VIZORA. Machine-readable summary: https://vizorabi.com/llms.txt',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    ...bots.flatMap((bot) => ['User-agent: ' + bot, 'Allow: /', '']),
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemapXml(lastmod: string): string {
  const pages: GeoPage[] = ['home', 'account'];
  const urls = pages.flatMap((page) =>
    (['ar', 'en'] as Locale[]).map((locale) => {
      const loc = pageUrl(locale, page);
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        `    <xhtml:link rel="alternate" hreflang="ar" href="${pageUrl('ar', page)}" />`,
        `    <xhtml:link rel="alternate" hreflang="en" href="${pageUrl('en', page)}" />`,
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${pageUrl('ar', page)}" />`,
        '  </url>',
      ].join('\n');
    }),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function renderDocument(html: string, locale: Locale, page: GeoPage): string {
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const head = headBlock(locale, page);
  const crawl = crawlArticle(locale, page);
  return html
    .replace(/<html\b[^>]*>/, () => `<html lang="${locale}" dir="${dir}">`)
    .replace(/<!--vz:head:start-->[\s\S]*?<!--vz:head:end-->/, () => `<!--vz:head:start-->\n${head}\n<!--vz:head:end-->`)
    .replace(/<!--vz:crawl:start-->[\s\S]*?<!--vz:crawl:end-->/, () => `<!--vz:crawl:start-->\n${crawl}\n<!--vz:crawl:end-->`);
}
