import React from 'react';
import { ChevronRight } from 'lucide-react';
import { getCategoryStats } from '../data/toolsRegistry';
import { CategoryDefinition, CategoryId } from '../types/tools';
import { ToolIcon } from './ToolIcon';

interface CategoryCardProps {
  category: CategoryDefinition;
  onSelect: (slug: CategoryId) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, onSelect }) => {
  const stats = getCategoryStats(category.id);

  return (
    <a
      href={`/category/${category.slug}`}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onSelect(category.slug);
      }}
      className="group flex h-full w-full flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-navy-900/90 p-5 text-left transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-blue-500/50 dark:hover:border-blue-400/45 hover:shadow-md hover:shadow-blue-950/5 dark:hover:shadow-black/30"
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-navy-850 ${category.accentClass} transition-transform duration-150 group-hover:scale-105`}
          >
            <ToolIcon name={category.icon} className="h-5 w-5" />
          </span>
          <ChevronRight
            className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400"
            aria-hidden="true"
          />
        </div>

        <h3 className="mt-4 font-display text-base font-bold text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {category.name}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {category.description}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums">
        <span>{stats.total} {stats.total === 1 ? 'tool' : 'tools'}</span>
        <span aria-hidden="true">·</span>
        <span className="text-blue-600 dark:text-blue-400">{stats.available} live</span>
      </div>
    </a>
  );
};
