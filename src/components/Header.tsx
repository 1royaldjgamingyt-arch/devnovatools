import React, { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { RouteView, ThemeMode } from '../types/tools';
import { ThemeToggle } from './ThemeToggle';

interface HeaderProps {
  currentRoute: RouteView;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: RouteView) => void;
  onOpenSearch: () => void;
  onJumpToCategories: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  theme,
  onToggleTheme,
  onNavigate,
  onOpenSearch,
  onJumpToCategories,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentRoute]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isHome = currentRoute.type === 'home';
  const isAllTools = currentRoute.type === 'all-tools' || currentRoute.type === 'tool';
  const isCategory = currentRoute.type === 'category';
  const isAbout = currentRoute.type === 'page' && currentRoute.slug === 'about';

  const navLinkClass = (active: boolean) =>
    `relative text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 py-1 ${
      active
        ? 'text-blue-600 dark:text-blue-400'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-navy-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onNavigate({ type: 'home' });
          }}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
          aria-label="DevNovaTools Home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-xs">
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

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate({ type: 'home' });
            }}
            aria-current={isHome ? 'page' : undefined}
            className={navLinkClass(isHome)}
          >
            Home
          </a>
          <a
            href="/tools"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate({ type: 'all-tools' });
            }}
            aria-current={isAllTools ? 'page' : undefined}
            className={navLinkClass(isAllTools)}
          >
            All Tools
          </a>
          <a
            href="/#categories"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onJumpToCategories();
            }}
            aria-current={isCategory ? 'page' : undefined}
            className={navLinkClass(isCategory)}
          >
            Categories
          </a>
          <a
            href="/about"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate({ type: 'page', slug: 'about' });
            }}
            aria-current={isAbout ? 'page' : undefined}
            className={navLinkClass(isAbout)}
          >
            About
          </a>
        </nav>

        {/* Zone 3: Search trigger, ThemeToggle & Mobile menu button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search tools"
            title="Search tools (Ctrl+K)"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900 text-slate-600 dark:text-slate-300 transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 active:scale-[0.97]"
          >
            <Search className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900 text-slate-700 dark:text-slate-200 md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950 px-4 py-3 md:hidden"
        >
          <div className="flex flex-col space-y-1">
            {[
              {
                label: 'Home',
                href: '/',
                active: isHome,
                action: () => onNavigate({ type: 'home' }),
              },
              {
                label: 'All Tools',
                href: '/tools',
                active: isAllTools,
                action: () => onNavigate({ type: 'all-tools' }),
              },
              {
                label: 'Categories',
                href: '/#categories',
                active: isCategory,
                action: () => {
                  setMobileMenuOpen(false);
                  onJumpToCategories();
                },
              },
              {
                label: 'About',
                href: '/about',
                active: isAbout,
                action: () => onNavigate({ type: 'page', slug: 'about' }),
              },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                aria-current={item.active ? 'page' : undefined}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  e.preventDefault();
                  item.action();
                }}
                className={`flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors ${
                  item.active
                    ? 'bg-blue-50 dark:bg-blue-500/12 text-blue-600 dark:text-blue-400'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-900'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};
