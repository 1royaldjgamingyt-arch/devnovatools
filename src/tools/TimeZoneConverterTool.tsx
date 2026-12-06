import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

interface ZoneOption {
  iana: string;
  label: string;
  region: string;
}

const WORLD_ZONES: ZoneOption[] = [
  { iana: 'UTC', label: 'UTC (Coordinated Universal Time)', region: 'Global' },
  { iana: 'America/New_York', label: 'New York (EST / EDT)', region: 'North America' },
  { iana: 'America/Chicago', label: 'Chicago (CST / CDT)', region: 'North America' },
  { iana: 'America/Denver', label: 'Denver (MST / MDT)', region: 'North America' },
  { iana: 'America/Los_Angeles', label: 'Los Angeles (PST / PDT)', region: 'North America' },
  { iana: 'America/Toronto', label: 'Toronto (EST / EDT)', region: 'Canada' },
  { iana: 'America/Vancouver', label: 'Vancouver (PST / PDT)', region: 'Canada' },
  { iana: 'Europe/London', label: 'London (GMT / BST)', region: 'UK & Europe' },
  { iana: 'Europe/Dublin', label: 'Dublin (GMT / IST)', region: 'UK & Europe' },
  { iana: 'Europe/Paris', label: 'Paris / Berlin (CET / CEST)', region: 'UK & Europe' },
  { iana: 'Asia/Dubai', label: 'Dubai (GST)', region: 'Middle East' },
  { iana: 'Asia/Kolkata', label: 'Mumbai / New Delhi (IST)', region: 'Asia' },
  { iana: 'Asia/Singapore', label: 'Singapore (SGT)', region: 'Asia' },
  { iana: 'Asia/Tokyo', label: 'Tokyo (JST)', region: 'Asia' },
  { iana: 'Australia/Sydney', label: 'Sydney (AEST / AEDT)', region: 'Australia & NZ' },
  { iana: 'Australia/Melbourne', label: 'Melbourne (AEST / AEDT)', region: 'Australia & NZ' },
  { iana: 'Pacific/Auckland', label: 'Auckland (NZST / NZDT)', region: 'Australia & NZ' },
];

const DEFAULT_COMPARE = [
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Australia/Sydney',
  'Asia/Tokyo',
  'UTC',
];

/**
 * Convert a wall-clock date+time in a given IANA time zone into an exact UTC Date instant
 * using two-step Intl.DateTimeFormat offset resolution (100% browser-native, DST-aware).
 */
function zonedWallTimeToUtc(dateStr: string, timeStr: string, timeZone: string): Date | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const tm = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
  if (!dm || !tm) return null;

  const year = Number(dm[1]);
  const month = Number(dm[2]);
  const day = Number(dm[3]);
  const hour = Number(tm[1]);
  const minute = Number(tm[2]);

  const targetWallMs = Date.UTC(year, month - 1, day, hour, minute, 0);

  const getWallMsForInstant = (instantMs: number) => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(new Date(instantMs));
    const lookup = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const h = Number(lookup.hour) % 24;
    return Date.UTC(
      Number(lookup.year),
      Number(lookup.month) - 1,
      Number(lookup.day),
      h,
      Number(lookup.minute),
      Number(lookup.second)
    );
  };

  // Refine twice to handle DST transition boundaries accurately
  let guess = targetWallMs;
  for (let i = 0; i < 2; i++) {
    const observedWall = getWallMsForInstant(guess);
    guess += targetWallMs - observedWall;
  }
  return new Date(guess);
}

function formatInZone(date: Date, timeZone: string, use24h: boolean) {
  const timeFormatted = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hour12: !use24h,
  }).format(date);

  const dateFormatted = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);

  const tzParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);
  const offset = tzParts.find((p) => p.type === 'timeZoneName')?.value ?? '';

  const hour24Parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const hour24 = Number(hour24Parts.find((p) => p.type === 'hour')?.value ?? '12') % 24;

  return {
    timeFormatted,
    dateFormatted,
    offset,
    isBusinessHours: hour24 >= 9 && hour24 < 17,
  };
}

export const TimeZoneConverterTool: React.FC = () => {
  const nowDefaults = useMemo(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return {
      date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
    };
  }, []);

  const [sourceZone, setSourceZone] = useState<string>('America/New_York');
  const [dateStr, setDateStr] = useState<string>(nowDefaults.date);
  const [timeStr, setTimeStr] = useState<string>('09:00');
  const [selectedZones, setSelectedZones] = useState<string[]>(DEFAULT_COMPARE);
  const [use24h, setUse24h] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const utcInstant = useMemo(
    () => zonedWallTimeToUtc(dateStr, timeStr, sourceZone),
    [dateStr, timeStr, sourceZone]
  );

  const convertedList = useMemo(() => {
    if (!utcInstant) return [];
    return selectedZones.map((iana) => {
      const meta = WORLD_ZONES.find((z) => z.iana === iana) ?? { iana, label: iana, region: '' };
      return {
        ...meta,
        ...formatInZone(utcInstant, iana, use24h),
      };
    });
  }, [utcInstant, selectedZones, use24h]);

  const toggleZone = (iana: string) => {
    setSelectedZones((prev) =>
      prev.includes(iana)
        ? prev.length > 1
          ? prev.filter((z) => z !== iana)
          : prev
        : [...prev, iana]
    );
  };

  const handleReset = () => {
    setSourceZone('America/New_York');
    setDateStr(nowDefaults.date);
    setTimeStr('09:00');
    setSelectedZones(DEFAULT_COMPARE);
    setUse24h(false);
  };

  const handleCopySchedule = async () => {
    if (convertedList.length === 0) return;
    const text = convertedList
      .map((item) => `${item.label}: ${item.timeFormatted} — ${item.dateFormatted} (${item.offset})`)
      .join('\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="tz-source" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Source Time Zone
            </label>
            <select
              id="tz-source"
              value={sourceZone}
              onChange={(e) => setSourceZone(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {WORLD_ZONES.map((z) => (
                <option key={z.iana} value={z.iana}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tz-date" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Date in Source Zone
            </label>
            <input
              id="tz-date"
              type="date"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="tz-time" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Time in Source Zone
            </label>
            <input
              id="tz-time"
              type="time"
              value={timeStr}
              onChange={(e) => setTimeStr(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={use24h}
              onChange={(e) => setUse24h(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Use 24-hour clock format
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
              disabled={!utcInstant}
              onClick={handleCopySchedule}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Schedule' : 'Copy All Times'}
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Select Cities to Compare
        </p>
        <div className="flex flex-wrap gap-2">
          {WORLD_ZONES.map((z) => {
            const active = selectedZones.includes(z.iana);
            return (
              <button
                key={z.iana}
                type="button"
                onClick={() => toggleZone(z.iana)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300 hover:border-blue-500/40'
                }`}
              >
                {z.label.split(' (')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {!utcInstant ? (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          Please select a valid date and time.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {convertedList.map((item) => (
            <div
              key={item.iana}
              className={`rounded-2xl border p-4 space-y-2 ${
                item.iana === sourceZone
                  ? 'border-blue-500/40 bg-blue-50/50 dark:bg-blue-500/10'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {item.label}
                </p>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    item.isBusinessHours
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {item.isBusinessHours ? 'Work Hours' : 'Off Hours'}
                </span>
              </div>
              <p className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {item.timeFormatted}
              </p>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{item.dateFormatted}</span>
                <span className="font-mono">{item.offset}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
