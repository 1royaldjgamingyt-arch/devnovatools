import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/siteContent';
import { FAQItem } from '../types/tools';

interface FAQProps {
  items?: FAQItem[];
  title?: string;
  subtitle?: string;
  compact?: boolean;
}

export const FAQ: React.FC<FAQProps> = ({
  items = FAQ_ITEMS,
  title = 'Frequently Asked Questions',
  subtitle = 'Straightforward answers about pricing, local file processing, privacy, and device support.',
  compact = false,
}) => {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  if (compact) {
    return (
      <section aria-labelledby="tool-faq-heading" className="mt-12 border-t border-slate-200 dark:border-slate-800 pt-10">
        <h2
          id="tool-faq-heading"
          className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white"
        >
          {title}
        </h2>
        <div className="mt-4 divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-850/60"
                  >
                    <span className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-4.5 w-4.5 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={`panel-${item.id}`}
                    className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-navy-900/40 py-20"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2
            id="faq-heading"
            className="font-display text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-3xl [text-wrap:balance]"
          >
            {title}
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">{subtitle}</p>
        </div>

        <div className="mt-10 divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`panel-${item.id}`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-navy-850/60"
                  >
                    <span className="font-display text-sm font-semibold text-slate-950 dark:text-white sm:text-base">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-blue-600 dark:text-blue-400' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div
                    id={`panel-${item.id}`}
                    className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
