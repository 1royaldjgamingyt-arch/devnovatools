import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { calculateCalendarDiff, parseIsoDateUtc, toIsoDateString } from '../utils/dateMath';

export const DateDifferenceTool: React.FC = () => {
  const defaultStart = useMemo(() => toIsoDateString(new Date()), []);
  const defaultEnd = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return toIsoDateString(d);
  }, []);

  const [startDate, setStartDate] = useState<string>(defaultStart);
  const [endDate, setEndDate] = useState<string>(defaultEnd);
  const [includeEndDate, setIncludeEndDate] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const startUtc = parseIsoDateUtc(startDate);
    const endUtc = parseIsoDateUtc(endDate);
    if (!startUtc || !endUtc) {
      return { valid: false as const, error: 'Please select valid start and end dates.' };
    }
    const diff = calculateCalendarDiff(startUtc, endUtc, includeEndDate);
    return { valid: true as const, diff };
  }, [startDate, endDate, includeEndDate]);

  const handleSwap = () => {
    setStartDate(endDate);
    setEndDate(startDate);
  };

  const handleReset = () => {
    setStartDate(defaultStart);
    setEndDate(defaultEnd);
    setIncludeEndDate(false);
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    const { diff } = result;
    const summary = `Date Difference (${startDate} to ${endDate}): ${diff.years} years, ${diff.months} months, ${diff.days} days (${diff.totalDays.toLocaleString()} total days; ${diff.weekdays.toLocaleString()} weekdays, ${diff.weekends.toLocaleString()} weekend days).`;
    const ok = await copyToClipboard(summary);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div>
            <label htmlFor="dd-start" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Start Date
            </label>
            <input
              id="dd-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap start and end dates"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/40"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span className="md:hidden">Swap Dates</span>
          </button>

          <div>
            <label htmlFor="dd-end" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              End Date
            </label>
            <input
              id="dd-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEndDate}
              onChange={(e) => setIncludeEndDate(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Include end date in count (+1 day)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              disabled={!result.valid}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Summary' : 'Copy Summary'}
            </button>
          </div>
        </div>
      </div>

      {!result.valid ? (
        <p
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-xs font-medium text-red-700 dark:text-red-300"
        >
          {result.error}
        </p>
      ) : (
        <>
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 p-6 text-center">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
              Exact Calendar Difference {result.diff.isInverted ? '(End date is earlier than start date)' : ''}
            </p>
            <p className="mt-2 font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {result.diff.years} {result.diff.years === 1 ? 'Year' : 'Years'}, {result.diff.months}{' '}
              {result.diff.months === 1 ? 'Month' : 'Months'}, {result.diff.days}{' '}
              {result.diff.days === 1 ? 'Day' : 'Days'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Total Days', value: result.diff.totalDays.toLocaleString() },
              {
                label: 'Weeks + Days',
                value: `${result.diff.totalWeeks.toLocaleString()}w ${result.diff.remainderDays}d`,
              },
              { label: 'Weekdays (Mon–Fri)', value: result.diff.weekdays.toLocaleString() },
              { label: 'Weekend Days', value: result.diff.weekends.toLocaleString() },
              { label: 'Total Hours', value: (result.diff.totalDays * 24).toLocaleString() },
              { label: 'Total Minutes', value: (result.diff.totalDays * 1440).toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
              >
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1 font-mono text-base font-bold tabular-nums text-slate-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
