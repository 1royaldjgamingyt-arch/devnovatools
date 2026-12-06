import React, { useState } from 'react';
import { ArrowLeft, Compass } from 'lucide-react';
import { getPopularTools } from '../data/toolsRegistry';
import { RouteView } from '../types/tools';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';

interface NotFoundPageProps {
  attemptedPath?: string;
  onNavigate: (route: RouteView) => void;
  onSelectTool: (slug: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  attemptedPath,
  onNavigate,
  onSelectTool,
}) => {
  const [query, setQuery] = useState('');
  const popularAvailable = getPopularTools()
    .filter((t) => t.status === 'available')
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-sm font-semibold tracking-wider tabular-nums text-blue-600 dark:text-blue-400">
          404 · Page Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl [text-wrap:balance]">
          We couldn&apos;t find the page you were looking for
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          {attemptedPath
            ? `The path "${attemptedPath}" does not match an active page or utility on DevNovaTools.`
            : 'The link may be outdated or mistyped.'}{' '}
          Search our free online tools below or return to the homepage.
        </p>

        <div className="mt-8">
          <SearchBar
            variant="hero"
            value={query}
            onChange={setQuery}
            onSubmit={(q) => onNavigate({ type: 'all-tools', initialQuery: q })}
            onSelectTool={onSelectTool}
            showDropdown
            placeholder="Search for a tool (e.g. Image Compressor, JSON, Password)..."
            ariaLabel="Search tools from 404 page"
          />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate({ type: 'home' });
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-xs hover:opacity-95 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Homepage
          </a>
          <a
            href="/tools"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onNavigate({ type: 'all-tools' });
            }}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Browse All Tools
          </a>
        </div>
      </div>

      {/* Popular Available Tools Recovery Grid */}
      <section aria-labelledby="not-found-popular-heading" className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-10">
        <h2
          id="not-found-popular-heading"
          className="font-display text-lg font-bold text-slate-950 dark:text-white"
        >
          Popular Free Tools
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {popularAvailable.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} />
          ))}
        </div>
      </section>
    </div>
  );
};
