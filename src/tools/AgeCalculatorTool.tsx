import React, { useMemo, useState } from 'react';
import { AlertCircle, Calendar, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const DEFAULT_DOB = '1996-05-15';

interface CalendarDateParts {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDateStrict(iso: string): CalendarDateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  // Verify calendar validity (rejects e.g. 2023-02-29 or 2026-04-31)
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function toUtcMs(parts: CalendarDateParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function daysInMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
}

function getBirthdayPartsInYear(year: number, birthMonth: number, birthDay: number): CalendarDateParts {
  // Clamp Feb 29 to Feb 28 in non-leap years so next birthday never shifts into March
  const clampedDay = Math.min(birthDay, daysInMonth(year, birthMonth));
  return { year, month: birthMonth, day: clampedDay };
}

function pluralize(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

export const AgeCalculatorTool: React.FC = () => {
  const todayISO = getTodayISO();
  const [birthDate, setBirthDate] = useState<string>(DEFAULT_DOB);
  const [targetDate, setTargetDate] = useState<string>(todayISO);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (!birthDate) {
      return { error: 'Please select a valid date of birth.' };
    }
    if (!targetDate) {
      return { error: 'Please select a target date to calculate age against.' };
    }

    const dob = parseIsoDateStrict(birthDate);
    const ref = parseIsoDateStrict(targetDate);
    const today = parseIsoDateStrict(todayISO);

    if (!dob || !ref || !today) {
      return { error: 'Invalid calendar date. Please choose a valid date.' };
    }

    const dobUtc = toUtcMs(dob);
    const refUtc = toUtcMs(ref);
    const todayUtc = toUtcMs(today);

    if (dobUtc > todayUtc) {
      return { error: 'Date of birth cannot be in the future. Choose today or an earlier date.' };
    }
    if (dobUtc > refUtc) {
      return { error: 'Date of birth must be on or before the selected target date.' };
    }

    let years = ref.year - dob.year;
    let months = ref.month - dob.month;
    let days = ref.day - dob.day;

    if (days < 0) {
      const prevMonthYear = ref.month === 1 ? ref.year - 1 : ref.year;
      const prevMonth = ref.month === 1 ? 12 : ref.month - 1;
      days += daysInMonth(prevMonthYear, prevMonth);
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    // Exact DST-immune day count using UTC calendar timestamps
    const totalDays = Math.round((refUtc - dobUtc) / MS_PER_DAY);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;
    const totalMonths = years * 12 + months;

    let nextBirthdayParts = getBirthdayPartsInYear(ref.year, dob.month, dob.day);
    let nextBirthdayUtc = toUtcMs(nextBirthdayParts);
    if (nextBirthdayUtc <= refUtc) {
      nextBirthdayParts = getBirthdayPartsInYear(ref.year + 1, dob.month, dob.day);
      nextBirthdayUtc = toUtcMs(nextBirthdayParts);
    }
    const daysUntilBirthday = Math.round((nextBirthdayUtc - refUtc) / MS_PER_DAY);

    const bornWeekday = new Date(dobUtc).toLocaleDateString('en-US', {
      weekday: 'long',
      timeZone: 'UTC',
    });
    const nextBirthdayFormatted = new Date(nextBirthdayUtc).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });

    const isBirthdayToday =
      dob.month === ref.month &&
      Math.min(dob.day, daysInMonth(ref.year, dob.month)) === ref.day;

    const summaryText = `Age: ${pluralize(years, 'year', 'years')}, ${pluralize(
      months,
      'month',
      'months'
    )}, ${pluralize(days, 'day', 'days')} (Born on a ${bornWeekday}; Next birthday in ${pluralize(
      daysUntilBirthday,
      'day',
      'days'
    )} on ${nextBirthdayFormatted})`;

    return {
      years,
      months,
      days,
      totalMonths,
      totalWeeks,
      totalDays,
      totalHours,
      daysUntilBirthday,
      bornWeekday,
      nextBirthdayFormatted,
      isBirthdayToday,
      summaryText,
    };
  }, [birthDate, targetDate, todayISO]);

  const handleCopySummary = async () => {
    if ('error' in result) return;
    const ok = await copyToClipboard(result.summaryText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setBirthDate(DEFAULT_DOB);
    setTargetDate(todayISO);
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dob-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date of Birth
            </label>
            <input
              id="dob-input"
              type="date"
              max={todayISO}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="target-date-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Calculate Age At Date
            </label>
            <input
              id="target-date-input"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to Today
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            disabled={'error' in result}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied Summary' : 'Copy Result'}
          </button>
        </div>
      </div>

      {'error' in result ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 text-sm font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          {result.error}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent p-6">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Exact Chronological Age</p>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-4xl">
              {result.years}{' '}
              <span className="text-lg font-medium text-slate-500 dark:text-slate-400">
                {result.years === 1 ? 'year' : 'years'}
              </span>{' '}
              {result.months}{' '}
              <span className="text-lg font-medium text-slate-500 dark:text-slate-400">
                {result.months === 1 ? 'month' : 'months'}
              </span>{' '}
              {result.days}{' '}
              <span className="text-lg font-medium text-slate-500 dark:text-slate-400">
                {result.days === 1 ? 'day' : 'days'}
              </span>
            </p>
            <p className="mt-2.5 flex flex-wrap items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
              <Calendar className="h-4 w-4 text-blue-500 shrink-0" aria-hidden="true" />
              <span>
                Born on a <strong className="font-semibold text-slate-900 dark:text-white">{result.bornWeekday}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {result.isBirthdayToday ? (
                  <strong className="font-semibold text-emerald-600 dark:text-emerald-400">
                    Happy Birthday today! Next birthday in {pluralize(result.daysUntilBirthday, 'day', 'days')} (
                    {result.nextBirthdayFormatted})
                  </strong>
                ) : (
                  <>
                    Next birthday in{' '}
                    <strong className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      {result.daysUntilBirthday}
                    </strong>{' '}
                    {result.daysUntilBirthday === 1 ? 'day' : 'days'} ({result.nextBirthdayFormatted})
                  </>
                )}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Months', value: result.totalMonths.toLocaleString() },
              { label: 'Total Weeks', value: result.totalWeeks.toLocaleString() },
              { label: 'Total Days', value: result.totalDays.toLocaleString() },
              { label: 'Total Hours', value: result.totalHours.toLocaleString() },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
