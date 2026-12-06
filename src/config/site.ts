/**
 * Centralized Site URL & SEO Integration Configuration.
 * Configure VITE_SITE_URL, VITE_GOOGLE_SITE_VERIFICATION, and VITE_GA4_MEASUREMENT_ID
 * in your Vercel project environment variables.
 */

const DEFAULT_PRODUCTION_URL = 'https://devnovatools.com';

function normalizeBaseUrl(raw?: string): string {
  if (!raw || !raw.trim()) return DEFAULT_PRODUCTION_URL;
  return raw.trim().replace(/\/+$/, '');
}

export const SITE_CONFIG = {
  name: 'DevNovaTools',
  tagline: 'Everything You Need. All in One Place.',
  url: normalizeBaseUrl(import.meta.env.VITE_SITE_URL),
  contactEmail: (import.meta.env.VITE_CONTACT_EMAIL || 'contact@devnovatools.com').trim(),
  defaultTitle: 'DevNovaTools — Powerful Free Online Tools for Everyone',
  defaultDescription:
    'Use 60+ free, browser-private online tools for images, PDFs, text, calculators, developers, SEO, unit converters, dates, colors, and files with no signup.',
  locale: 'en_US',
  googleSiteVerification: (import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim(),
  ga4MeasurementId: (import.meta.env.VITE_GA4_MEASUREMENT_ID || '').trim(),
} as const;

export function buildCanonicalUrl(pathname: string): string {
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (cleanPath === '/') {
    return `${SITE_CONFIG.url}/`;
  }
  return `${SITE_CONFIG.url}${cleanPath.replace(/\/+$/, '')}`;
}
