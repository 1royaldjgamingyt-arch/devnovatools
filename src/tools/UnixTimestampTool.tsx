import React, { useEffect, useState } from 'react';
import { Check, Copy, Pause, Play, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

function formatRelativeSeconds(diffSec: number): string {
  const abs = Math.abs(diffSec);
  if (abs < 60) return `${abs}s ${diffSec >= 0 ? 'ago' : 'from now'}`;
  if (abs < 3600) return `${Math.floor(abs / 60)}m ${diffSec >= 0 ? 'ago' : 'from now'}`;
  if (abs < 86400) return `${Math.floor(abs / 3600)}h ${diffSec >= 0 ? 'ago' : 'from now'}`;
  return `${Math.floor(abs / 86400).toLocaleString()} days ${diffSec >= 0 ? 'ago' : 'from now'}`;
}

export const UnixTimestampTool: React.FC = () => {
  const [nowSec, setNowSec] = useState<number>(() => Math.floor(Date.now() / 1000));
  const [paused, setPaused] = useState<boolean>(false);
  const [epochInput, setEpochInput] = useState<string>(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState<string>(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setNowSec(Math.floor(Date.now() / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused]);

  const trimmedEpoch = epochInput.trim();
  const parsedEpochNum = Number(trimmedEpoch);
  const isMillis = Math.abs(parsedEpochNum) > 1e11;
  const epochMs =
    Number.isFinite(parsedEpochNum) && trimmedEpoch !== ''
      ? isMillis
        ? parsedEpochNum
        : parsedEpochNum * 1000
      : NaN;
  const epochDate = Number.isFinite(epochMs) ? new Date(epochMs) : null;
  const validEpochDate = epochDate && !Number.isNaN(epochDate.getTime()) ? epochDate : null;

  const humanDateObj = dateInput ? new Date(dateInput) : null;
  const validHumanMs =
    humanDateObj && !Number.isNaN(humanDateObj.getTime()) ? humanDateObj.getTime() : null;

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const handleUseNow = () => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    setEpochInput(String(Math.floor(d.getTime() / 1000)));
    setDateInput(
      `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-600/10 to-indigo-600/10 p-5">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
            Current Unix Epoch (Seconds)
          </p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {nowSec}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseNow}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Sync to Now
          </button>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button
            type="button"
            onClick={() => handleCopy('now', String(nowSec))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white whitespace-nowrap"
          >
            {copiedId === 'now' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedId === 'now' ? 'Copied' : 'Copy Epoch'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Unix Timestamp to Date
            </h3>
            {validEpochDate && (
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Detected: {isMillis ? 'Milliseconds' : 'Seconds'}
              </span>
            )}
          </div>
          <div>
            <label htmlFor="epoch-field" className="block text-xs text-slate-500 dark:text-slate-400">
              Epoch seconds (10 digits) or milliseconds (13 digits)
            </label>
            <input
              id="epoch-field"
              type="text"
              value={epochInput}
              onChange={(e) => setEpochInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
          {validEpochDate ? (
            <dl className="space-y-2.5 text-sm">
              {[
                { id: 'iso', label: 'ISO 8601 (UTC)', value: validEpochDate.toISOString() },
                { id: 'local', label: 'Local Time', value: validEpochDate.toLocaleString() },
                { id: 'utc', label: 'UTC String', value: validEpochDate.toUTCString() },
                {
                  id: 'rel',
                  label: 'Relative',
                  value: formatRelativeSeconds(nowSec - Math.floor(validEpochDate.getTime() / 1000)),
                },
              ].map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 last:border-b-0 last:pb-0"
                >
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{row.label}</dt>
                  <div className="flex items-center gap-2 min-w-0">
                    <dd className="truncate font-mono text-xs text-slate-900 dark:text-white">
                      {row.value}
                    </dd>
                    <button
                      type="button"
                      onClick={() => handleCopy(row.id, row.value)}
                      aria-label={`Copy ${row.label}`}
                      className="rounded p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {copiedId === row.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </dl>
          ) : (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              Enter a valid numeric Unix timestamp.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Human Date to Unix Timestamp
          </h3>
          <div>
            <label htmlFor="human-date-field" className="block text-xs text-slate-500 dark:text-slate-400">
              Select local date and time
            </label>
            <input
              id="human-date-field"
              type="datetime-local"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          {validHumanMs !== null ? (
            <dl className="space-y-2.5 text-sm">
              {[
                {
                  id: 'sec',
                  label: 'Unix Seconds',
                  value: String(Math.floor(validHumanMs / 1000)),
                  accent: true,
                },
                { id: 'ms', label: 'Unix Milliseconds', value: String(validHumanMs), accent: false },
                {
                  id: 'human-iso',
                  label: 'ISO 8601 (UTC)',
                  value: new Date(validHumanMs).toISOString(),
                  accent: false,
                },
              ].map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 last:border-b-0 last:pb-0"
                >
                  <dt className="text-xs text-slate-500 dark:text-slate-400">{row.label}</dt>
                  <div className="flex items-center gap-2">
                    <dd
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        row.accent
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {row.value}
                    </dd>
                    <button
                      type="button"
                      onClick={() => handleCopy(row.id, row.value)}
                      aria-label={`Copy ${row.label}`}
                      className="rounded p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {copiedId === row.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </dl>
          ) : (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              Select a valid date and time.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
