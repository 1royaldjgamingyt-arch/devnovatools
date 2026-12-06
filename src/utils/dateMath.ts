/**
 * Timezone-safe calendar date helpers using UTC midnight representations
 * so DST shifts never cause off-by-one day errors.
 */

export function toIsoDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateUtc(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export interface CalendarDiff {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  remainderDays: number;
  weekdays: number;
  weekends: number;
  isInverted: boolean;
}

export function calculateCalendarDiff(
  startUtc: Date,
  endUtc: Date,
  includeEndDate = false
): CalendarDiff {
  const isInverted = endUtc.getTime() < startUtc.getTime();
  const from = isInverted ? new Date(endUtc.getTime()) : new Date(startUtc.getTime());
  const to = isInverted ? new Date(startUtc.getTime()) : new Date(endUtc.getTime());

  const effectiveTo = new Date(to.getTime());
  if (includeEndDate) {
    effectiveTo.setUTCDate(effectiveTo.getUTCDate() + 1);
  }

  const msPerDay = 86_400_000;
  const totalDays = Math.round((effectiveTo.getTime() - from.getTime()) / msPerDay);

  let years = effectiveTo.getUTCFullYear() - from.getUTCFullYear();
  let months = effectiveTo.getUTCMonth() - from.getUTCMonth();
  let days = effectiveTo.getUTCDate() - from.getUTCDate();

  if (days < 0) {
    const prevMonthLastDay = new Date(
      Date.UTC(effectiveTo.getUTCFullYear(), effectiveTo.getUTCMonth(), 0)
    ).getUTCDate();
    days += prevMonthLastDay;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  // Exact O(1) weekday/weekend calculation across any date span (even centuries)
  const fullWeeks = Math.floor(totalDays / 7);
  let weekdays = fullWeeks * 5;
  let weekends = fullWeeks * 2;
  const extraDays = totalDays % 7;
  const startDow = from.getUTCDay();
  for (let i = 0; i < extraDays; i++) {
    const dow = (startDow + i) % 7;
    if (dow === 0 || dow === 6) {
      weekends += 1;
    } else {
      weekdays += 1;
    }
  }

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: fullWeeks,
    remainderDays: extraDays,
    weekdays,
    weekends,
    isInverted,
  };
}
