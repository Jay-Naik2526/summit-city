import type { Attempt, Result } from '../types';
import { addDays } from './dates';

/** Days until each redo: after the first attempt, then after redo 1, then redo 2 */
export const INTERVALS = [3, 7, 21] as const;

export interface RevisionState {
  /** Redos still to pass: 3, 2, 1, or 0 when the cycle is complete */
  remaining: number;
  /** Which redo is next, 1 to 3; null when complete or never attempted */
  nextRedo: number | null;
  due: string | null;
  /** Result of the most recent attempt */
  last: Result | null;
}

export function sortAttempts(list: Attempt[]): Attempt[] {
  return [...list].sort((a, b) => (a.date === b.date ? a.at - b.at : a.date < b.date ? -1 : 1));
}

/**
 * The redo schedule is derived from the attempt history, so it can never get
 * out of sync with it (and imports restore it exactly).
 *
 * - First attempt, any result: redo 1 is due in 3 days.
 * - A redo solved alone moves to the next redo (7, then 21 days later).
 *   Passing redo 3 completes the cycle.
 * - A redo solved with a hint repeats the same redo after the same interval.
 * - A failed redo resets the cycle: redo 1 again, 3 days later.
 */
export function revisionState(list: Attempt[] | undefined): RevisionState {
  if (!list || list.length === 0) return { remaining: 3, nextRedo: null, due: null, last: null };
  const sorted = sortAttempts(list);
  let stage = 0; // index into INTERVALS for the next redo
  let due: string | null = null;
  let complete = false;

  sorted.forEach((a, i) => {
    if (i === 0 || complete) {
      // A new attempt after completion restarts nothing unless it fails
      if (complete && a.result !== 'failed') return;
      complete = false;
      stage = 0;
      due = addDays(a.date, INTERVALS[0]);
      return;
    }
    if (a.result === 'failed') {
      stage = 0;
    } else if (a.result === 'alone') {
      stage += 1;
      if (stage >= INTERVALS.length) {
        complete = true;
        due = null;
        return;
      }
    }
    due = addDays(a.date, INTERVALS[stage]);
  });

  const last = sorted[sorted.length - 1].result;
  if (complete) return { remaining: 0, nextRedo: null, due: null, last };
  return { remaining: INTERVALS.length - stage, nextRedo: stage + 1, due, last };
}

export function isDue(r: RevisionState, today: string): boolean {
  return r.due !== null && r.due <= today;
}

export function isOverdue(r: RevisionState, today: string): boolean {
  return r.due !== null && r.due < today;
}
