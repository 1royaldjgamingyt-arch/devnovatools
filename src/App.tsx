import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CategoryCard } from './components/CategoryCard';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PageFallbackSkeleton } from './components/LoadingSkeletons';
import { RecentlyAddedSection } from './components/RecentlyAddedSection';
import { ToolCard } from './components/ToolCard';
import { WhyDevNovaSection } from './components/WhyDevNovaSection';
import { buildCanonicalUrl, SITE_CONFIG } from './config/site';
import { CATEGORY_MAP, TOOL_CATEGORIES } from './data/categories';
import { FAQ_ITEMS } from './data/siteContent';
import { getPopularTools, getRecentlyAddedTools, getToolBySlug } from './data/toolsRegistry';
import { CategoryId, InfoPageSlug, RouteView, ThemeMode } from './types/tools';
import {
  applyPageSeo,
  buildBreadcrumbSchema,
  buildOrganizationSchema,
  buildWebSiteSchema,
  getSoftwareApplicationCategory,
  initializeGoogleIntegrations,
  updateThemeColorMeta,
} from './utils/seo';

// Lazy-loaded routes & overlays to keep initial bundle lean and avoid layout shifts
const AllToolsPage = lazy(() =>
  import('./pages/AllToolsPage').then((m) => ({ default: m.AllToolsPage }))
);
const CategoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryPage }))
);
const ToolDetailPage = lazy(() =>
  import('./pages/ToolDetailPage').then((m) => ({ default: m.ToolDetailPage }))
);
const InfoPage = lazy(() =>
  import('./pages/InfoPage').then((m) => ({ default: m.InfoPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);

const THEME_STORAGE_KEY = 'devnovatools-theme';

function parseLocationToRoute(): RouteView {
  const { pathname, search, hash } = window.location;

  // Support legacy hash routes seamlessly (e.g. #/tool/json-formatter)
  let effectivePath = pathname;
  if ((pathname === '/' || pathname === '') && hash.startsWith('#/')) {
    effectivePath = hash.slice(1).split('?')[0];
  }

  const normalized = effectivePath.replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') {
    return { type: 'home' };
  }

  const parts = normalized.split('/').filter(Boolean);
  const searchParams = new URLSearchParams(search);

  if (parts.length === 1 && parts[0] === 'tools') {
    const q = searchParams.get('q') ?? undefined;
    return { type: 'all-tools', initialQuery: q };
  }

  if (parts.length === 2 && parts[0] === 'category') {
    if (CATEGORY_MAP[parts[1]]) {
      return { type: 'category', slug: parts[1] as CategoryId };
    }
    return { type: 'not-found', attemptedPath: normalized };
  }

  if (parts.length === 2 && parts[0] === 'tool') {
    if (getToolBySlug(parts[1])) {
      return { type: 'tool', slug: parts[1] };
    }
    return { type: 'not-found', attemptedPath: normalized };
  }

  if (parts.length === 1 && parts[0] === 'cookies') {
    return { type: 'page', slug: 'cookie-policy' };
  }

  if (
    parts.length === 1 &&
    (parts[0] === 'about' ||
      parts[0] === 'contact' ||
      parts[0] === 'privacy' ||
      parts[0] === 'terms' ||
      parts[0] === 'disclaimer' ||
      parts[0] === 'cookie-policy')
  ) {
    return { type: 'page', slug: parts[0] };
  }

  return { type: 'not-found', attemptedPath: normalized };
}

function routeToPathname(route: RouteView): string {
  switch (route.type) {
    case 'home':
      return '/';
    case 'all-tools':
      return '/tools';
    case 'category':
      return `/category/${route.slug}`;
    case 'tool':
      return `/tool/${route.slug}`;
    case 'page':
      return `/${route.slug}`;
    case 'not-found':
      return route.attemptedPath || '/404';
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage restrictions
    }
    return 'dark';
  });

  const [route, setRoute] = useState<RouteView>(() => parseLocationToRoute());
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  // Initialize optional Google Search Console / GA4 integrations once if configured via env
  useEffect(() => {
    initializeGoogleIntegrations();
  }, []);

  // Sync theme to document root, mobile theme-color meta, & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    updateThemeColorMeta(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  // Listen for browser back/forward navigation (History API + legacy hashchange)
  useEffect(() => {
    const onLocationChange = () => {
      setRoute(parseLocationToRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dynamic SEO metadata, canonical URL, and Schema.org JSON-LD per route
  useEffect(() => {
    let cancelled = false;
    const pathname = routeToPathname(route);

    if (route.type === 'home') {
      applyPageSeo({
        title: SITE_CONFIG.defaultTitle,
        description: SITE_CONFIG.defaultDescription,
        pathname: '/',
        structuredData: [
          buildOrganizationSchema(),
          buildWebSiteSchema(),
          {
            '@type': 'FAQPage',
            mainEntity: FAQ_ITEMS.map((item) => ({
              '@type': 'Question',
              name: item.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
              },
            })),
          },
        ],
      });
      return;
    }

    if (route.type === 'all-tools') {
      const hasSearchQuery = Boolean(route.initialQuery?.trim());
      applyPageSeo({
        title: hasSearchQuery
          ? `Search: ${route.initialQuery?.trim()} — DevNovaTools`
          : 'All Free Online Tools Directory — DevNovaTools',
        description:
          'Browse 60+ free browser-private tools on DevNovaTools across images, PDFs, text, calculators, developer utilities, SEO, converters, dates, colors, and files.',
        pathname: '/tools',
        robots: hasSearchQuery ? 'noindex, follow' : 'index, follow',
        structuredData: [
          buildOrganizationSchema(),
          buildBreadcrumbSchema([
            { name: 'Home', pathname: '/' },
            { name: 'All Tools', pathname: '/tools' },
          ]),
        ],
      });
      return;
    }

    if (route.type === 'category') {
      const cat = CATEGORY_MAP[route.slug];
      if (cat) {
        applyPageSeo({
          title: `${cat.name} — Free Online Tools | DevNovaTools`,
          description: `${cat.description} Free, browser-private utilities with no signup or watermarks.`,
          pathname,
          structuredData: [
            buildOrganizationSchema(),
            {
              '@type': 'CollectionPage',
              name: `${cat.name} — DevNovaTools`,
              description: cat.description,
              url: buildCanonicalUrl(pathname),
              isPartOf: { '@id': `${SITE_CONFIG.url}/#website` },
            },
            buildBreadcrumbSchema([
              { name: 'Home', pathname: '/' },
              { name: 'All Tools', pathname: '/tools' },
              { name: cat.name, pathname },
            ]),
          ],
        });
      }
      return;
    }

    if (route.type === 'tool') {
      const tool = getToolBySlug(route.slug);
      if (tool) {
        const cat = CATEGORY_MAP[tool.category];
        const isImplemented = tool.status === 'available';

        const breadcrumbItems = [
          { name: 'Home', pathname: '/' },
          ...(cat ? [{ name: cat.name, pathname: `/category/${cat.slug}` }] : []),
          { name: tool.name, pathname },
        ];

        const baseSchemas: Record<string, unknown>[] = [
          buildOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbItems),
        ];

        if (isImplemented) {
          baseSchemas.push({
            '@type': 'SoftwareApplication',
            name: tool.name,
            url: buildCanonicalUrl(pathname),
            description: tool.seoDescription ?? tool.description,
            applicationCategory: getSoftwareApplicationCategory(tool.category),
            operatingSystem: 'All',
            browserRequirements: 'Requires JavaScript. Runs locally in modern web browsers.',
            isAccessibleForFree: true,
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
            },
            publisher: { '@id': `${SITE_CONFIG.url}/#organization` },
          });
        }

        const seoTitle = tool.seoTitle ?? `${tool.name} — Free Online Tool | DevNovaTools`;
        const seoDescription = tool.seoDescription ?? tool.description;
        const robots = isImplemented ? 'index, follow' : 'noindex, follow';

        applyPageSeo({
          title: seoTitle,
          description: seoDescription,
          pathname,
          robots,
          structuredData: baseSchemas,
        });

        // Lazy-load tool FAQ data only on tool detail routes to keep homepage bundle minimal
        if (isImplemented) {
          import('./data/toolDetails')
            .then(({ getToolGuide }) => {
              if (cancelled) return;
              const guide = getToolGuide(tool);
              if (guide.faqs.length === 0) return;
              applyPageSeo({
                title: seoTitle,
                description: seoDescription,
                pathname,
                robots,
                structuredData: [
                  ...baseSchemas,
                  {
                    '@type': 'FAQPage',
                    mainEntity: guide.faqs.map((item) => ({
                      '@type': 'Question',
                      name: item.question,
                      acceptedAnswer: {
                        '@type': 'Answer',
                        text: item.answer,
                      },
                    })),
                  },
                ],
              });
            })
            .catch(() => {
              // Base SoftwareApplication & BreadcrumbList schemas remain intact
            });
        }
      }
      return () => {
        cancelled = true;
      };
    }

    if (route.type === 'page') {
      const pageMeta: Record<
        InfoPageSlug,
        {
          title: string;
          description: string;
          label: string;
          schemaType: 'AboutPage' | 'ContactPage' | 'WebPage';
        }
      > = {
        about: {
          label: 'About Us',
          title: 'About DevNovaTools — Free Online Utility Platform',
          description:
            'Learn how DevNovaTools provides 60+ free, browser-private online tools for users across the US, UK, Canada, Australia, and worldwide with no signup.',
          schemaType: 'AboutPage',
        },
        contact: {
          label: 'Contact Us',
          title: 'Contact Us — Feedback & Tool Requests | DevNovaTools',
          description:
            'Reach the DevNovaTools team by email to suggest new browser-based utilities, report technical issues, or ask privacy and accessibility questions.',
          schemaType: 'ContactPage',
        },
        privacy: {
          label: 'Privacy Policy',
          title: 'Privacy Policy — DevNovaTools',
          description:
            'Learn how DevNovaTools processes files locally in your browser, handles standard hosting logs, stores theme preferences, and discloses optional analytics.',
          schemaType: 'WebPage',
        },
        terms: {
          label: 'Terms of Service',
          title: 'Terms of Service — DevNovaTools',
          description:
            'Review the DevNovaTools Terms of Service covering permitted personal and commercial use, user responsibilities, service availability, and liability limits.',
          schemaType: 'WebPage',
        },
        disclaimer: {
          label: 'Disclaimer',
          title: 'Disclaimer — Accuracy & Verification | DevNovaTools',
          description:
            'Read the DevNovaTools Disclaimer regarding independent verification of calculations, unit conversions, formatting outputs, and file backups.',
          schemaType: 'WebPage',
        },
        'cookie-policy': {
          label: 'Cookie Policy',
          title: 'Cookie Policy — Storage & Analytics | DevNovaTools',
          description:
            'Review the exact browser localStorage keys and optional analytics cookies used by DevNovaTools, why they exist, and how to clear them anytime.',
          schemaType: 'WebPage',
        },
      };

      const info = pageMeta[route.slug];
      applyPageSeo({
        title: info.title,
        description: info.description,
        pathname,
        structuredData: [
          buildOrganizationSchema(),
          {
            '@type': info.schemaType,
            name: info.label,
            description: info.description,
            url: buildCanonicalUrl(pathname),
            isPartOf: { '@id': `${SITE_CONFIG.url}/#website` },
          },
          buildBreadcrumbSchema([
            { name: 'Home', pathname: '/' },
            { name: info.label, pathname },
          ]),
        ],
      });
      return;
    }

    // 404 Page
    applyPageSeo({
      title: 'Page Not Found (404) — DevNovaTools',
      description: 'The requested page could not be found. Search free online utilities on DevNovaTools.',
      pathname: '/404',
      robots: 'noindex, follow',
      structuredData: [],
    });

    return () => {
      cancelled = true;
    };
  }, [route]);

  const navigate = useCallback((nextRoute: RouteView) => {
    setRoute(nextRoute);
    let nextUrl = routeToPathname(nextRoute);
    if (nextRoute.type === 'all-tools' && nextRoute.initialQuery?.trim()) {
      nextUrl = `/tools?q=${encodeURIComponent(nextRoute.initialQuery.trim())}`;
    }
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl !== nextUrl) {
      window.history.pushState(null, '', nextUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToCategories = useCallback(() => {
    if (route.type === 'home') {
      document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      setRoute({ type: 'home' });
      window.history.pushState(null, '', '/');
      window.setTimeout(() => {
        document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [route.type]);

  const popularTools = getPopularTools();
  const recentlyAddedTools = getRecentlyAddedTools(6);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#070B18] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

        <Header
          currentRoute={route}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
          onNavigate={navigate}
          onOpenSearch={() => setSearchModalOpen(true)}
          onJumpToCategories={handleJumpToCategories}
        />

        <main id="main-content" className="flex-1">
          {route.type === 'home' && (
            <>
              <HeroSection
                onSubmitSearch={(query) =>
                  navigate({ type: 'all-tools', initialQuery: query })
                }
                onSelectTool={(slug) => navigate({ type: 'tool', slug })}
              />

              {/* Popular Tools Section */}
              <section aria-labelledby="popular-tools-heading" className="py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div className="max-w-2xl">
                      <h2
                        id="popular-tools-heading"
                        className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl [text-wrap:balance]"
                      >
                        Popular Tools
                      </h2>
                      <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                        Most-used utilities for images, documents, writing, developer formatting, and
                        everyday calculations.
                      </p>
                    </div>

                    <a
                      href="/tools"
                      onClick={(e) => {
                        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                        e.preventDefault();
                        navigate({ type: 'all-tools' });
                      }}
                      className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap sm:self-auto"
                    >
                      View All Tools
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {popularTools.map((tool) => (
                      <ToolCard
                        key={tool.id}
                        tool={tool}
                        onSelect={(slug) => navigate({ type: 'tool', slug })}
                      />
                    ))}
                  </div>
                </div>
              </section>

              {/* Tool Categories Section */}
              <section
                id="categories"
                aria-labelledby="categories-heading"
                className="below-fold-section border-t border-slate-200/80 dark:border-slate-800/80 py-20"
              >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                  <div className="max-w-2xl">
                    <h2
                      id="categories-heading"
                      className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl [text-wrap:balance]"
                    >
                      Tool Categories
                    </h2>
                    <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
                      Explore organized collections engineered to scale seamlessly as new free tools
                      are added.
                    </p>
                  </div>

                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    {TOOL_CATEGORIES.map((category) => (
                      <CategoryCard
                        key={category.id}
                        category={category}
                        onSelect={(slug) => navigate({ type: 'category', slug })}
                      />
                    ))}
                  </div>
                </div>
              </section>

              {/* Why DevNovaTools Section */}
              <div className="below-fold-section">
                <WhyDevNovaSection />
              </div>

              {/* Recently Added Tools Section */}
              <div className="below-fold-section">
                <RecentlyAddedSection
                  tools={recentlyAddedTools}
                  onSelectTool={(slug) => navigate({ type: 'tool', slug })}
                  onViewAllTools={() => navigate({ type: 'all-tools' })}
                />
              </div>

              {/* FAQ Section */}
              <div className="below-fold-section">
                <FAQ />
              </div>
            </>
          )}

          {route.type !== 'home' && (
            <Suspense fallback={<PageFallbackSkeleton />}>
              {route.type === 'all-tools' && (
                <AllToolsPage
                  initialQuery={route.initialQuery}
                  initialCategory={route.initialCategory}
                  onSelectTool={(slug) => navigate({ type: 'tool', slug })}
                />
              )}

              {route.type === 'category' && (
                <CategoryPage
                  categorySlug={route.slug}
                  onNavigate={navigate}
                  onSelectTool={(slug) => navigate({ type: 'tool', slug })}
                />
              )}

              {route.type === 'tool' && (
                <ToolDetailPage
                  slug={route.slug}
                  onNavigate={navigate}
                  onSelectTool={(slug) => navigate({ type: 'tool', slug })}
                />
              )}

              {route.type === 'page' && <InfoPage slug={route.slug} onNavigate={navigate} />}

              {route.type === 'not-found' && (
                <NotFoundPage
                  attemptedPath={route.attemptedPath}
                  onNavigate={navigate}
                  onSelectTool={(slug) => navigate({ type: 'tool', slug })}
                />
              )}
            </Suspense>
          )}
        </main>

        <Footer onNavigate={navigate} />

        {searchModalOpen && (
          <Suspense fallback={null}>
            <SearchModal
              isOpen={searchModalOpen}
              onClose={() => setSearchModalOpen(false)}
              onSelectTool={(slug) => navigate({ type: 'tool', slug })}
              onViewAllWithQuery={(q) => navigate({ type: 'all-tools', initialQuery: q })}
            />
          </Suspense>
        )}
      </div>
  );
}
