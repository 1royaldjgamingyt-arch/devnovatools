import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { calculateCalendarDiff, parseIsoDateUtc, toIsoDateString } from '../utils/dateMath';

export const DaysBetweenDatesTool: React.FC = () => {
  const todayStr = useMemo(() => toIsoDateString(new Date()), []);
  const plus90Str = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return toIsoDateString(d);
  }, []);

  const [fromDate, setFromDate] = useState<string>(todayStr);
  const [toDate, setToDate] = useState<string>(plus90Str);
  const [includeEnd, setIncludeEnd] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    const startUtc = parseIsoDateUtc(fromDate);
    const endUtc = parseIsoDateUtc(toDate);
    if (!startUtc || !endUtc) {
      return { valid: false as const, error: 'Please select two valid calendar dates.' };
    }
    return { valid: true as const, diff: calculateCalendarDiff(startUtc, endUtc, includeEnd) };
  }, [fromDate, toDate, includeEnd]);

  const applyOffsetDays = (days: number) => {
    const base = parseIsoDateUtc(fromDate) ?? parseIsoDateUtc(todayStr)!;
    const next = new Date(base.getTime());
    next.setUTCDate(next.getUTCDate() + days);
    const y = next.getUTCFullYear();
    const m = String(next.getUTCMonth() + 1).padStart(2, '0');
    const d = String(next.getUTCDate()).padStart(2, '0');
    setToDate(`${y}-${m}-${d}`);
  };

  const handleReset = () => {
    setFromDate(todayStr);
    setToDate(plus90Str);
    setIncludeEnd(false);
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    const { diff } = result;
    const ok = await copyToClipboard(
      `${diff.totalDays.toLocaleString()} days between ${fromDate} and ${toDate} (${diff.weekdays.toLocaleString()} business days, ${diff.weekends.toLocaleString()} weekend days)`
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dbd-from" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              From Date
            </label>
            <input
              id="dbd-from"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="dbd-to" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              To Date
            </label>
            <input
              id="dbd-to"
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Jump From Date:</span>
            {[
              { label: '+7d', days: 7 },
              { label: '+30d', days: 30 },
              { label: '+90d', days: 90 },
              { label: '+180d', days: 180 },
              { label: '+365d', days: 365 },
            ].map((p) => (
              <button
                key={p.days}
                type="button"
                onClick={() => applyOffsetDays(p.days)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200 hover:border-blue-500/40"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 mr-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeEnd}
                onChange={(e) => setIncludeEnd(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Include end date
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {!result.valid ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {result.error}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 p-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Total Calendar Days</p>
              <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
                {result.diff.totalDays.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                {result.diff.totalWeeks.toLocaleString()} weeks and {result.diff.remainderDays}{' '}
                {result.diff.remainderDays === 1 ? 'day' : 'days'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Business Days (Mon–Fri)</p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {result.diff.weekdays.toLocaleString()}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Weekend Days (Sat–Sun)</p>
            <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
              {result.diff.weekends.toLocaleString()}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
