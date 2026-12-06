import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

function formatLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const CountdownCalculatorTool: React.FC = () => {
  const defaultTarget = useMemo(() => {
    const now = new Date();
    const nextYear = new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
    return formatLocalDateTimeInput(nextYear);
  }, []);

  const [eventName, setEventName] = useState<string>('New Year’s Day');
  const [targetInput, setTargetInput] = useState<string>(defaultTarget);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const breakdown = useMemo(() => {
    if (!targetInput) return { valid: false as const, error: 'Select a target date and time.' };
    const target = new Date(targetInput);
    if (Number.isNaN(target.getTime())) {
      return { valid: false as const, error: 'Invalid date or time value.' };
    }
    const diffMs = target.getTime() - nowMs;
    const isPast = diffMs < 0;
    const absSec = Math.floor(Math.abs(diffMs) / 1000);

    const days = Math.floor(absSec / 86400);
    const hours = Math.floor((absSec % 86400) / 3600);
    const minutes = Math.floor((absSec % 3600) / 60);
    const seconds = absSec % 60;

    return {
      valid: true as const,
      isPast,
      days,
      hours,
      minutes,
      seconds,
      totalHours: Math.floor(absSec / 3600),
      totalMinutes: Math.floor(absSec / 60),
      totalSeconds: absSec,
      targetLocale: target.toLocaleString(),
    };
  }, [targetInput, nowMs]);

  const setPreset = (label: string, offsetMs?: number, explicitDate?: Date) => {
    setEventName(label);
    const dt = explicitDate ?? new Date(Date.now() + (offsetMs ?? 0));
    setTargetInput(formatLocalDateTimeInput(dt));
  };

  const handleReset = () => {
    setEventName('New Year’s Day');
    setTargetInput(defaultTarget);
  };

  const handleCopy = async () => {
    if (!breakdown.valid) return;
    const label = eventName.trim() || 'Target Event';
    const relation = breakdown.isPast ? 'elapsed since' : 'remaining until';
    const text = `${breakdown.days}d ${breakdown.hours}h ${breakdown.minutes}m ${breakdown.seconds}s ${relation} ${label} (${breakdown.targetLocale})`;
    const ok = await copyToClipboard(text);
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
            <label htmlFor="cd-name" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Event Name (Optional)
            </label>
            <input
              id="cd-name"
              type="text"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g., Product Launch, Vacation"
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="cd-target" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Target Date & Time (Local)
            </label>
            <input
              id="cd-target"
              type="datetime-local"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Presets:</span>
            <button
              type="button"
              onClick={() => setPreset('In 24 Hours', 24 * 3600 * 1000)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
            >
              +24 Hours
            </button>
            <button
              type="button"
              onClick={() => setPreset('Next Week', 7 * 86400 * 1000)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
            >
              +7 Days
            </button>
            <button
              type="button"
              onClick={() => setPreset('30-Day Milestone', 30 * 86400 * 1000)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
            >
              +30 Days
            </button>
            <button
              type="button"
              onClick={() =>
                setPreset('New Year’s Day', undefined, new Date(new Date().getFullYear() + 1, 0, 1, 0, 0, 0))
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs text-slate-700 dark:text-slate-200"
            >
              Next New Year
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              disabled={!breakdown.valid}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Countdown'}
            </button>
          </div>
        </div>
      </div>

      {!breakdown.valid ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {breakdown.error}
        </p>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-indigo-600/10 to-violet-600/10 p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              {breakdown.isPast ? 'Time Elapsed Since' : 'Countdown Until'}{' '}
              {eventName.trim() || 'Target Date'}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Days', value: breakdown.days.toLocaleString() },
                { label: 'Hours', value: String(breakdown.hours).padStart(2, '0') },
                { label: 'Minutes', value: String(breakdown.minutes).padStart(2, '0') },
                { label: 'Seconds', value: String(breakdown.seconds).padStart(2, '0') },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-xl border border-white/40 dark:border-slate-800 bg-white/80 dark:bg-navy-900/90 p-4"
                >
                  <p className="font-mono text-3xl sm:text-4xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {unit.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {unit.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-600 dark:text-slate-400">
              Target: <span className="font-mono">{breakdown.targetLocale}</span> · Total:{' '}
              <span className="font-mono">{breakdown.totalHours.toLocaleString()} hours</span> (
              <span className="font-mono">{breakdown.totalSeconds.toLocaleString()} seconds</span>)
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
