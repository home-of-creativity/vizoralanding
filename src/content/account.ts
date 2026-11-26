/** Values accepted by the public registration endpoint. Labels live in each locale. */
export const BUSINESS_TYPES = [
  'accounting',
  'finance',
  'retail',
  'wholesale',
  'manufacturing',
  'construction',
  'services',
  'healthcare',
  'education',
  'hospitality',
  'restaurant',
  'hotel',
  'tourism',
  'hospital',
  'real_estate',
  'other',
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const PRIVACY_URL = 'https://vizorabi.com/privacy.html';
