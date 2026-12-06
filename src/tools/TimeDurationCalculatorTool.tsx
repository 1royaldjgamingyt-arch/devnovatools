import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

interface DurationRow {
  id: number;
  sign: 1 | -1;
  hours: string;
  minutes: string;
  seconds: string;
}

function parseTimeToSeconds(timeStr: string): number | null {
  const parts = timeStr.split(':').map(Number);
  if (parts.length < 2 || parts.some((n) => !Number.isFinite(n))) return null;
  const [h, m, s = 0] = parts;
  return h * 3600 + m * 60 + s;
}

function formatHms(totalSeconds: number): { sign: string; h: number; m: number; s: number; text: string } {
  const neg = totalSeconds < 0;
  const abs = Math.abs(Math.round(totalSeconds));
  const h = Math.floor(abs / 3600);
  const m = Math.floor((abs % 3600) / 60);
  const s = abs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    sign: neg ? '-' : '',
    h,
    m,
    s,
    text: `${neg ? '-' : ''}${pad(h)}:${pad(m)}:${pad(s)}`,
  };
}

export const TimeDurationCalculatorTool: React.FC = () => {
  const [tab, setTab] = useState<'between' | 'add'>('between');
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('17:30');
  const [breakMinutes, setBreakMinutes] = useState<string>('30');
  const [overnight, setOvernight] = useState<boolean>(false);

  const [rows, setRows] = useState<DurationRow[]>([
    { id: 1, sign: 1, hours: '2', minutes: '45', seconds: '0' },
    { id: 2, sign: 1, hours: '1', minutes: '30', seconds: '15' },
  ]);
  const [copied, setCopied] = useState<boolean>(false);

  const betweenResult = useMemo(() => {
    const startSec = parseTimeToSeconds(startTime);
    const endSec = parseTimeToSeconds(endTime);
    if (startSec === null || endSec === null) {
      return { valid: false as const, error: 'Select valid start and end times.' };
    }
    const brk = Number(breakMinutes.trim() || '0');
    if (!Number.isFinite(brk) || brk < 0) {
      return { valid: false as const, error: 'Break duration must be 0 or greater.' };
    }

    let rawDiff = endSec - startSec;
    if (rawDiff < 0 || overnight) {
      if (rawDiff < 0) rawDiff += 86400;
      else if (overnight) rawDiff += 86400;
    }

    const netSec = rawDiff - Math.round(brk * 60);
    if (netSec < 0) {
      return {
        valid: false as const,
        error: 'Break deduction is longer than the elapsed shift duration.',
      };
    }

    const formatted = formatHms(netSec);
    return {
      valid: true as const,
      netSec,
      formatted,
      decimalHours: (netSec / 3600).toFixed(2),
      totalMinutes: (netSec / 60).toFixed(1),
    };
  }, [startTime, endTime, breakMinutes, overnight]);

  const addResult = useMemo(() => {
    let total = 0;
    for (const r of rows) {
      const h = Number(r.hours.trim() || '0');
      const m = Number(r.minutes.trim() || '0');
      const s = Number(r.seconds.trim() || '0');
      if (!Number.isFinite(h) || !Number.isFinite(m) || !Number.isFinite(s) || h < 0 || m < 0 || s < 0) {
        return { valid: false as const, error: 'Enter non-negative numbers for hours, minutes, and seconds.' };
      }
      total += r.sign * (h * 3600 + m * 60 + s);
    }
    return {
      valid: true as const,
      totalSec: total,
      formatted: formatHms(total),
      decimalHours: (total / 3600).toFixed(2),
      totalMinutes: (total / 60).toFixed(1),
    };
  }, [rows]);

  const addRow = () => {
    const nextId = rows.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    setRows((prev) => [...prev, { id: nextId, sign: 1, hours: '0', minutes: '15', seconds: '0' }]);
  };

  const updateRow = (id: number, patch: Partial<DurationRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRow = (id: number) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleReset = () => {
    if (tab === 'between') {
      setStartTime('09:00');
      setEndTime('17:30');
      setBreakMinutes('30');
      setOvernight(false);
    } else {
      setRows([
        { id: 1, sign: 1, hours: '2', minutes: '45', seconds: '0' },
        { id: 2, sign: 1, hours: '1', minutes: '30', seconds: '15' },
      ]);
    }
  };

  const activeValid = tab === 'between' ? betweenResult.valid : addResult.valid;
  const activeFormatted =
    tab === 'between'
      ? betweenResult.valid
        ? betweenResult.formatted
        : null
      : addResult.valid
      ? addResult.formatted
      : null;

  const handleCopy = async () => {
    if (!activeFormatted) return;
    const dec = tab === 'between' && betweenResult.valid
      ? betweenResult.decimalHours
      : addResult.valid
      ? addResult.decimalHours
      : '0';
    const ok = await copyToClipboard(`${activeFormatted.text} (${dec} hours)`);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1">
          <button
            type="button"
            onClick={() => setTab('between')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              tab === 'between'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Time Between Start & End
          </button>
          <button
            type="button"
            onClick={() => setTab('add')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
              tab === 'add'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Add / Subtract Durations
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {tab === 'between' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="td-start" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Start Time
              </label>
              <input
                id="td-start"
                type="time"
                step={1}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="td-end" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                End Time
              </label>
              <input
                id="td-end"
                type="time"
                step={1}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="td-break" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Unpaid Break (Minutes)
              </label>
              <input
                id="td-break"
                type="number"
                min={0}
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={overnight}
              onChange={(e) => setOvernight(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Add +24 hours (overnight shift ending next day)
          </label>

          {!betweenResult.valid && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {betweenResult.error}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
          {rows.map((row) => (
            <div key={row.id} className="grid grid-cols-[72px_1fr_1fr_1fr_auto] items-end gap-2 sm:gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400">Op</label>
                <select
                  value={row.sign}
                  onChange={(e) => updateRow(row.id, { sign: Number(e.target.value) as 1 | -1 })}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2 py-2 font-mono text-sm font-bold text-slate-900 dark:text-white"
                >
                  <option value={1}>+</option>
                  <option value={-1}>−</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400">Hours</label>
                <input
                  type="number"
                  min={0}
                  value={row.hours}
                  onChange={(e) => updateRow(row.id, { hours: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400">Minutes</label>
                <input
                  type="number"
                  min={0}
                  value={row.minutes}
                  onChange={(e) => updateRow(row.id, { minutes: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400">Seconds</label>
                <input
                  type="number"
                  min={0}
                  value={row.seconds}
                  onChange={(e) => updateRow(row.id, { seconds: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                disabled={rows.length <= 1}
                onClick={() => removeRow(row.id)}
                aria-label="Remove duration row"
                className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:text-red-500 disabled:opacity-30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Duration Entry
          </button>

          {!addResult.valid && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {addResult.error}
            </p>
          )}
        </div>
      )}

      {activeValid && activeFormatted && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 p-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Total Duration (HH:MM:SS)</p>
              <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {activeFormatted.text}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Decimal Hours (Timesheet)</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {tab === 'between' && betweenResult.valid
                ? betweenResult.decimalHours
                : addResult.valid
                ? addResult.decimalHours
                : '0'}{' '}
              hrs
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Minutes</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {tab === 'between' && betweenResult.valid
                ? betweenResult.totalMinutes
                : addResult.valid
                ? addResult.totalMinutes
                : '0'}{' '}
              min
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
