import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ToolDefinition } from '../types/tools';
import { ToolCard } from './ToolCard';

interface RecentlyAddedSectionProps {
  tools: ToolDefinition[];
  onSelectTool: (slug: string) => void;
  onViewAllTools: () => void;
}

export const RecentlyAddedSection: React.FC<RecentlyAddedSectionProps> = ({
  tools,
  onSelectTool,
  onViewAllTools,
}) => {
  if (tools.length === 0) return null;

  return (
    <section aria-labelledby="recently-added-heading" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h2
              id="recently-added-heading"
              className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl [text-wrap:balance]"
            >
              Recently Added Tools
            </h2>
            <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
              Our utility library expands continuously. Explore our newest client-side releases.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllTools}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 whitespace-nowrap sm:self-auto"
          >
            Explore All Tools
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} showDate />
          ))}
        </div>
      </div>
    </section>
  );
};
