import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { TOOL_CATEGORIES } from '../data/categories';
import { filterTools, getRegistryTotals, POPULAR_SEARCH_SUGGESTIONS } from '../data/toolsRegistry';
import { SearchBar } from './SearchBar';

interface HeroSectionProps {
  onSubmitSearch: (query: string) => void;
  onSelectTool: (slug: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onSubmitSearch, onSelectTool }) => {
  const [query, setQuery] = useState('');
  const totals = getRegistryTotals();

  const handleSuggestionClick = (suggestion: string) => {
    const exactMatch = filterTools(suggestion).find(
      (t) => t.name.toLowerCase() === suggestion.toLowerCase()
    );
    if (exactMatch) {
      onSelectTool(exactMatch.slug);
    } else {
      setQuery(suggestion);
      onSubmitSearch(suggestion);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-navy-950">
      {/* Subtle architectural grid + refined radial navy/blue aura */}
      <div className="hero-grid-bg pointer-events-none absolute inset-0 opacity-80" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600/12 via-indigo-600/14 to-violet-600/12 blur-3xl dark:from-blue-500/18 dark:via-indigo-500/16 dark:to-violet-500/14"
        aria-hidden="true"
      />

      <div className="hero-entrance relative mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 sm:py-24 lg:px-8">
        {/* No Signup Required Badge */}
        <div className="inline-flex items-center gap-2 rounded-lg border border-blue-500/25 bg-blue-500/8 px-3.5 py-1.5 text-xs font-semibold text-blue-700 dark:border-blue-400/25 dark:bg-blue-500/10 dark:text-blue-300">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>No Signup Required · 100% Free &amp; Browser-Private</span>
        </div>

        <h1
          className="mx-auto mt-6 max-w-4xl font-display font-extrabold tracking-tight text-slate-950 dark:text-white [text-wrap:balance]"
          style={{ fontSize: 'clamp(2.25rem, 4.6vw, 3.75rem)', lineHeight: 1.08 }}
        >
          Powerful Free Online Tools{' '}
          <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400">
            for Everyone
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
          Compress files, calculate anything, convert formats, edit text, and simplify everyday
          tasks with our collection of free online tools.
        </p>

        {/* Reusable SearchBar Component */}
        <div className="mt-9">
          <SearchBar
            variant="hero"
            value={query}
            onChange={setQuery}
            onSubmit={onSubmitSearch}
            onSelectTool={onSelectTool}
            showDropdown
            placeholder="Search tools, keywords, or categories (e.g. Image, JSON, Unit)..."
            ariaLabel="Search free online tools"
          />
        </div>

        {/* Popular Search Suggestions */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs">
          <span className="font-medium text-slate-500 dark:text-slate-400">Popular searches:</span>
          {POPULAR_SEARCH_SUGGESTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => handleSuggestionClick(item)}
              className="min-h-[34px] rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-900/90 px-2.5 py-1 font-medium text-slate-700 dark:text-slate-300 transition-colors duration-150 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
            >
              {item}
            </button>
          ))}
        </div>

        {/* Factual Registry Proof Strip */}
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-6 border-t border-slate-200/80 dark:border-slate-800/80 pt-8 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Ready Now</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-950 dark:text-white">
              {totals.available} Tools
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Categories</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-950 dark:text-white">
              {TOOL_CATEGORIES.length} Suites
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Processing</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-950 dark:text-white">
              100% Local
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Cost &amp; Watermarks</dt>
            <dd className="mt-1 font-mono text-xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              $0 · None
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
};
