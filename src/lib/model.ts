import type { AppState, Module, Plan, Problem, Result } from '../types';
import type { Course } from '../data/courses';
import { diffDays, fromISO } from './dates';
import { isDue, isOverdue, revisionState, sortAttempts, type RevisionState } from './revision';
import {
  currentWeek,
  plannedDoneBy,
  problemDate,
  scheduleWeeks,
  type ScheduledWeek,
  type WeekPosition,
} from './schedule';

export type Status = 'none' | Result;

export interface ProblemView extends Problem {
  /** Position in this account's plan, 1 to the plan's length */
  n: number;
  date: string;
  status: Status;
  revision: RevisionState;
  redoDue: boolean;
  redoOverdue: boolean;
  attemptCount: number;
  note: string;
}

export interface TopicView {
  name: string;
  index: number;
  problems: ProblemView[];
  attempted: number;
  solved: number;
  alone: number;
  /** Share of attempted problems whose latest result is solved alone */
  strength: number | null;
  complete: boolean;
  overdue: number;
  firstWeek: number;
}

export interface SubCourseView {
  slug: string;
  name: string;
  url: string;
  hours: number | null;
  modules: Module[];
  done: number;
  total: number;
}

export interface CourseView extends Omit<Course, 'courses'> {
  /** Every module across the program's courses, in order */
  modules: Module[];
  courses: SubCourseView[];
  url: string;
  hours: number;
  certificateUrl: string;
  done: number;
  total: number;
  progress: number;
  /** Share of the course window that has passed */
  expected: number;
  state: 'upcoming' | 'active' | 'finished-window';
  behind: boolean;
}

export interface Model {
  today: string;
  weeks: ScheduledWeek[];
  position: WeekPosition;
  problems: ProblemView[];
  /** Problems by their number in the original 150 */
  byId: Map<number, ProblemView>;
  topics: TopicView[];
  solved: number;
  attempted: number;
  plannedByToday: number;
  behindBy: number;
  /** First problem in plan order with no attempt yet */
  next: ProblemView | null;
  /** Problem scheduled for today, if any */
  scheduledToday: ProblemView | null;
  redosDue: ProblemView[];
  courses: CourseView[];
  currentCourse: CourseView | null;
}

export function statusOf(state: AppState, id: number): Status {
  const list = state.attempts[id];
  if (!list || list.length === 0) return 'none';
  return sortAttempts(list)[list.length - 1].result;
}

export function buildModel(plan: Plan, courseList: Course[], state: AppState, today: string): Model {
  const weeks = scheduleWeeks(plan, state.pushes);
  const position = currentWeek(weeks, today);

  const problems: ProblemView[] = plan.problems.map((p, i) => {
    const list = state.attempts[p.id] ?? [];
    const revision = revisionState(list);
    return {
      ...p,
      n: i + 1,
      date: problemDate(p, weeks),
      status: statusOf(state, p.id),
      revision,
      redoDue: isDue(revision, today),
      redoOverdue: isOverdue(revision, today),
      attemptCount: list.length,
      note: state.notes[p.id] ?? '',
    };
  });

  const topics: TopicView[] = plan.topics.map((name, index) => {
    const ps = problems.filter((p) => p.topic === name);
    const attempted = ps.filter((p) => p.status !== 'none').length;
    const solved = ps.filter((p) => p.status === 'alone' || p.status === 'hint').length;
    const alone = ps.filter((p) => p.status === 'alone').length;
    return {
      name,
      index,
      problems: ps,
      attempted,
      solved,
      alone,
      strength: attempted ? alone / attempted : null,
      complete: solved === ps.length,
      overdue: ps.filter((p) => p.redoOverdue).length,
      firstWeek: Math.min(...ps.map((p) => p.week)),
    };
  });

  const solved = problems.filter((p) => p.status === 'alone' || p.status === 'hint').length;
  const attempted = problems.filter((p) => p.status !== 'none').length;
  const plannedByToday = plannedDoneBy(plan, weeks, today);
  const next = problems.find((p) => p.status === 'none') ?? null;
  const scheduledToday = problems.find((p) => p.date === today) ?? null;
  const redosDue = problems
    .filter((p) => p.redoDue)
    .sort((a, b) => (a.revision.due! < b.revision.due! ? -1 : a.revision.due! > b.revision.due! ? 1 : a.id - b.id));

  const courses = courseList.map((c) => courseView(c, state, today));
  const currentCourse =
    courses.find((c) => c.state === 'active' && c.progress < 1) ??
    courses.find((c) => c.progress < 1 && c.state !== 'upcoming') ??
    courses.find((c) => c.progress < 1) ??
    null;

  return {
    today,
    weeks,
    position,
    problems,
    byId: new Map(problems.map((p) => [p.id, p])),
    topics,
    solved,
    attempted,
    plannedByToday,
    behindBy: Math.max(0, plannedByToday - attempted),
    next,
    scheduledToday,
    redosDue,
    courses,
    currentCourse,
  };
}

export function courseView(c: Course, state: AppState, today: string): CourseView {
  const cs = state.courses[c.id] ?? { done: {}, certificateUrl: '' };
  const courses: SubCourseView[] = c.courses.map((sc) => {
    const modules = sc.modules.map((name, i) => {
      const id = `${sc.slug}:${i}`;
      return { id, name, done: id in cs.done, doneAt: cs.done[id] ?? null };
    });
    return { ...sc, modules, done: modules.filter((m) => m.done).length, total: modules.length };
  });
  const modules = courses.flatMap((sc) => sc.modules);
  const total = modules.length;
  const done = modules.filter((m) => m.done).length;
  const hours = Math.round(c.courses.reduce((a, sc) => a + (sc.hours ?? 0), 0));
  const progress = total ? done / total : 0;
  const span = diffDays(c.start, c.end) + 1;
  const elapsed = Math.min(Math.max(diffDays(c.start, today) + 1, 0), span);
  const expected = elapsed / span;
  const state_: CourseView['state'] = today < c.start ? 'upcoming' : today > c.end ? 'finished-window' : 'active';
  // Behind when the share of modules done trails the share of time passed by
  // more than one module's worth (or any time is gone and nothing is listed).
  const slack = total ? 1 / total : 0;
  const behind = state_ !== 'upcoming' && progress < 1 && (total === 0 ? expected > 0.1 : progress + slack < expected);
  return { ...c, courses, modules, hours, certificateUrl: cs.certificateUrl, done, total, progress, expected, state: state_, behind };
}

/** Distinct problems attempted per day, for the heatmap */
export function activityByDay(state: AppState): Map<string, number> {
  const days = new Map<string, Set<string>>();
  for (const [id, list] of Object.entries(state.attempts)) {
    for (const a of list) {
      if (!days.has(a.date)) days.set(a.date, new Set());
      days.get(a.date)!.add(id);
    }
  }
  return new Map([...days].map(([d, s]) => [d, s.size]));
}

export const KEEP_TARGET = 3;

/**
 * Weekly streak. A calendar week (Mon to Sun) is kept when at least 3 distinct
 * problems were worked on, first tries or redos. Rest days never break it. The
 * week in progress only counts once it is kept, so it never breaks the streak
 * either.
 */
export function weeklyStreak(state: AppState, today: string) {
  const perWeek = new Map<string, Set<string>>();
  for (const [id, list] of Object.entries(state.attempts)) {
    for (const a of list) {
      const wk = mondayKey(a.date);
      if (!perWeek.has(wk)) perWeek.set(wk, new Set());
      perWeek.get(wk)!.add(id);
    }
  }
  const kept = (wk: string) => (perWeek.get(wk)?.size ?? 0) >= KEEP_TARGET;
  const thisWeek = mondayKey(today);
  const thisCount = perWeek.get(thisWeek)?.size ?? 0;

  let current = 0;
  let cursor = kept(thisWeek) ? thisWeek : shiftWeek(thisWeek, -1);
  while (kept(cursor)) {
    current++;
    cursor = shiftWeek(cursor, -1);
  }

  let best = 0;
  const keys = [...perWeek.keys()].filter(kept).sort();
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    run = prev && shiftWeek(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best, thisWeekCount: thisCount, keptWeeks: new Set(keys) };
}

function mondayKey(iso: string): string {
  const d = fromISO(iso);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return isoOf(d);
}

function shiftWeek(monday: string, n: number): string {
  const d = fromISO(monday);
  d.setDate(d.getDate() + n * 7);
  return isoOf(d);
}

function isoOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export { mondayKey };
