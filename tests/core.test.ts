import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parsePlan } from '../src/lib/parsePlan';
import { revisionState } from '../src/lib/revision';
import { currentWeek, makePush, problemDate, scheduleWeeks } from '../src/lib/schedule';
import { emptyState, fromBackup, toBackup } from '../src/lib/storage';
import { reducer } from '../src/lib/store';
import { buildModel, courseView, weeklyStreak } from '../src/lib/model';
import { COURSES } from '../src/data/courses';
import { ALL_PREP_IDS, APTITUDE, CORE, DESIGN, QUESTIONS, SQL, STAR_FIELDS } from '../src/data/prep';
import { TEMPLATES } from '../src/data/stories';
import { DETAILS } from '../src/data/details';
import { companyCount, videoId } from '../src/data/extras';
import type { AppState, Attempt, Day, Result } from '../src/types';
import { BASE_PLAN, COMPANY_OPTIONS, PROGRAM_INFO, buildPreview, coursesFrom, poolFor, resolveSetup, validateAnswers, type Answers } from '../src/lib/setup';
import { ROLES, ROLE_GROUPS, combineRoles } from '../src/data/roles';
import { ROLE_TOPICS } from '../src/data/roleTopics';
import programs from '../src/data/programs.json';
import extras from '../src/data/extras.json';

const plan = parsePlan(readFileSync(resolve(__dirname, '../DSA_Plan.md'), 'utf8'));

describe('plan parser', () => {
  it('finds exactly 150 problems numbered 1 to 150', () => {
    expect(plan.problems).toHaveLength(150);
    expect(plan.problems.map((p) => p.id)).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });

  it('reads 58 weeks with the right revision weeks', () => {
    expect(plan.weeks).toHaveLength(58);
    expect(plan.weeks.filter((w) => w.revision).map((w) => w.week)).toEqual([8, 16, 24, 35, 42, 49, 56]);
    expect(plan.weeks[0]).toMatchObject({ start: '2026-12-14', end: '2026-12-20' });
    expect(plan.weeks[57]).toMatchObject({ start: '2028-01-17', end: '2028-01-23' });
  });

  it('keeps every field as written', () => {
    expect(plan.problems[0]).toMatchObject({
      id: 1,
      name: 'Contains Duplicate',
      link: 'https://leetcode.com/problems/contains-duplicate/',
      difficulty: 'Easy',
      week: 1,
      day: 'Mon',
      phase: 1,
      topic: 'Arrays & Hashing',
    });
    expect(plan.problems[140].name).toBe('Pow(x n)');
    expect(plan.problems[74].name).toBe('Encode and Decode TinyURL');
    expect(plan.problems.every((p) => p.link.startsWith('https://leetcode.com/problems/'))).toBe(true);
    expect(plan.problems.filter((p) => p.phase === 1)).toHaveLength(74);
  });

  it('gives every listed topic of a week at least one problem', () => {
    for (const w of plan.weeks.filter((x) => !x.revision)) {
      const topics = new Set(w.problemIds.map((id) => plan.problems[id - 1].topic));
      expect([...topics]).toEqual(w.topics);
    }
    expect(plan.topics).toHaveLength(18);
  });
});

const at = (date: string, result: Result, n = 0): Attempt => ({ date, at: n, result, minutes: 30, lang: 'cpp' });

describe('spaced revision', () => {
  it('schedules redos after 3, 7 and 21 days, then completes', () => {
    let list = [at('2027-01-01', 'hint', 1)];
    expect(revisionState(list)).toMatchObject({ due: '2027-01-04', nextRedo: 1 });
    list = [...list, at('2027-01-04', 'alone', 2)];
    expect(revisionState(list)).toMatchObject({ due: '2027-01-11', nextRedo: 2 });
    list = [...list, at('2027-01-11', 'alone', 3)];
    expect(revisionState(list)).toMatchObject({ due: '2027-02-01', nextRedo: 3 });
    list = [...list, at('2027-02-01', 'alone', 4)];
    expect(revisionState(list)).toMatchObject({ due: null, remaining: 0 });
  });

  it('resets the cycle on a failed redo', () => {
    const list = [at('2027-01-01', 'alone', 1), at('2027-01-04', 'alone', 2), at('2027-01-11', 'failed', 3)];
    expect(revisionState(list)).toMatchObject({ due: '2027-01-14', nextRedo: 1 });
  });

  it('repeats the same redo after a hinted redo', () => {
    const list = [at('2027-01-01', 'alone', 1), at('2027-01-04', 'alone', 2), at('2027-01-11', 'hint', 3)];
    expect(revisionState(list)).toMatchObject({ due: '2027-01-18', nextRedo: 2 });
  });
});

describe('push plan by one week', () => {
  it('shifts the current week and everything after, and loses nothing', () => {
    const weeks = scheduleWeeks(plan, []);
    const today = '2027-01-12'; // week 5
    const push = makePush(weeks, today);
    expect(push.fromWeek).toBe(5);
    const shifted = scheduleWeeks(plan, [push]);
    expect(shifted[3].effStart).toBe('2027-01-04'); // week 4 unchanged
    expect(shifted[4].effStart).toBe('2027-01-18'); // week 5 moved
    expect(shifted[57].effStart).toBe('2028-01-24');
    expect(problemDate(plan.problems[12], shifted)).toBe('2027-01-18');
    expect(shifted.flatMap((w) => w.problemIds)).toHaveLength(150);
    expect(currentWeek(shifted, today).week).toBe(5);
  });
});

describe('storage', () => {
  it('export then import restores everything', () => {
    let s: AppState = emptyState();
    s = reducer(s, { type: 'log', id: 3, result: 'hint', minutes: 41, lang: 'cpp', date: '2026-12-18' });
    s = reducer(s, { type: 'note', id: 3, note: 'hash map of value to index' });
    s = reducer(s, { type: 'push', push: { fromWeek: 2, at: '2026-12-21' } });
    s = reducer(s, { type: 'toggleModule', course: 'ibm-rag-agentic', moduleId: 'build-rag-applications-get-started:0', date: '2026-12-19' });
    s = reducer(s, { type: 'certificate', course: 'ibm-rag-agentic', url: 'https://example.com/cert' });
    s = reducer(s, { type: 'toggleExtra', slug: 'longest-common-prefix', date: '2026-12-20' });
    expect(fromBackup(toBackup(s))).toEqual(s);
  });

  it('rejects files that are not backups', () => {
    expect(() => fromBackup('{"hello":1}')).toThrow();
    expect(() => fromBackup('not json')).toThrow();
  });
});

describe('weekly streak', () => {
  it('counts weeks with 3 problems and ignores rest days', () => {
    let s = emptyState();
    const log = (id: number, date: string) =>
      (s = reducer(s, { type: 'log', id, result: 'alone', minutes: 30, lang: 'python', date }));
    // Week of 14 Dec: Mon, Wed, Fri
    log(1, '2026-12-14'); log(2, '2026-12-16'); log(3, '2026-12-18');
    // Week of 21 Dec: three on one day still counts
    log(4, '2026-12-23'); log(5, '2026-12-23'); log(6, '2026-12-23');
    expect(weeklyStreak(s, '2026-12-29').current).toBe(2); // current week not kept yet, no break
    expect(weeklyStreak(s, '2027-01-05').current).toBe(0); // a whole week missed
    expect(weeklyStreak(s, '2027-01-05').best).toBe(2);
  });
});

describe('model', () => {
  it('knows the next problem and when I am behind', () => {
    const s = reducer(emptyState(), { type: 'log', id: 1, result: 'failed', minutes: 40, lang: 'python', date: '2026-12-14' });
    const m = buildModel(plan, COURSES, s, '2026-12-19');
    expect(m.next?.id).toBe(2);
    expect(m.plannedByToday).toBe(3);
    expect(m.behindBy).toBe(2);
    expect(m.redosDue.map((p) => p.id)).toEqual([1]);
  });

  it('courses carry the real syllabus', () => {
    expect(COURSES.map((c) => c.courses.length)).toEqual([10, 3, 4, 3, 1]);
    for (const c of COURSES) for (const sc of c.courses) expect(sc.modules.length).toBeGreaterThan(0);
    let s: AppState = emptyState();
    s = reducer(s, { type: 'setModules', course: 'ml-specialization', moduleIds: ['machine-learning:0', 'machine-learning:1'], done: true, date: '2027-04-03' });
    const v = courseView(COURSES[1], s, '2027-04-10');
    expect(v.done).toBe(2);
    expect(v.total).toBe(10);
    expect(v.courses[0].done).toBe(2);
  });

  it('every problem has a video and company data', () => {
    for (const p of plan.problems) {
      expect(videoId(p.id)).toMatch(/^[\w-]{11}$/);
      expect(companyCount(p.id)).toBeGreaterThan(0);
    }
  });

  it('a problem outside the plan is marked once and shared by slug', () => {
    let s: AppState = emptyState();
    s = reducer(s, { type: 'toggleExtra', slug: 'move-zeroes', date: '2026-12-11' });
    expect(s.extra['move-zeroes']).toBe('2026-12-11');
    s = reducer(s, { type: 'toggleExtra', slug: 'move-zeroes', date: '2026-12-12' });
    expect(s.extra['move-zeroes']).toBeUndefined();
  });

  it('prep checklists, stories and applications survive a backup round trip', () => {
    let s: AppState = emptyState();
    s = reducer(s, { type: 'togglePrep', id: 'oop:inheritance', date: '2026-12-11' });
    s = reducer(s, { type: 'story', id: 'failure', field: 's', value: 'Hackathon demo broke' });
    const app = { id: 'a1', company: 'Google', role: 'SWE intern', stage: 'Online test' as const, next: 'OA', date: '2026-12-20', link: '', notes: '', createdAt: '2026-12-11' };
    s = reducer(s, { type: 'saveApp', app });
    s = reducer(s, { type: 'saveApp', app: { ...app, stage: 'Interviewing' } });
    expect(s.prep.apps).toHaveLength(1);
    expect(s.prep.apps[0].stage).toBe('Interviewing');
    expect(fromBackup(toBackup(s))).toEqual(s);
    s = reducer(s, { type: 'removeApp', id: 'a1' });
    expect(s.prep.apps).toHaveLength(0);
  });

  it('prep item ids are unique', () => {
    const ids = [...ALL_PREP_IDS.core, ...ALL_PREP_IDS.aptitude, ...ALL_PREP_IDS.design, ...ALL_PREP_IDS.ready];
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('oop:inheritance');
  });
});

describe('prep topic details', () => {
  const items = [...CORE, ...APTITUDE, ...DESIGN].flatMap((g) => g.items);

  it('every topic has a summary, key points and a specific link', () => {
    for (const item of items) {
      const d = DETAILS[item.id];
      expect(d, item.id).toBeDefined();
      expect(d.summary.length, item.id).toBeGreaterThan(20);
      expect(d.points.length, item.id).toBeGreaterThan(0);
      expect(d.links.length + (item.url ? 1 : 0), item.id).toBeGreaterThan(0);
    }
  });

  it('every SQL problem has details', () => {
    for (const p of SQL.flatMap((t) => t.problems)) {
      expect(DETAILS[p.slug]?.points.length, p.slug).toBeGreaterThan(0);
      expect(DETAILS[p.slug].links.length, p.slug).toBeGreaterThan(0);
    }
  });

  it('every story question has a template for each of its answer boxes', () => {
    for (const q of QUESTIONS) {
      const keys = q.kind === 'free' ? ['text'] : STAR_FIELDS.map((f) => f.key);
      for (const k of keys) expect(TEMPLATES[q.id]?.fields[k], `${q.id}.${k}`).toBeTruthy();
      expect(TEMPLATES[q.id].example.length).toBeGreaterThan(40);
    }
  });

  it('has no details for topics that do not exist', () => {
    const ids = new Set([...items.map((i) => i.id), ...SQL.flatMap((t) => t.problems.map((p) => p.slug))]);
    expect(Object.keys(DETAILS).filter((k) => !ids.has(k))).toEqual([]);
  });
});

describe('personal plans', () => {
  const base = { start: '2027-01-04', end: '2027-06-30', hours: 12, days: ['Mon', 'Wed', 'Fri', 'Sat'] as Day[], level: 'basics' as const, known: [], lang: 'python' as const };

  it('builds a plan for every open role that stays inside the dates', () => {
    for (const r of ROLES.filter((x) => x.ready)) {
      for (const end of ['2027-02-15', '2027-06-30', '2027-12-31']) {
        const a = validateAnswers({ ...base, roles: [r.id], end });
        const p = buildPreview(a);
        expect(p.plan.problems.length).toBeGreaterThan(0);
        expect(new Set(p.plan.problems.map((x) => x.id)).size).toBe(p.plan.problems.length);
        for (const w of p.plan.weeks) expect(w.end <= end).toBe(true);
        for (const pr of p.plan.problems) expect(a.days).toContain(pr.day);
        if (p.courses.length) {
          expect(p.courses[0].start).toBe(a.start);
          expect(p.courses[p.courses.length - 1].end).toBe(end);
        }
        // The app can draw and track it
        const m = buildModel(p.plan, coursesFrom(p.courses), emptyState(), '2027-03-01');
        expect(m.problems.length).toBe(p.plan.problems.length);
        expect(m.topics.every((t) => t.problems.length > 0)).toBe(true);
      }
    }
  });

  it('gives each depth its size and keeps every topic when trimming', () => {
    expect(poolFor('full')).toHaveLength(150);
    expect(poolFor('core')).toHaveLength(75);
    expect(poolFor('basic')).toHaveLength(40);
    expect(poolFor('light')).toHaveLength(20);
    const tight = buildPreview(validateAnswers({ ...base, roles: ['sde-product'], end: '2027-02-07', days: ['Sat'] }));
    expect(tight.trimmed).toBeGreaterThan(0);
    expect(tight.plan.topics.length).toBe(BASE_PLAN.topics.length);
  });

  it('skips easy problems in known topics and combines two roles', () => {
    const known = buildPreview(validateAnswers({ ...base, roles: ['backend'], known: ['Arrays & Hashing'] }));
    expect(known.plan.problems.some((p) => p.topic === 'Arrays & Hashing' && p.difficulty === 'Easy')).toBe(false);
    const both = buildPreview(validateAnswers({ ...base, roles: ['ai-engineer', 'sde-product'], end: '2027-12-31' }));
    expect(both.plan.problems).toHaveLength(150);
    expect(both.courses.map((c) => c.id)).toEqual(['ibm-rag-agentic', 'pytorch-deep-learning', 'ml-in-production']);
  });

  it('rejects answers it cannot plan', () => {
    expect(() => validateAnswers({ ...base, roles: [] })).toThrow();
    expect(() => validateAnswers({ ...base, roles: ['astronaut'] })).toThrow();
    expect(() => validateAnswers({ ...base, roles: ['backend'], end: '2027-01-10' })).toThrow();
    expect(() => validateAnswers({ ...base, roles: ['backend'], days: [] })).toThrow();
  });

  it('keeps the original account on its hand-made plan', () => {
    const r = resolveSetup({ kind: 'original' });
    expect(r.original).toBe(true);
    expect(r.plan.problems).toHaveLength(150);
    expect(r.plan.weeks[0].start).toBe('2026-12-14');
    expect(r.courses.map((c) => c.id)).toEqual(COURSES.map((c) => c.id));
  });
});

describe('roles and companies', () => {
  it('every role is open, grouped once, has its own topics and real programs', () => {
    const grouped = ROLE_GROUPS.flatMap((g) => g.ids);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect(grouped.sort()).toEqual(ROLES.map((r) => r.id).sort());
    for (const r of ROLES) {
      expect(r.ready).toBe(true);
      expect(r.tests.length).toBeGreaterThan(0);
      expect(r.projects.length).toBeGreaterThan(0);
      expect(ROLE_TOPICS[r.id].items.length).toBeGreaterThanOrEqual(8);
      for (const id of r.programs) {
        expect(programs).toHaveProperty(id);
        expect(PROGRAM_INFO[id]).toBeDefined();
      }
    }
    const ids = ROLES.flatMap((r) => ROLE_TOPICS[r.id].items.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every role builds a plan that fits its dates', () => {
    for (const r of ROLES) {
      const a = validateAnswers({ roles: [r.id], start: '2027-01-04', end: '2027-07-04', hours: 12, days: ['Mon', 'Wed', 'Fri', 'Sat'], level: 'basics', known: [], lang: 'python' });
      const pv = buildPreview(a);
      expect(pv.plan.problems.length).toBeGreaterThan(0);
      expect(pv.plan.weeks[pv.plan.weeks.length - 1].end <= '2027-07-04').toBe(true);
      for (const c of pv.courses) expect(c.end <= '2027-07-04').toBe(true);
    }
  });

  it('target companies move their problems earlier and are validated', () => {
    const base: Answers = { roles: ['sde-service'], start: '2027-01-04', end: '2027-04-04', hours: 8, days: ['Mon', 'Thu'], level: 'new', known: [], lang: 'python', companies: [] };
    const tags = (extras as unknown as { companies: Record<string, [string, number, number][]> }).companies;
    const amazon = (ids: number[]) => ids.filter((id) => tags[String(id)]?.some(([c]) => c === 'Amazon')).length;
    const plain = buildPreview(validateAnswers(base)).plan.problems.map((p) => p.id);
    const aimed = buildPreview(validateAnswers({ ...base, companies: ['Amazon'] })).plan.problems.map((p) => p.id);
    expect(amazon(aimed)).toBeGreaterThanOrEqual(amazon(plain));
    expect(validateAnswers({ ...base, companies: ['Amazon', 'Not a company', 'Google'] }).companies).toEqual(['Amazon', 'Google']);
    expect(COMPANY_OPTIONS.slice(0, 3)).toContain('Amazon');
  });
});

describe('interview prep per role', () => {
  it('marks the role\'s top sections key and rarely-asked ones optional', () => {
    const { prep, priority } = combineRoles(['data-analyst']);
    expect(priority.sql).toBe('key');
    expect(priority.aptitude).toBe('key');
    expect(priority.design).toBe('optional');
    expect(priority.core).toBe('optional');
    expect(prep[0]).toBe('role');
    expect(prep.slice(-2).sort()).toEqual(['core', 'design']);
  });

  it('never makes stories or applications optional', () => {
    for (const id of ['data-analyst', 'product-manager', 'cloud-engineer', 'sde-service']) {
      const { priority } = combineRoles([id]);
      expect(priority.stories).not.toBe('optional');
      expect(priority.apps).not.toBe('optional');
    }
  });

  it('merges two roles: key for either, optional only if optional for both', () => {
    const { prep, priority } = combineRoles(['sde-product', 'data-analyst']);
    expect(priority.core).toBe('key'); // key for SDE, optional for analyst
    expect(priority.sql).toBe('key'); // key for analyst
    expect(priority.design).toBe('key');
    expect(priority.aptitude).toBe('key'); // optional for SDE, key for analyst
    expect(prep.indexOf('sql')).toBeLessThan(prep.indexOf('stories'));
    const both = combineRoles(['frontend', 'mobile']);
    expect(both.priority.sql).toBe('optional');
    expect(both.prep.slice(-2).sort()).toEqual(['aptitude', 'sql']);
  });

  it('lists every shared section once, after the role section', () => {
    for (const ids of [['backend'], ['ml-engineer', 'qa'], ['embedded', 'security']]) {
      const { prep } = combineRoles(ids);
      expect(prep[0]).toBe('role');
      expect(new Set(prep).size).toBe(prep.length);
      expect(prep).toHaveLength(7);
    }
  });
});
