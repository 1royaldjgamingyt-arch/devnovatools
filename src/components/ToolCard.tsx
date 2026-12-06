import React from 'react';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { ToolDefinition } from '../types/tools';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolDefinition;
  onSelect: (slug: string) => void;
  showDate?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onSelect, showDate = false }) => {
  const category = CATEGORY_MAP[tool.category];
  const isAvailable = tool.status === 'available';
  const href = `/tool/${tool.slug}`;

  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onSelect(tool.slug);
      }}
      aria-label={`${tool.name} — ${isAvailable ? 'Free online tool' : 'Coming soon'}`}
      className="group relative flex h-full flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-navy-900/90 p-6 text-left shadow-xs transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-blue-500/50 dark:hover:border-blue-400/45 hover:shadow-md hover:shadow-blue-950/5 dark:hover:shadow-black/30 focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/12 via-indigo-600/10 to-violet-600/12 text-blue-600 dark:from-blue-500/20 dark:via-indigo-500/15 dark:to-violet-500/15 dark:text-blue-400 transition-transform duration-150 group-hover:scale-105">
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </div>

          <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
              isAvailable
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-amber-700 dark:text-amber-400'
            }`}
          >
            {isAvailable ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Available
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Coming Soon
              </>
            )}
          </span>
        </div>

        <h3 className="mt-4 font-display text-base font-bold tracking-tight text-slate-950 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>

        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {tool.description}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 pt-4 text-xs">
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 truncate">
          <span className="truncate">{category?.name ?? 'Utility'}</span>
          {showDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                {new Date(`${tool.addedAt}T00:00:00`).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </>
          )}
        </div>

        <span className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
          {isAvailable ? 'Open Tool' : 'View Status'}
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </a>
  );
};

export const ToolCardSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="flex h-[228px] flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900/80 p-6 animate-pulse"
  >
    <div>
      <div className="flex items-center justify-between">
        <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-navy-800" />
        <div className="h-4 w-20 rounded bg-slate-200 dark:bg-navy-800" />
      </div>
      <div className="mt-4 h-5 w-40 rounded bg-slate-200 dark:bg-navy-800" />
      <div className="mt-2.5 h-3.5 w-full rounded bg-slate-100 dark:bg-navy-850" />
      <div className="mt-1.5 h-3.5 w-4/5 rounded bg-slate-100 dark:bg-navy-850" />
    </div>
    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4">
      <div className="h-3.5 w-24 rounded bg-slate-100 dark:bg-navy-850" />
      <div className="h-3.5 w-16 rounded bg-slate-200 dark:bg-navy-800" />
    </div>
  </div>
);
