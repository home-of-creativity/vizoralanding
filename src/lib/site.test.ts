import { describe, expect, it } from 'vitest';
import { pageHref, parseRoute } from './site';

describe('parseRoute', () => {
  it('reads the home and account pages in both languages', () => {
    expect(parseRoute('/ar')).toEqual({ locale: 'ar', page: 'home' });
    expect(parseRoute('/ar/')).toEqual({ locale: 'ar', page: 'home' });
    expect(parseRoute('/en')).toEqual({ locale: 'en', page: 'home' });
    expect(parseRoute('/ar/account')).toEqual({ locale: 'ar', page: 'account' });
    expect(parseRoute('/en/account/')).toEqual({ locale: 'en', page: 'account' });
  });

  it('leaves the language unset on the bare paths so the saved language can apply', () => {
    expect(parseRoute('/')).toEqual({ locale: null, page: 'home' });
    expect(parseRoute('/account')).toEqual({ locale: null, page: 'account' });
  });
});

describe('pageHref', () => {
  it('builds a stable path for each public page', () => {
    expect(pageHref('ar', 'home')).toBe('/ar');
    expect(pageHref('en', 'home')).toBe('/en');
    expect(pageHref('ar', 'account')).toBe('/ar/account');
    expect(pageHref('en', 'account')).toBe('/en/account');
  });
});
