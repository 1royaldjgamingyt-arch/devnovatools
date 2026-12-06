import React from 'react';
import { TOOL_CATEGORIES } from '../data/categories';
import { RouteView } from '../types/tools';

interface FooterProps {
  onNavigate: (route: RouteView) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-navy-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate({ type: 'home' });
              }}
              className="inline-flex items-center gap-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4.5 w-4.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2L4 7v10l8 5 8-5V7l-8-5z" />
                  <path d="M12 22V12" />
                  <path d="M20 7l-8 5-8-5" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                DevNova<span className="text-blue-600 dark:text-blue-400">Tools</span>
              </span>
            </a>
            <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
              Everything You Need. All in One Place.
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Free, privacy-focused online tools built for users across the United States, United
              Kingdom, Canada, Australia, and worldwide.
            </p>
          </div>

          {/* Popular Categories */}
          <div>
            <h2 className="font-display text-xs font-bold tracking-wide text-slate-900 dark:text-white">
              Tool Categories
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {TOOL_CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/category/${cat.slug}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate({ type: 'category', slug: cat.slug });
                    }}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* More Categories */}
          <div>
            <h2 className="font-display text-xs font-bold tracking-wide text-slate-900 dark:text-white">
              More Utilities
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {TOOL_CATEGORIES.slice(5).map((cat) => (
                <li key={cat.id}>
                  <a
                    href={`/category/${cat.slug}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate({ type: 'category', slug: cat.slug });
                    }}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {cat.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Legal */}
          <div>
            <h2 className="font-display text-xs font-bold tracking-wide text-slate-900 dark:text-white">
              Company &amp; Legal
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'About Us', slug: 'about' as const },
                { label: 'Contact Us', slug: 'contact' as const },
                { label: 'Privacy Policy', slug: 'privacy' as const },
                { label: 'Terms of Service', slug: 'terms' as const },
                { label: 'Disclaimer', slug: 'disclaimer' as const },
                { label: 'Cookie Policy', slug: 'cookie-policy' as const },
              ].map((link) => (
                <li key={link.slug}>
                  <a
                    href={`/${link.slug}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      onNavigate({ type: 'page', slug: link.slug });
                    }}
                    className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/sitemap.xml"
                  className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row">
          <p>&copy; {year} DevNovaTools. All rights reserved.</p>
          <p>No registration · No watermarks · Local browser processing</p>
        </div>
      </div>
    </footer>
  );
};
