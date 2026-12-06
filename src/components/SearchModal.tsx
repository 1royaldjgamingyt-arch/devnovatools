import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { filterTools, POPULAR_SEARCH_SUGGESTIONS } from '../data/toolsRegistry';
import { ToolIcon } from './ToolIcon';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (slug: string) => void;
  onViewAllWithQuery: (query: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectTool,
  onViewAllWithQuery,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const matches = useMemo(() => filterTools(query).slice(0, 8), [query]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick tool search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-16 backdrop-blur-xs sm:pt-24"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-navy-900 shadow-2xl"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
            onViewAllWithQuery(query);
          }}
          className="flex items-center border-b border-slate-200 dark:border-slate-800 px-4"
        >
          <Search className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools, formats, or calculators..."
            aria-label="Search tools"
            className="h-14 w-full bg-transparent px-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none sm:text-base"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() && (
            <div className="mb-3 px-2 pt-1">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick picks</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {POPULAR_SEARCH_SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          {matches.length > 0 ? (
            <ul className="space-y-1">
              {matches.map((tool) => {
                const cat = CATEGORY_MAP[tool.category];
                return (
                  <li key={tool.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectTool(tool.slug);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-navy-850"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                          <ToolIcon name={tool.icon} className="h-4.5 w-4.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {tool.name}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {cat?.name} · {tool.description}
                          </p>
                        </div>
                      </div>
                      {tool.status === 'coming-soon' ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400 whitespace-nowrap">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Coming Soon
                        </span>
                      ) : (
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                No matching tools found
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Try another keyword like &ldquo;image&rdquo;, &ldquo;json&rdquo;, or &ldquo;unit&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
              >
                Reset Search
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
