import type { AppState, Application, Attempt, CourseState, Lang, Push, Result } from '../types';
import { STAGES, type Stage } from '../data/prep';
import type { Setup } from './setup';

/** The only module that touches localStorage (a per-account cache of what MongoDB holds). */

const KEY = 'summit-city:v1';

export function emptyState(): AppState {
  return { version: 1, attempts: {}, notes: {}, pushes: [], courses: {}, extra: {}, prep: { done: {}, stories: {}, apps: [] }, prefs: { lang: 'python' } };
}

const RESULTS: Result[] = ['alone', 'hint', 'failed'];
const LANGS: Lang[] = ['cpp', 'python'];
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isISO = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

/** Checks and cleans unknown data into a valid AppState, or throws with a reason. */
export function validateState(raw: unknown): AppState {
  if (!isObj(raw)) throw new Error('Not a Summit City backup');
  if (raw.version !== 1) throw new Error(`Unsupported backup version: ${String(raw.version)}`);
  const out = emptyState();

  if (!isObj(raw.attempts)) throw new Error('Backup has no attempts');
  for (const [id, list] of Object.entries(raw.attempts)) {
    const n = Number(id);
    if (!Number.isInteger(n) || n < 1 || n > 150) throw new Error(`Unknown problem ${id}`);
    if (!Array.isArray(list)) throw new Error(`Attempts for ${id} are not a list`);
    out.attempts[id] = list.map((a): Attempt => {
      if (!isObj(a) || !isISO(a.date) || !RESULTS.includes(a.result as Result)) {
        throw new Error(`Bad attempt on problem ${id}`);
      }
      return {
        date: a.date,
        at: typeof a.at === 'number' ? a.at : 0,
        result: a.result as Result,
        minutes: typeof a.minutes === 'number' && a.minutes >= 0 ? a.minutes : null,
        lang: LANGS.includes(a.lang as Lang) ? (a.lang as Lang) : 'python',
      };
    });
  }

  if (isObj(raw.notes)) {
    for (const [id, note] of Object.entries(raw.notes)) if (typeof note === 'string') out.notes[id] = note;
  }

  if (Array.isArray(raw.pushes)) {
    out.pushes = raw.pushes.map((p): Push => {
      if (!isObj(p) || typeof p.fromWeek !== 'number' || !isISO(p.at)) throw new Error('Bad push entry');
      return { fromWeek: p.fromWeek, at: p.at };
    });
  }

  if (isObj(raw.courses)) {
    for (const [id, c] of Object.entries(raw.courses)) {
      if (!isObj(c)) throw new Error(`Bad course ${id}`);
      const course: CourseState = {
        certificateUrl: typeof c.certificateUrl === 'string' ? c.certificateUrl : '',
        done: {},
      };
      if (isObj(c.done)) {
        for (const [mid, at] of Object.entries(c.done)) {
          if (typeof mid === 'string' && isISO(at)) course.done[mid] = at;
        }
      }
      // Older backups listed hand-typed modules; those have no match in the
      // real syllabus, so only the certificate link carries over.
      out.courses[id] = course;
    }
  }

  if (isObj(raw.extra)) {
    for (const [slug, at] of Object.entries(raw.extra)) {
      if (/^[a-z0-9-]{1,120}$/.test(slug) && isISO(at)) out.extra[slug] = at;
    }
  }

  if (isObj(raw.prep)) {
    const p = raw.prep;
    const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
    if (isObj(p.done)) {
      for (const [id, at] of Object.entries(p.done)) if (id.length <= 120 && isISO(at)) out.prep.done[id] = at;
    }
    if (isObj(p.stories)) {
      for (const [id, fields] of Object.entries(p.stories)) {
        if (id.length > 60 || !isObj(fields)) continue;
        const clean: Record<string, string> = {};
        for (const [k, v] of Object.entries(fields)) if (['s', 't', 'a', 'r', 'text'].includes(k) && typeof v === 'string') clean[k] = v.slice(0, 6000);
        out.prep.stories[id] = clean;
      }
    }
    if (Array.isArray(p.apps)) {
      out.prep.apps = p.apps.slice(0, 500).filter(isObj).map(
        (a): Application => ({
          id: str(a.id, 40) || Math.random().toString(36).slice(2),
          company: str(a.company, 120),
          role: str(a.role, 120),
          stage: STAGES.includes(a.stage as Stage) ? (a.stage as Stage) : 'Wishlist',
          next: str(a.next, 200),
          date: isISO(a.date) ? a.date : '',
          link: str(a.link, 500),
          notes: str(a.notes, 6000),
          createdAt: isISO(a.createdAt) ? a.createdAt : '1970-01-01',
        }),
      );
    }
  }

  if (isObj(raw.prefs) && LANGS.includes(raw.prefs.lang as Lang)) out.prefs.lang = raw.prefs.lang as Lang;
  return out;
}

/* ------------------------------------------------------------------
   Device cache. MongoDB (through /api/state) is the source of truth; this
   copy makes the app open instantly and keeps changes made while offline.
------------------------------------------------------------------- */

interface CacheEntry {
  state: AppState;
  savedAt: number;
  /** false while the latest change has not reached the server yet */
  synced: boolean;
}

const cacheKey = (userId: string) => `${KEY}:${userId}`;

export function readCache(userId: string): CacheEntry | null {
  try {
    const text = localStorage.getItem(cacheKey(userId));
    if (!text) return null;
    const raw = JSON.parse(text);
    return { state: validateState(raw.state), savedAt: Number(raw.savedAt) || 0, synced: Boolean(raw.synced) };
  } catch {
    return null;
  }
}

export function writeCache(userId: string, state: AppState, synced: boolean): void {
  const entry: CacheEntry = { state, savedAt: Date.now(), synced };
  localStorage.setItem(cacheKey(userId), JSON.stringify(entry));
}

export function markSynced(userId: string): void {
  const c = readCache(userId);
  if (c && !c.synced) localStorage.setItem(cacheKey(userId), JSON.stringify({ ...c, synced: true }));
}

export function clearCache(userId: string): void {
  localStorage.removeItem(cacheKey(userId));
  localStorage.removeItem(setupKey(userId));
}

/** The account's plan, so the app still opens offline */
const setupKey = (userId: string) => `${KEY}:setup:${userId}`;

export function readSetupCache(userId: string): Setup | null {
  try {
    const raw = JSON.parse(localStorage.getItem(setupKey(userId)) ?? 'null');
    return raw && (raw.kind === 'original' || raw.kind === 'generated') ? (raw as Setup) : null;
  } catch {
    return null;
  }
}

export function writeSetupCache(userId: string, setup: Setup): void {
  try {
    localStorage.setItem(setupKey(userId), JSON.stringify(setup));
  } catch {
    // storage full: the app still works online
  }
}

/** Data saved before accounts existed, to carry over on first login */
export function readLegacy(): AppState | null {
  try {
    const text = localStorage.getItem(KEY);
    return text ? validateState(JSON.parse(text)) : null;
  } catch {
    return null;
  }
}

export function clearLegacy(): void {
  localStorage.removeItem(KEY);
}

export function hasData(s: AppState): boolean {
  return Object.keys(s.attempts).length > 0 || Object.keys(s.courses).length > 0 || s.pushes.length > 0 || Object.keys(s.extra).length > 0 || s.prep.apps.length > 0 || Object.keys(s.prep.done).length > 0;
}

export interface Backup {
  app: 'summit-city';
  exportedAt: string;
  state: AppState;
}

export function toBackup(state: AppState): string {
  const backup: Backup = { app: 'summit-city', exportedAt: new Date().toISOString(), state };
  return JSON.stringify(backup, null, 2);
}

export function fromBackup(text: string): AppState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON');
  }
  if (!isObj(parsed) || parsed.app !== 'summit-city') throw new Error('Not a Summit City backup');
  return validateState(parsed.state);
}

export function downloadBackup(state: AppState, today: string): void {
  const blob = new Blob([toBackup(state)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `summit-city-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
