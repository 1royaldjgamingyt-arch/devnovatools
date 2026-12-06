import React from 'react';

export const ToolWorkspaceSkeleton: React.FC = () => (
  <div
    aria-label="Loading tool workspace"
    aria-busy="true"
    className="min-h-[340px] space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-6 animate-pulse"
  >
    <div className="flex items-center justify-between gap-4">
      <div className="h-5 w-44 rounded bg-slate-200 dark:bg-navy-800" />
      <div className="flex gap-2">
        <div className="h-9 w-24 rounded-lg bg-slate-200 dark:bg-navy-800" />
        <div className="h-9 w-24 rounded-lg bg-slate-200 dark:bg-navy-800" />
      </div>
    </div>
    <div className="h-52 w-full rounded-xl bg-slate-100 dark:bg-navy-850" />
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="h-16 rounded-xl bg-slate-100 dark:bg-navy-850" />
      <div className="h-16 rounded-xl bg-slate-100 dark:bg-navy-850" />
      <div className="h-16 rounded-xl bg-slate-100 dark:bg-navy-850" />
      <div className="h-16 rounded-xl bg-slate-100 dark:bg-navy-850" />
    </div>
  </div>
);

export const PageFallbackSkeleton: React.FC = () => (
  <div
    aria-label="Loading page content"
    aria-busy="true"
    className="mx-auto min-h-[60vh] max-w-7xl px-4 py-12 sm:px-6 lg:px-8 animate-pulse"
  >
    <div className="h-8 w-64 rounded-lg bg-slate-200 dark:bg-navy-800" />
    <div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-100 dark:bg-navy-850" />
    <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="h-[228px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-6"
        />
      ))}
    </div>
  </div>
);
