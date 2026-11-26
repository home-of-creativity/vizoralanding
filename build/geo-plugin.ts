import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import type { Locale } from '../src/i18n/types';
import { llmsFullTxt, llmsTxt, renderDocument, robotsTxt, sitemapXml, type GeoPage } from '../src/lib/geoContent';

interface Target {
  locale: Locale;
  page: GeoPage;
  files: string[];
}

const TARGETS: Target[] = [
  { locale: 'ar', page: 'home', files: ['index.html', 'ar.html', 'ar/index.html'] },
  { locale: 'en', page: 'home', files: ['en.html', 'en/index.html'] },
  { locale: 'ar', page: 'account', files: ['account.html', 'account/index.html', 'ar/account.html', 'ar/account/index.html'] },
  { locale: 'en', page: 'account', files: ['en/account.html', 'en/account/index.html'] },
];

function parseRequest(raw: string, base: string): { locale: Locale; page: GeoPage } {
  let urlPath = raw.split('?')[0]?.split('#')[0] ?? '/';
  const prefix = base.replace(/\/$/, '');
  if (prefix && (urlPath === prefix || urlPath.startsWith(`${prefix}/`))) urlPath = urlPath.slice(prefix.length) || '/';
  urlPath = urlPath.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const account = urlPath === '/account' || urlPath.endsWith('/account');
  const locale: Locale = urlPath === '/en' || urlPath.startsWith('/en/') ? 'en' : 'ar';
  return { locale, page: account ? 'account' : 'home' };
}

function textFile(url: string): { type: string; body: string } | null {
  if (url === '/robots.txt') return { type: 'text/plain; charset=utf-8', body: robotsTxt() };
  if (url === '/llms.txt') return { type: 'text/plain; charset=utf-8', body: llmsTxt() };
  if (url === '/llms-full.txt') return { type: 'text/plain; charset=utf-8', body: llmsFullTxt() };
  if (url === '/sitemap.xml') return { type: 'application/xml; charset=utf-8', body: sitemapXml(new Date().toISOString().slice(0, 10)) };
  return null;
}

/** Writes a crawlable HTML document for every public URL, plus llms.txt and the sitemap. */
export function geoPlugin(): Plugin {
  let outDir = 'dist';
  let root = process.cwd();
  let base = '/';
  return {
    name: 'vizora-geo',
    configResolved(config) {
      outDir = config.build.outDir;
      root = config.root;
      base = config.base;
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!ctx.server) return html;
        const parsed = parseRequest(ctx.originalUrl ?? '/', base);
        return renderDocument(html, parsed.locale, parsed.page);
      },
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = textFile((req.url ?? '').split('?')[0] ?? '');
        if (!file) {
          next();
          return;
        }
        res.statusCode = 200;
        res.setHeader('Content-Type', file.type);
        res.setHeader('Cache-Control', 'no-store');
        res.end(file.body);
      });
    },
    closeBundle() {
      const dir = path.resolve(root, outDir);
      const indexPath = path.join(dir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf8');
      if (!template.includes('<!--vz:head:start-->')) return;
      for (const target of TARGETS) {
        const html = renderDocument(template, target.locale, target.page);
        for (const file of target.files) {
          const dest = path.join(dir, file);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.writeFileSync(dest, html);
        }
      }
      const day = new Date().toISOString().slice(0, 10);
      fs.writeFileSync(path.join(dir, 'robots.txt'), robotsTxt());
      fs.writeFileSync(path.join(dir, 'llms.txt'), llmsTxt());
      fs.writeFileSync(path.join(dir, 'llms-full.txt'), llmsFullTxt());
      fs.writeFileSync(path.join(dir, 'sitemap.xml'), sitemapXml(day));
    },
  };
}
