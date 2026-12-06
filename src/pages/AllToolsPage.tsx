import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, RotateCcw, SearchX } from 'lucide-react';
import { TOOL_CATEGORIES } from '../data/categories';
import {
  filterTools,
  getRegistryTotals,
  POPULAR_SEARCH_SUGGESTIONS,
  ToolSortOption,
} from '../data/toolsRegistry';
import { CategoryId } from '../types/tools';
import { SearchBar } from '../components/SearchBar';
import { ToolCard, ToolCardSkeleton } from '../components/ToolCard';

interface AllToolsPageProps {
  initialQuery?: string;
  initialCategory?: CategoryId | 'all';
  onSelectTool: (slug: string) => void;
}

export const AllToolsPage: React.FC<AllToolsPageProps> = ({
  initialQuery = '',
  initialCategory = 'all',
  onSelectTool,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(initialCategory);
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'coming-soon'>('all');
  const [sortBy, setSortBy] = useState<ToolSortOption>('popularity');
  const [isFiltering, setIsFiltering] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const handleCategorySwitch = (cat: CategoryId | 'all') => {
    if (cat === selectedCategory) return;
    setIsFiltering(true);
    setSelectedCategory(cat);
    window.setTimeout(() => setIsFiltering(false), 110);
  };

  const results = useMemo(
    () => filterTools(query, selectedCategory, statusFilter, sortBy),
    [query, selectedCategory, statusFilter, sortBy]
  );

  const totals = getRegistryTotals();

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setStatusFilter('all');
    setSortBy('popularity');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            All Online Tools
          </h1>
          <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
            Browse our full centralized directory. Available tools run instantaneously in your
            browser; upcoming tools are transparently marked Coming Soon.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span>{totals.total} total</span>
          <span aria-hidden="true">·</span>
          <span className="text-emerald-600 dark:text-emerald-400">{totals.available} available</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-600 dark:text-amber-400">{totals.comingSoon} coming soon</span>
        </div>
      </div>

      {/* Search, Sort & Status Controls */}
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1 max-w-xl">
          <SearchBar
            variant="inline"
            value={query}
            onChange={setQuery}
            placeholder="Filter tools by name, keyword, or category..."
            ariaLabel="Filter all tools"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-3 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <label htmlFor="tool-sort-select" className="sr-only">
              Sort tools
            </label>
            <select
              id="tool-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as ToolSortOption)}
              className="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="popularity" className="bg-white dark:bg-navy-900">
                Most Popular
              </option>
              <option value="newest" className="bg-white dark:bg-navy-900">
                Recently Added
              </option>
              <option value="name" className="bg-white dark:bg-navy-900">
                Alphabetical (A–Z)
              </option>
            </select>
          </div>

          <div
            role="group"
            aria-label="Filter by availability"
            className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-navy-900 p-1"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'available', label: 'Available' },
                { id: 'coming-soon', label: 'Coming Soon' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={statusFilter === tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <button
          type="button"
          aria-pressed={selectedCategory === 'all'}
          onClick={() => handleCategorySwitch('all')}
          className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/50'
          }`}
        >
          All Categories
        </button>
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategory === cat.id}
            onClick={() => handleCategorySwitch(cat.id)}
            className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'border-blue-600 bg-blue-600 text-white dark:border-blue-500 dark:bg-blue-500'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 text-slate-700 dark:text-slate-300 hover:border-blue-500/50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <h2 className="sr-only">Matching Tools Directory</h2>
      <p
        aria-live="polite"
        className="mt-6 text-xs font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums"
      >
        Showing {results.length} {results.length === 1 ? 'tool' : 'tools'}
      </p>

      {/* Grid / Loading / Empty State */}
      {isFiltering ? (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <ToolCardSkeleton key={idx} />
          ))}
        </div>
      ) : results.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-navy-850 text-slate-500 dark:text-slate-400">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
            No tools match your current filters
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            We couldn&apos;t find any utilities matching &ldquo;{query || 'your selection'}&rdquo;.
            Reset your filters or try one of our popular searches below.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {POPULAR_SEARCH_SUGGESTIONS.slice(0, 4).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setStatusFilter('all');
                  setQuery(suggestion);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear All Filters
          </button>
        </div>
      )}
    </div>
  );
};
