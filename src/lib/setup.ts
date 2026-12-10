import planJson from '../data/plan.json';
import tiers from '../data/tiers.json';
import extras from '../data/extras.json';
import programs from '../data/programs.json';
import { COURSES, type Course, type LandmarkKind, type ProgramCourse } from '../data/courses';
import { DEPTH_LABEL, ROLES, combineRoles, roleById, type Depth, type PrepSection, type Priority, type RoleId } from '../data/roles';
import type { Day, Difficulty, Lang, Plan, Problem, Week } from '../types';
import { addDays, diffDays, fromISO } from './dates';

/**
 * Each account has a setup: the plan and courses it climbs. The first account
 * keeps the original hand-made plan. Everyone else answers the questionnaire and
 * gets a plan built here from their answers. This file runs in the browser (to
 * preview) and on the server (which builds and stores the real one), so it has
 * no browser-only code.
 */

export const BASE_PLAN = planJson as Plan;
const PROGRAMS = programs as Record<string, { url: string; courses: ProgramCourse[] }>;
const BLIND = new Set((tiers as { blind75: number[] }).blind75);

export const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export type Level = 'new' | 'basics' | 'revising';

export interface Answers {
  /** Main role first, optional second */
  roles: RoleId[];
  /** First and last day, yyyy-mm-dd */
  start: string;
  end: string;
  /** Hours a week they can give, DSA and courses together */
  hours: number;
  days: Day[];
  level: Level;
  /** Topics they are already comfortable with */
  known: string[];
  lang: Lang;
  /** Companies they are aiming at; their most-asked problems come earlier */
  companies?: string[];
}

export interface CourseSlot {
  id: string;
  start: string;
  end: string;
  landmark: LandmarkKind;
  landmarkName: string;
}

export interface Setup {
  kind: 'original' | 'generated';
  answers?: Answers;
  plan?: Plan;
  courses?: CourseSlot[];
}

/* --------------------------------------------------------------- companies */

const TAGS = (extras as unknown as { companies: Record<string, [string, number, number][]> }).companies;

/** Companies that ask at least five of the 150, most first */
export const COMPANY_OPTIONS: string[] = (() => {
  const n = new Map<string, number>();
  for (const list of Object.values(TAGS)) for (const [c] of list) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n].filter(([, k]) => k >= 5).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c]) => c);
})();

export const companyLabel = (c: string) => (c === c.toLowerCase() ? c.toUpperCase() : c);

/** How much the chosen companies ask a problem: the sum of their frequencies */
function companyScore(id: number, companies: string[]): number {
  if (!companies.length) return 0;
  return (TAGS[String(id)] ?? []).reduce((a, [c, f]) => a + (companies.includes(c) ? f : 0), 0);
}

/* ---------------------------------------------------------------- programs */

export const PROGRAM_INFO: Record<string, { name: string; short: string }> = {
  'ibm-rag-agentic': { name: 'IBM RAG and Agentic AI Professional Certificate', short: 'IBM RAG & Agentic AI' },
  'ml-specialization': { name: 'Machine Learning Specialization', short: 'ML Specialization' },
  'aws-solutions-architect': { name: 'AWS Cloud Solutions Architect Professional Certificate', short: 'AWS Solutions Architect' },
  'pytorch-deep-learning': { name: 'PyTorch for Deep Learning Professional Certificate', short: 'PyTorch for Deep Learning' },
  'ml-in-production': { name: 'Machine Learning in Production', short: 'ML in Production' },
  'meta-back-end': { name: 'Meta Back-End Developer Professional Certificate', short: 'Meta Back-End Developer' },
  'deep-learning-specialization': { name: 'Deep Learning Specialization', short: 'Deep Learning Specialization' },
  'ibm-data-engineering': { name: 'IBM Data Engineering Professional Certificate', short: 'IBM Data Engineering' },
  'meta-front-end': { name: 'Meta Front-End Developer Professional Certificate', short: 'Meta Front-End Developer' },
  'ibm-full-stack': { name: 'IBM Full Stack Software Developer Professional Certificate', short: 'IBM Full Stack Developer' },
  'meta-android': { name: 'Meta Android Developer Professional Certificate', short: 'Meta Android Developer' },
  'google-data-analytics': { name: 'Google Data Analytics Professional Certificate', short: 'Google Data Analytics' },
  'ibm-data-science': { name: 'IBM Data Science Professional Certificate', short: 'IBM Data Science' },
  'ibm-devops': { name: 'IBM DevOps and Software Engineering Professional Certificate', short: 'IBM DevOps' },
  'google-cybersecurity': { name: 'Google Cybersecurity Professional Certificate', short: 'Google Cybersecurity' },
  'software-testing-automation': { name: 'Software Testing and Automation Specialization', short: 'Software Testing & Automation' },
  'google-business-intelligence': { name: 'Google Business Intelligence Professional Certificate', short: 'Google Business Intelligence' },
  'google-project-management': { name: 'Google Project Management Professional Certificate', short: 'Google Project Management' },
  'uci-iot': { name: 'An Introduction to Programming the Internet of Things Specialization', short: 'Internet of Things (UC Irvine)' },
};

export const programHours = (id: string) => Math.round((PROGRAMS[id]?.courses ?? []).reduce((a, c) => a + (c.hours ?? 0), 0));
export const programModules = (id: string) => (PROGRAMS[id]?.courses ?? []).reduce((a, c) => a + c.modules.length, 0);

const LANDMARKS: [LandmarkKind, string][] = [
  ['observatory', 'Observatory'],
  ['lab', 'Lab'],
  ['cloud', 'Cloud station'],
  ['forge', 'Forge'],
  ['launch', 'Launch pad'],
];

/** Turns stored course slots into full courses with their syllabus */
export function coursesFrom(slots: CourseSlot[]): Course[] {
  return slots
    .filter((s) => PROGRAMS[s.id] && PROGRAM_INFO[s.id])
    .map((s) => ({ ...s, ...PROGRAM_INFO[s.id], url: PROGRAMS[s.id].url, courses: PROGRAMS[s.id].courses }));
}

/* -------------------------------------------------------------- the answers */

const isISO = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(fromISO(v).getTime());
export const MIN_DAYS = 21;
export const MAX_DAYS = 3 * 366;

/** Checks answers from the browser. Throws with a message a person can act on */
export function validateAnswers(raw: unknown): Answers {
  if (typeof raw !== 'object' || raw === null) throw new Error('Answers missing');
  const a = raw as Record<string, unknown>;
  const roles = Array.isArray(a.roles) ? [...new Set(a.roles.map(String))] : [];
  if (roles.length < 1 || roles.length > 2) throw new Error('Pick one role, or two at most');
  for (const r of roles) if (!roleById(r)?.ready) throw new Error('That role is not open yet');
  if (!isISO(a.start) || !isISO(a.end)) throw new Error('Pick a start and an end date');
  const span = diffDays(a.start, a.end) + 1;
  if (span < MIN_DAYS) throw new Error('Give it at least 3 weeks between start and end');
  if (span > MAX_DAYS) throw new Error('Keep it within 3 years');
  const hours = Number(a.hours);
  if (!Number.isFinite(hours) || hours < 2 || hours > 60) throw new Error('Hours a week should be between 2 and 60');
  const days = Array.isArray(a.days) ? DAYS.filter((d) => (a.days as unknown[]).includes(d)) : [];
  if (days.length < 1) throw new Error('Pick at least one study day');
  const level = (['new', 'basics', 'revising'] as Level[]).find((l) => l === a.level);
  if (!level) throw new Error('Pick how much DSA you know');
  const known = Array.isArray(a.known) ? BASE_PLAN.topics.filter((t) => (a.known as unknown[]).includes(t)) : [];
  const lang: Lang = a.lang === 'cpp' ? 'cpp' : 'python';
  const companies = Array.isArray(a.companies) ? COMPANY_OPTIONS.filter((c) => (a.companies as unknown[]).includes(c)).slice(0, 5) : [];
  return { roles: roles as RoleId[], start: a.start, end: a.end, hours: Math.round(hours), days, level, known: level === 'new' ? [] : known, lang, companies };
}

/* ------------------------------------------------------------- the problems */

const MINUTES: Record<Difficulty, number> = { Easy: 35, Medium: 55, Hard: 80 };
const DIFF_RANK: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
const SIZE: Record<Depth, number> = { full: 150, core: 75, basic: 40, light: 20 };
/** Topics a basic or light plan leaves out: rarely asked outside product companies */
const ADVANCED = new Set(['Advanced Graphs', 'Math & Geometry', 'Bit Manipulation', '2-D DP', 'Tries']);

/**
 * Keeps n problems while keeping every topic: each topic gets a share in
 * proportion to its size (largest remainder), at least one. Within a topic,
 * `rank` decides who stays. The result keeps the plan's order.
 */
function keep(list: Problem[], n: number, rank: (p: Problem) => number): Problem[] {
  if (list.length <= n) return list;
  const byTopic = new Map<string, Problem[]>();
  for (const p of list) byTopic.set(p.topic, [...(byTopic.get(p.topic) ?? []), p]);
  const topics = [...byTopic.keys()];
  const quota = new Map(topics.map((t) => [t, Math.max(1, Math.floor((byTopic.get(t)!.length * n) / list.length))]));
  let left = n - [...quota.values()].reduce((a, b) => a + b, 0);
  const rema = topics
    .map((t) => ({ t, r: (byTopic.get(t)!.length * n) / list.length - Math.floor((byTopic.get(t)!.length * n) / list.length) }))
    .sort((a, b) => b.r - a.r);
  for (let i = 0; left > 0 && i < rema.length * 3; i++) {
    const t = rema[i % rema.length].t;
    if (quota.get(t)! < byTopic.get(t)!.length) {
      quota.set(t, quota.get(t)! + 1);
      left--;
    }
  }
  const kept = new Set<number>();
  for (const t of topics) {
    const sorted = [...byTopic.get(t)!].sort((a, b) => rank(a) - rank(b) || a.id - b.id);
    for (const p of sorted.slice(0, quota.get(t)!)) kept.add(p.id);
  }
  return list.filter((p) => kept.has(p.id));
}

/** The problems for a depth, before time and known topics are applied */
export function poolFor(depth: Depth, score: (p: Problem) => number = () => 0): Problem[] {
  const all = BASE_PLAN.problems;
  if (depth === 'full') return all;
  const core = all.filter((p) => BLIND.has(p.id));
  // Pad the Blind 75 to 75 with the first-phase problems it skips
  for (const p of all) if (core.length < 75 && p.phase === 1 && !BLIND.has(p.id)) core.push(p);
  core.sort((a, b) => a.id - b.id);
  if (depth === 'core') return core;
  const simpler = core.filter((p) => !ADVANCED.has(p.topic) && p.difficulty !== 'Hard');
  return keep(simpler, SIZE[depth], (p) => DIFF_RANK[p.difficulty] * (depth === 'light' ? 10 : 1) * 1000 - score(p));
}

/* ----------------------------------------------------------------- the plan */

export interface Preview {
  plan: Plan;
  courses: CourseSlot[];
  depth: Depth;
  depthLabel: string;
  /** Problems dropped because the dates are too tight for them */
  trimmed: number;
  /** Problems skipped because the topic is already known (easy ones only) */
  skippedKnown: number;
  dsaHours: number;
  courseHours: number;
  /** Hours a week the plan asks for, against what they said they have */
  weeklyNeed: number;
  dsaStart: string;
  dsaEnd: string;
  prep: PrepSection[];
}

const nextMonday = (iso: string) => {
  const dow = (fromISO(iso).getDay() + 6) % 7; // Mon = 0
  return dow === 0 ? iso : addDays(iso, 7 - dow);
};

const REVISION_TASKS = ['Redo every problem marked failed or hinted', 'Re-solve 3 random solved problems, 25 min timer'];
const REVISION_EVERY = 6;

export function buildPreview(answers: Answers, name = ''): Preview {
  const { depth, programs: progs, prep } = combineRoles(answers.roles);
  const targets = answers.companies ?? [];
  const score = (p: Problem) => companyScore(p.id, targets);
  let pool = poolFor(depth, score);

  // Topics they know: skip the easy problems there, keep the rest as a check
  const known = new Set(answers.known);
  const before = pool.length;
  if (known.size) pool = pool.filter((p) => !(known.has(p.topic) && p.difficulty === 'Easy'));
  const skippedKnown = before - pool.length;

  // Target companies: inside each topic block, keep easy before hard but put
  // the problems those companies ask most first
  if (targets.length) {
    const blocks: Problem[][] = [];
    for (const p of pool) {
      const last = blocks[blocks.length - 1];
      if (last && last[0].topic === p.topic && last[0].phase === p.phase) last.push(p);
      else blocks.push([p]);
    }
    pool = blocks.flatMap((b) => [...b].sort((x, y) => DIFF_RANK[x.difficulty] - DIFF_RANK[y.difficulty] || score(y) - score(x) || x.id - y.id));
  }

  // Weeks available. DSA weeks start on the first Monday on or after the start date
  const dsaStart = nextMonday(answers.start);
  const totalWeeks = Math.max(1, Math.floor((diffDays(dsaStart, answers.end) + 1) / 7));
  const revisionWeeks = Math.floor(totalWeeks / (REVISION_EVERY + 1));
  const contentWeeks = Math.max(1, totalWeeks - revisionWeeks);
  const nDays = answers.days.length;
  const perDayMax = 2;

  // Too little time: keep what fits, with every topic still covered
  let trimmed = 0;
  const capacity = contentWeeks * nDays * perDayMax;
  if (pool.length > capacity) {
    trimmed = pool.length - capacity;
    pool = keep(pool, capacity, (p) => DIFF_RANK[p.difficulty] * 1000 - score(p));
  }

  // Beginners start slower: the first two content weeks take fewer problems
  const n = pool.length;
  const base = Math.max(Math.ceil(n / contentWeeks), Math.min(nDays, 2));
  const perWeek = Math.min(base, nDays * perDayMax);
  const sizes: number[] = [];
  for (let left = n, i = 0; left > 0; i++) {
    const slow = answers.level === 'new' && i < 2 && contentWeeks * perWeek - n >= 2 ? Math.max(1, perWeek - 1) : perWeek;
    sizes.push(Math.min(slow, left));
    left -= sizes[sizes.length - 1];
  }

  const half = Math.ceil(n / 2);
  const problems: Problem[] = [];
  const weeks: Week[] = [];
  let k = 0;
  let content = 0;
  for (const size of sizes) {
    const chunk = pool.slice(k, k + size);
    const phase: 1 | 2 = k < half ? 1 : 2;
    const weekNo = weeks.length + 1;
    const start = addDays(dsaStart, (weekNo - 1) * 7);
    chunk.forEach((p, i) => {
      const day = answers.days[Math.floor((i * nDays) / chunk.length)];
      problems.push({ ...p, week: weekNo, day, phase });
    });
    const topics = [...new Set(chunk.map((p) => p.topic))];
    weeks.push({ week: weekNo, start, end: addDays(start, 6), label: topics.join(' + '), topics, revision: false, phase, tasks: [], problemIds: chunk.map((p) => p.id) });
    k += size;
    content++;
    // A revision week after every few weeks of new problems, if more follow
    if (content % REVISION_EVERY === 0 && k < n && weeks.length < totalWeeks) {
      const rs = addDays(dsaStart, weeks.length * 7);
      weeks.push({ week: weeks.length + 1, start: rs, end: addDays(rs, 6), label: 'Revision (no new problems)', topics: [], revision: true, phase, tasks: REVISION_TASKS, problemIds: [] });
    }
  }
  // Keep each problem's day inside its week's real dates and order by date
  const order = (p: Problem) => p.week * 10 + DAYS.indexOf(p.day);
  const pos = new Map(pool.map((p, i) => [p.id, i]));
  problems.sort((a, b) => order(a) - order(b) || pos.get(a.id)! - pos.get(b.id)!);

  const plan: Plan = {
    title: name ? `${name}'s plan` : 'Your plan',
    weeks,
    problems,
    topics: BASE_PLAN.topics.filter((t) => problems.some((p) => p.topic === t)),
  };

  // Courses one after another across the whole window, each given time by its hours
  const courseHours = progs.reduce((a, id) => a + programHours(id), 0);
  const span = diffDays(answers.start, answers.end) + 1;
  const courses: CourseSlot[] = [];
  let cursor = answers.start;
  progs.forEach((id, i) => {
    const share = courseHours ? programHours(id) / courseHours : 1 / progs.length;
    const days = i === progs.length - 1 ? diffDays(cursor, answers.end) + 1 : Math.max(7, Math.round(span * share));
    const end = i === progs.length - 1 ? answers.end : addDays(cursor, days - 1);
    const [landmark, landmarkName] = LANDMARKS[i % LANDMARKS.length];
    courses.push({ id, start: cursor, end, landmark, landmarkName });
    cursor = addDays(end, 1);
  });

  const dsaHours = Math.round((problems.reduce((a, p) => a + MINUTES[p.difficulty], 0) / 60) * 1.25); // plus redos
  const allWeeks = Math.max(1, span / 7);
  const weeklyNeed = Math.round(((dsaHours + courseHours) / allWeeks) * 10) / 10;
  const last = weeks[weeks.length - 1];

  return {
    plan,
    courses,
    depth,
    depthLabel: DEPTH_LABEL[depth],
    trimmed,
    skippedKnown,
    dsaHours,
    courseHours,
    weeklyNeed,
    dsaStart,
    dsaEnd: last ? last.end : dsaStart,
    prep,
  };
}

/* ------------------------------------------------------------ the open setup */

export interface Resolved {
  plan: Plan;
  courses: Course[];
  roles: RoleId[];
  prep: PrepSection[];
  priority: Record<PrepSection, Priority>;
  original: boolean;
}

/** What the app climbs for a given setup */
export function resolveSetup(setup: Setup): Resolved {
  if (setup.kind === 'original' || !setup.plan || !setup.answers) {
    // The first account: the hand-made plan and its five programs, unchanged
    const roles: RoleId[] = ['ai-engineer', 'sde-product'];
    return { plan: BASE_PLAN, courses: COURSES, roles, prep: ROLES[0].prep, priority: combineRoles(roles).priority, original: true };
  }
  const { prep, priority } = combineRoles(setup.answers.roles);
  return {
    plan: setup.plan,
    courses: coursesFrom(setup.courses ?? []),
    roles: setup.answers.roles,
    prep,
    priority,
    original: false,
  };
}
