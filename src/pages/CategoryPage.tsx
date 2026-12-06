import React, { useMemo, useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { CATEGORY_MAP, TOOL_CATEGORIES } from '../data/categories';
import { filterTools } from '../data/toolsRegistry';
import { CategoryId, RouteView } from '../types/tools';
import { SearchBar } from '../components/SearchBar';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

interface CategoryPageProps {
  categorySlug: CategoryId;
  onNavigate: (route: RouteView) => void;
  onSelectTool: (slug: string) => void;
}

export const CategoryPage: React.FC<CategoryPageProps> = ({
  categorySlug,
  onNavigate,
  onSelectTool,
}) => {
  const [query, setQuery] = useState('');
  const category = CATEGORY_MAP[categorySlug];

  const tools = useMemo(
    () => filterTools(query, categorySlug, 'all', 'popularity'),
    [query, categorySlug]
  );

  if (!category) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Category not found
        </h1>
        <button
          type="button"
          onClick={() => onNavigate({ type: 'all-tools' })}
          className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Tools
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
        <a
          href="/"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onNavigate({ type: 'home' });
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          Home
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <a
          href="/tools"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onNavigate({ type: 'all-tools' });
          }}
          className="hover:text-blue-600 dark:hover:text-blue-400"
        >
          All Tools
        </a>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-slate-900 dark:text-slate-200">{category.name}</span>
      </nav>

      {/* Category Header */}
      <div className="mt-6 flex flex-col justify-between gap-6 border-b border-slate-200 dark:border-slate-800 pb-8 md:flex-row md:items-end">
        <div className="flex items-start gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600/10 dark:bg-blue-500/15 ${category.accentClass}`}
          >
            <ToolIcon name={category.icon} className="h-6 w-6" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
              {category.name}
            </h1>
            <p className="mt-2 max-w-2xl text-base text-slate-600 dark:text-slate-400">
              {category.description}
            </p>
          </div>
        </div>

        <div className="w-full md:w-80">
          <SearchBar
            variant="inline"
            value={query}
            onChange={setQuery}
            placeholder={`Search in ${category.name}...`}
            ariaLabel={`Search in ${category.name}`}
          />
        </div>
      </div>

      {/* Tools Grid */}
      <section aria-labelledby="category-tools-list-heading">
        <h2 id="category-tools-list-heading" className="sr-only">
          {category.name} Directory
        </h2>
        {tools.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} />
            ))}
          </div>
        ) : (
        <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-12 text-center">
          <p className="font-display text-base font-bold text-slate-900 dark:text-white">
            No matching tools in {category.name}
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Search
          </button>
        </div>
        )}
      </section>

      {/* Other Categories Strip */}
      <section className="mt-16 border-t border-slate-200 dark:border-slate-800 pt-10">
        <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
          Explore Other Categories
        </h2>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {TOOL_CATEGORIES.filter((c) => c.id !== categorySlug).map((cat) => (
            <a
              key={cat.id}
              href={`/category/${cat.slug}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                setQuery('');
                onNavigate({ type: 'category', slug: cat.slug });
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
            >
              <ToolIcon name={cat.icon} className="h-3.5 w-3.5" />
              {cat.name}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};
