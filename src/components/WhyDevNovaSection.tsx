import React from 'react';
import {
  BadgeDollarSign,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  UserX,
  Zap,
} from 'lucide-react';
import { WHY_DEVNOVATOOLS_FEATURES } from '../data/siteContent';
import { WhyFeature } from '../types/tools';

const WHY_ICONS: Record<WhyFeature['icon'], React.ComponentType<{ className?: string }>> = {
  BadgeDollarSign,
  UserX,
  ShieldCheck,
  Zap,
  Smartphone,
  SlidersHorizontal,
};

export const WhyDevNovaSection: React.FC = () => {
  return (
    <section
      aria-labelledby="why-heading"
      className="border-y border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-navy-900/40 py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="why-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl [text-wrap:balance]"
          >
            Why DevNovaTools
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-400">
            Built for speed, clarity, and privacy across the US, UK, Canada, Australia, and
            worldwide—without subscriptions, sign-up walls, or watermarks.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY_DEVNOVATOOLS_FEATURES.map((feature) => {
            const Icon = WHY_ICONS[feature.icon];
            return (
              <div
                key={feature.id}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-navy-900 p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                    {feature.metric}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-950 dark:text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
