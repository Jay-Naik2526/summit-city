import type { Day, Plan, Problem, Push, Week } from '../types';
import { addDays, diffDays } from './dates';

const DAY_OFFSET: Record<Day, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

/** How many weeks a given plan week has been pushed back */
export function shiftFor(week: number, pushes: Push[]): number {
  return pushes.filter((p) => p.fromWeek <= week).length;
}

export interface ScheduledWeek extends Week {
  /** Effective dates after pushes */
  effStart: string;
  effEnd: string;
  shift: number;
}

export function scheduleWeeks(plan: Plan, pushes: Push[]): ScheduledWeek[] {
  return plan.weeks.map((w) => {
    const shift = shiftFor(w.week, pushes);
    return { ...w, shift, effStart: addDays(w.start, shift * 7), effEnd: addDays(w.end, shift * 7) };
  });
}

export function problemDate(p: Problem, weeks: ScheduledWeek[]): string {
  const w = weeks[p.week - 1];
  return addDays(w.effStart, DAY_OFFSET[p.day]);
}

export interface WeekPosition {
  /** The plan week whose dates contain today, or the nearest one */
  week: number;
  /** before = plan not started, after = plan finished */
  phase: 'before' | 'during' | 'after';
  /** 0..1 through that week */
  fraction: number;
}

export function currentWeek(weeks: ScheduledWeek[], today: string): WeekPosition {
  const first = weeks[0];
  const last = weeks[weeks.length - 1];
  if (today < first.effStart) return { week: first.week, phase: 'before', fraction: 0 };
  if (today > last.effEnd) return { week: last.week, phase: 'after', fraction: 1 };
  for (const w of weeks) {
    if (today >= w.effStart && today <= w.effEnd) {
      return { week: w.week, phase: 'during', fraction: (diffDays(w.effStart, today) + 1) / 7 };
    }
  }
  // Today falls in a gap left by a push: that is the pushed week's rest week
  const next = weeks.find((w) => w.effStart > today)!;
  return { week: next.week, phase: 'during', fraction: 0 };
}

/**
 * Push the plan back by one week, starting at the current week (or the first
 * week if the plan has not started). Earlier weeks keep their dates, so
 * nothing already logged moves.
 */
export function makePush(weeks: ScheduledWeek[], today: string): Push {
  const pos = currentWeek(weeks, today);
  return { fromWeek: pos.week, at: today };
}

/** Problems whose scheduled date is before today */
export function plannedDoneBy(plan: Plan, weeks: ScheduledWeek[], today: string): number {
  return plan.problems.filter((p) => problemDate(p, weeks) < today).length;
}
