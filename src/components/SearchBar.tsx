import React, { useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Clock, Search, SearchX, X } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { filterTools } from '../data/toolsRegistry';
import { CategoryId, ToolDefinition } from '../types/tools';
import { ToolIcon } from './ToolIcon';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  onSelectTool?: (slug: string) => void;
  variant?: 'hero' | 'inline';
  placeholder?: string;
  categoryScope?: CategoryId | 'all';
  showDropdown?: boolean;
  ariaLabel?: string;
  submitLabel?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  onSelectTool,
  variant = 'inline',
  placeholder = 'Search tools by name, keyword, or category...',
  categoryScope = 'all',
  showDropdown = false,
  ariaLabel = 'Search online tools',
  submitLabel = 'Search Tools',
}) => {
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const liveMatches = useMemo<ToolDefinition[]>(() => {
    if (!showDropdown || !value.trim()) return [];
    return filterTools(value, categoryScope, 'all', 'popularity').slice(0, 6);
  }, [showDropdown, value, categoryScope]);

  const dropdownVisible = showDropdown && focused && value.trim().length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownVisible) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < liveMatches.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : liveMatches.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && liveMatches[activeIndex]) {
      e.preventDefault();
      setFocused(false);
      onSelectTool?.(liveMatches[activeIndex].slug);
    } else if (e.key === 'Escape') {
      setFocused(false);
      setActiveIndex(-1);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    onSubmit?.(value);
  };

  const handleClear = () => {
    onChange('');
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  if (variant === 'hero') {
    return (
      <div className="relative mx-auto w-full max-w-2xl">
        <form
          onSubmit={handleFormSubmit}
          role="search"
          aria-label={ariaLabel}
          className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 dark:border-slate-700/90 bg-white dark:bg-navy-900 p-2 shadow-lg shadow-slate-900/5 dark:shadow-black/35 transition-colors focus-within:border-blue-500/70 dark:focus-within:border-blue-400/70 sm:flex-row sm:items-center"
        >
          <div className="relative flex flex-1 items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-5 w-5 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              role={showDropdown ? 'combobox' : undefined}
              value={value}
              onChange={(e) => {
                onChange(e.target.value);
                setActiveIndex(-1);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => window.setTimeout(() => setFocused(false), 180)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              aria-label={ariaLabel}
              aria-autocomplete={showDropdown ? 'list' : undefined}
              aria-controls={dropdownVisible ? listboxId : undefined}
              aria-activedescendant={
                dropdownVisible && activeIndex >= 0 && liveMatches[activeIndex]
                  ? `${listboxId}-opt-${activeIndex}`
                  : undefined
              }
              aria-expanded={showDropdown ? dropdownVisible : undefined}
              className="h-12 w-full rounded-xl bg-transparent pl-11 pr-9 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none sm:text-base"
            />
            {value && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="absolute right-2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-6 text-sm font-semibold text-white shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            {submitLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {dropdownVisible && (
          <div
            id={listboxId}
            role="listbox"
            aria-label="Matching tools"
            className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 text-left shadow-xl shadow-slate-900/12 dark:shadow-black/50"
          >
            {liveMatches.length > 0 ? (
              <>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {liveMatches.map((tool, index) => {
                    const cat = CATEGORY_MAP[tool.category];
                    const isHighlighted = index === activeIndex;
                    return (
                      <li
                        key={tool.id}
                        id={`${listboxId}-opt-${index}`}
                        role="option"
                        aria-selected={isHighlighted}
                      >
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            setFocused(false);
                            onSelectTool?.(tool.slug);
                          }}
                          className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                            isHighlighted
                              ? 'bg-blue-50/90 dark:bg-navy-800'
                              : 'hover:bg-slate-50 dark:hover:bg-navy-850'
                          }`}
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
                            <ArrowRight
                              className="h-4 w-4 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
                {onSubmit && (
                  <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-navy-950/70 px-4 py-2.5 flex items-center justify-between">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Press Enter to view all matching tools
                    </span>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setFocused(false);
                        onSubmit(value);
                      }}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
                    >
                      See full results
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="px-5 py-7 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-navy-850 text-slate-500 dark:text-slate-400">
                  <SearchX className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                  No tools found for &ldquo;{value}&rdquo;
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Try searching by category like &ldquo;Image&rdquo;, &ldquo;Calculators&rdquo;, or
                  &ldquo;Developer&rdquo;.
                </p>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleClear();
                  }}
                  className="mt-3 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-slate-400"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 pl-10 pr-9 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 transition-colors focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search query"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-navy-800 hover:text-slate-700 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
