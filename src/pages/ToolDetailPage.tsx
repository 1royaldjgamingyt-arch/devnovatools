import React, { Suspense } from 'react';
import { ArrowLeft, ChevronRight, Clock, ShieldCheck } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { getToolGuide } from '../data/toolDetails';
import { getToolBySlug, TOOLS_REGISTRY } from '../data/toolsRegistry';
import { TOOL_COMPONENTS } from '../tools/toolComponents';
import { RouteView } from '../types/tools';
import { FAQ } from '../components/FAQ';
import { ToolWorkspaceSkeleton } from '../components/LoadingSkeletons';
import { ToolCard } from '../components/ToolCard';
import { ToolIcon } from '../components/ToolIcon';

interface ToolDetailPageProps {
  slug: string;
  onNavigate: (route: RouteView) => void;
  onSelectTool: (slug: string) => void;
}

export const ToolDetailPage: React.FC<ToolDetailPageProps> = ({
  slug,
  onNavigate,
  onSelectTool,
}) => {
  const tool = getToolBySlug(slug);

  if (!tool) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
          Tool not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The utility you requested does not exist in our directory yet.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ type: 'all-tools' })}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse All Tools
        </button>
      </div>
    );
  }

  const category = CATEGORY_MAP[tool.category];
  const ToolComponent = tool.status === 'available' ? TOOL_COMPONENTS[tool.slug] : undefined;
  const guide = getToolGuide(tool);

  const relatedTools = TOOLS_REGISTRY.filter(
    (t) => t.id !== tool.id && t.status === 'available'
  )
    .sort((a, b) => {
      const aSameCat = a.category === tool.category ? 1 : 0;
      const bSameCat = b.category === tool.category ? 1 : 0;
      if (aSameCat !== bSameCat) return bSameCat - aSameCat;
      return b.popularity - a.popularity;
    })
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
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
        {category && (
          <>
            <a
              href={`/category/${category.slug}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate({ type: 'category', slug: category.slug });
              }}
              className="hover:text-blue-600 dark:hover:text-blue-400"
            >
              {category.name}
            </a>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </>
        )}
        <span className="font-medium text-slate-900 dark:text-slate-200">{tool.name}</span>
      </nav>

      {/* Tool Header */}
      <header className="mt-6 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600/15 via-indigo-600/12 to-violet-600/15 text-blue-600 dark:text-blue-400">
            <ToolIcon name={tool.icon} className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
              {tool.name}
            </h1>
            <p className="mt-1.5 text-base text-slate-600 dark:text-slate-400">
              {tool.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                100% Free · Browser-Local Processing
              </span>
              <span aria-hidden="true">·</span>
              <span>No Signup Required</span>
              <span aria-hidden="true">·</span>
              <span>No Watermarks</span>
            </div>
          </div>
        </div>
      </header>

      {/* Tool Workspace OR Honest Coming Soon Notice */}
      <div className="mt-8">
        {ToolComponent ? (
          <Suspense fallback={<ToolWorkspaceSkeleton />}>
            <ToolComponent />
          </Suspense>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-8 sm:p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-slate-950 dark:text-white">
              {tool.name} is Coming Soon
            </h2>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              We are actively engineering {tool.name} to run cleanly and privately in your browser
              with accurate output and zero server uploads. Because DevNovaTools never publishes
              placeholder or simulated tools, this utility will unlock as soon as it passes testing.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ type: 'all-tools' })}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 whitespace-nowrap"
              >
                Explore Available Tools
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'home' })}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>

      {/* How to Use Instructions */}
      {ToolComponent && (
        <section
          aria-labelledby="tool-instructions-heading"
          className="mt-14 border-t border-slate-200 dark:border-slate-800 pt-10"
        >
          <h2
            id="tool-instructions-heading"
            className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white"
          >
            How to Use {tool.name}
          </h2>
          <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {guide.instructions.map((step, index) => (
              <li
                key={index}
                className="rounded-xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-navy-900 p-4"
              >
                <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {String(index + 1).padStart(2, '0')}.
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Tool-Specific FAQ Section */}
      <FAQ
        key={tool.slug}
        compact
        items={guide.faqs}
        title={`${tool.name} FAQ`}
      />

      {/* Related Tools Section */}
      <section
        aria-labelledby="related-tools-heading"
        className="mt-14 border-t border-slate-200 dark:border-slate-800 pt-10"
      >
        <h2
          id="related-tools-heading"
          className="font-display text-lg font-bold text-slate-950 dark:text-white"
        >
          Related Tools
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {relatedTools.map((rel) => (
            <ToolCard key={rel.id} tool={rel} onSelect={onSelectTool} />
          ))}
        </div>
      </section>
    </div>
  );
};
