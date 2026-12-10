import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import type { AppState, Application, Attempt, Lang, Push, Result } from '../types';
import type { Plan } from '../types';
import type { Course } from '../data/courses';
import type { PrepSection, Priority, RoleId } from '../data/roles';
import type { Resolved } from './setup';
import { markSynced, writeCache } from './storage';
import { ApiError, api } from './api';
import { toast } from '../components/bits';
import { buildModel, type Model } from './model';
import { todayISO } from './dates';

export type Action =
  | { type: 'log'; id: number; result: Result; minutes: number | null; lang: Lang; date: string }
  | { type: 'deleteAttempt'; id: number; at: number }
  | { type: 'note'; id: number; note: string }
  | { type: 'push'; push: Push }
  | { type: 'undoPush' }
  | { type: 'lang'; lang: Lang }
  | { type: 'toggleModule'; course: string; moduleId: string; date: string }
  | { type: 'setModules'; course: string; moduleIds: string[]; done: boolean; date: string }
  | { type: 'certificate'; course: string; url: string }
  | { type: 'toggleExtra'; slug: string; date: string }
  | { type: 'togglePrep'; id: string; date: string }
  | { type: 'story'; id: string; field: string; value: string }
  | { type: 'saveApp'; app: Application }
  | { type: 'removeApp'; id: string }
  | { type: 'replace'; state: AppState };

function course(state: AppState, id: string) {
  return state.courses[id] ?? { done: {}, certificateUrl: '' };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'log': {
      const attempt: Attempt = {
        date: action.date,
        at: Date.now(),
        result: action.result,
        minutes: action.minutes,
        lang: action.lang,
      };
      const list = state.attempts[action.id] ?? [];
      return {
        ...state,
        attempts: { ...state.attempts, [action.id]: [...list, attempt] },
        prefs: { ...state.prefs, lang: action.lang },
      };
    }
    case 'deleteAttempt': {
      const list = (state.attempts[action.id] ?? []).filter((a) => a.at !== action.at);
      const attempts = { ...state.attempts };
      if (list.length) attempts[action.id] = list;
      else delete attempts[action.id];
      return { ...state, attempts };
    }
    case 'note': {
      const notes = { ...state.notes };
      if (action.note.trim()) notes[action.id] = action.note;
      else delete notes[action.id];
      return { ...state, notes };
    }
    case 'push':
      return { ...state, pushes: [...state.pushes, action.push] };
    case 'undoPush':
      return { ...state, pushes: state.pushes.slice(0, -1) };
    case 'lang':
      return { ...state, prefs: { ...state.prefs, lang: action.lang } };
    case 'toggleModule':
    case 'setModules': {
      const c = course(state, action.course);
      const done = { ...c.done };
      const ids = action.type === 'toggleModule' ? [action.moduleId] : action.moduleIds;
      const on = action.type === 'toggleModule' ? !done[action.moduleId] : action.done;
      for (const id of ids) {
        if (on) done[id] = done[id] ?? action.date;
        else delete done[id];
      }
      return { ...state, courses: { ...state.courses, [action.course]: { ...c, done } } };
    }
    case 'toggleExtra': {
      const extra = { ...state.extra };
      if (extra[action.slug]) delete extra[action.slug];
      else extra[action.slug] = action.date;
      return { ...state, extra };
    }
    case 'togglePrep': {
      const done = { ...state.prep.done };
      if (done[action.id]) delete done[action.id];
      else done[action.id] = action.date;
      return { ...state, prep: { ...state.prep, done } };
    }
    case 'story': {
      const prev = state.prep.stories[action.id] ?? {};
      const stories = { ...state.prep.stories, [action.id]: { ...prev, [action.field]: action.value } };
      return { ...state, prep: { ...state.prep, stories } };
    }
    case 'saveApp': {
      const apps = state.prep.apps.some((a) => a.id === action.app.id)
        ? state.prep.apps.map((a) => (a.id === action.app.id ? action.app : a))
        : [action.app, ...state.prep.apps];
      return { ...state, prep: { ...state.prep, apps } };
    }
    case 'removeApp':
      return { ...state, prep: { ...state.prep, apps: state.prep.apps.filter((a) => a.id !== action.id) } };
    case 'certificate': {
      const c = course(state, action.course);
      return { ...state, courses: { ...state.courses, [action.course]: { ...c, certificateUrl: action.url } } };
    }
    case 'replace':
      return action.state;
  }
}

export type SyncStatus = 'saved' | 'saving' | 'offline';

interface Store {
  state: AppState;
  model: Model;
  plan: Plan;
  courses: Course[];
  roles: RoleId[];
  prep: PrepSection[];
  priority: Record<PrepSection, Priority>;
  original: boolean;
  dispatch: (a: Action) => void;
  sync: SyncStatus;
}

const Ctx = createContext<Store | null>(null);

function useToday(): string {
  const [today, setToday] = useState(todayISO);
  useEffect(() => {
    const t = setInterval(() => setToday(todayISO()), 60_000);
    return () => clearInterval(t);
  }, []);
  return today;
}

/**
 * Holds the signed-in account's data. Every change is written to the device
 * cache at once and sent to MongoDB shortly after (batched while typing).
 */
export function StoreProvider({ userId, initial, setup, children }: { userId: string; initial: AppState; setup: Resolved; children: ReactNode }) {
  const { plan, courses, roles, prep, priority, original } = setup;
  const [state, dispatch] = useReducer(reducer, initial);
  const today = useToday();
  const [sync, setSync] = useState<SyncStatus>('saved');
  const first = useRef(true);
  const pending = useRef<AppState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warned = useRef(false);

  const flush = useCallback(
    async (keepalive = false) => {
      const next = pending.current;
      if (!next) return;
      pending.current = null;
      setSync('saving');
      try {
        await api.putState(next, keepalive);
        if (!pending.current) {
          markSynced(userId);
          setSync('saved');
        }
        warned.current = false;
      } catch (err) {
        if (!pending.current) pending.current = next;
        setSync('offline');
        if (!warned.current) {
          warned.current = true;
          toast(err instanceof ApiError && err.status === 401 ? 'Session ended. Log in again to keep saving' : 'Couldn’t reach the server. Saved on this device and will retry');
        }
      }
    },
    [userId],
  );

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    writeCache(userId, state, false);
    pending.current = state;
    setSync('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => flush(), 700);
  }, [state, userId, flush]);

  // Retry when the connection comes back, and send the last change on close
  useEffect(() => {
    const online = () => flush();
    const hide = () => {
      if (pending.current) flush(true);
    };
    const retry = setInterval(() => pending.current && sync === 'offline' && flush(), 30_000);
    window.addEventListener('online', online);
    window.addEventListener('pagehide', hide);
    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('pagehide', hide);
      clearInterval(retry);
    };
  }, [flush, sync]);

  const model = useMemo(() => buildModel(plan, courses, state, today), [plan, courses, state, today]);
  const value = useMemo(
    () => ({ state, model, dispatch, sync, plan, courses, roles, prep, priority, original }),
    [state, model, sync, plan, courses, roles, prep, priority, original],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
