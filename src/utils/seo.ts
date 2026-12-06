import { buildCanonicalUrl, SITE_CONFIG } from '../config/site';
import { CategoryId, ThemeMode } from '../types/tools';

export interface PageSeoMetadata {
  title: string;
  description: string;
  pathname: string;
  robots?: 'index, follow' | 'noindex, follow';
  ogType?: 'website' | 'article';
  structuredData?: Record<string, unknown>[];
}

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(schemas: Record<string, unknown>[]): void {
  const scriptId = 'devnovatools-structured-data';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;

  if (schemas.length === 0) {
    script?.remove();
    return;
  }

  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemas,
  });
}

export function updateThemeColorMeta(theme: ThemeMode): void {
  upsertMeta('name', 'theme-color', theme === 'dark' ? '#070B18' : '#F8FAFC');
}

export function getSoftwareApplicationCategory(category: CategoryId): string {
  switch (category) {
    case 'image-tools':
      return 'MultimediaApplication';
    case 'pdf-tools':
      return 'BusinessApplication';
    case 'calculators':
      return 'FinanceApplication';
    case 'developer-tools':
    case 'seo-tools':
      return 'DeveloperApplication';
    case 'color-tools':
      return 'DesignApplication';
    default:
      return 'UtilitiesApplication';
  }
}

export function applyPageSeo(meta: PageSeoMetadata): void {
  const canonicalUrl = buildCanonicalUrl(meta.pathname);
  const robotsValue = meta.robots ?? 'index, follow';

  document.title = meta.title;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', meta.description);
  upsertMeta('name', 'robots', robotsValue);

  // Open Graph metadata
  upsertMeta('property', 'og:type', meta.ogType ?? 'website');
  upsertMeta('property', 'og:site_name', SITE_CONFIG.name);
  upsertMeta('property', 'og:locale', SITE_CONFIG.locale);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);

  // Twitter Card metadata
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);

  // Structured data JSON-LD
  upsertJsonLd(meta.structuredData ?? []);
}

let googleIntegrationsInitialized = false;

/**
 * Injects Google Search Console verification tag and GA4 gtag script ONLY
 * when real IDs are provided via environment variables.
 */
export function initializeGoogleIntegrations(): void {
  if (googleIntegrationsInitialized) return;
  googleIntegrationsInitialized = true;

  if (SITE_CONFIG.googleSiteVerification) {
    upsertMeta('name', 'google-site-verification', SITE_CONFIG.googleSiteVerification);
  }

  const gaId = SITE_CONFIG.ga4MeasurementId;
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    const existing = document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`);
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);

      const inline = document.createElement('script');
      inline.textContent = `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}', { anonymize_ip: true });`;
      document.head.appendChild(inline);
    }
  }
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${SITE_CONFIG.url}/#organization`,
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    description: SITE_CONFIG.defaultDescription,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE_CONFIG.contactEmail,
      availableLanguage: ['English'],
    },
  };
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_CONFIG.url}/#website`,
    name: SITE_CONFIG.name,
    url: `${SITE_CONFIG.url}/`,
    inLanguage: 'en',
    description: SITE_CONFIG.defaultDescription,
    publisher: { '@id': `${SITE_CONFIG.url}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_CONFIG.url}/tools?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbSchema(
  items: Array<{ name: string; pathname: string }>
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.pathname),
    })),
  };
}
