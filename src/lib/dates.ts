/** Calendar dates are kept as local yyyy-mm-dd strings everywhere. */

const DAY_MS = 86_400_000;

export function fromISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // noon avoids DST edges
}

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Whole days from a to b (b − a) */
export function diffDays(a: string, b: string): number {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / DAY_MS);
}

/** Monday of the week containing iso */
export function mondayOf(iso: string): string {
  const d = fromISO(iso);
  const offset = (d.getDay() + 6) % 7;
  return addDays(iso, -offset);
}

/**
 * Today's local date. `?today=2027-02-10` in the URL overrides it, which is
 * handy for checking how the app looks later in the plan.
 */
export function todayISO(): string {
  if (typeof window !== 'undefined') {
    const q = new URLSearchParams(window.location.search).get('today');
    if (q && /^\d{4}-\d{2}-\d{2}$/.test(q)) return q;
  }
  return toISO(new Date());
}

const fmtShort = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' });
const fmtLong = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const fmtMonthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' });

export const formatShort = (iso: string) => fmtShort.format(fromISO(iso));
export const formatLong = (iso: string) => fmtLong.format(fromISO(iso));
export const formatMonthYear = (iso: string) => fmtMonthYear.format(fromISO(iso));

export function formatRange(start: string, end: string): string {
  return `${formatShort(start)} – ${formatShort(end)}`;
}

/** "today", "tomorrow", "in 3 days", "2 days ago", or a date after a week */
export function relativeDay(iso: string, today: string): string {
  const n = diffDays(today, iso);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  if (n > 1 && n <= 7) return `in ${n} days`;
  if (n < -1 && n >= -7) return `${-n} days ago`;
  return formatLong(iso);
}
