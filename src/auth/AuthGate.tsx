import { Suspense, createContext, lazy, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, api, type User } from '../lib/api';
import { StoreProvider } from '../lib/store';
import { clearCache, clearLegacy, emptyState, hasData, markSynced, readCache, readLegacy, readSetupCache, validateState, writeCache, writeSetupCache } from '../lib/storage';
import { resolveSetup, type Setup } from '../lib/setup';
import type { AppState } from '../types';
import { AuthPage, ResetPage, type Mode } from './AuthPage';
const Landing = lazy(() => import('../landing/Landing').then((m) => ({ default: m.Landing })));
const Questionnaire = lazy(() =>
  import('../onboarding/Questionnaire').then((m) => ({
    default: m.Questionnaire,
  })),
);

type Phase =
  | { k: 'loading' }
  | { k: 'out' }
  | { k: 'error'; message: string }
  | { k: 'setup'; user: User; initial: AppState; previous?: Setup }
  | { k: 'in'; user: User; initial: AppState; setup: Setup };

interface Account {
  user: User;
  logout: () => Promise<void>;
  /** Reopens the questionnaire with the current answers. Missing for the original plan */
  changePlan?: () => void;
}

const AccountCtx = createContext<Account | null>(null);

export function useAccount(): Account {
  const a = useContext(AccountCtx);
  if (!a) throw new Error('useAccount outside AuthGate');
  return a;
}

/** Decides which copy of the data to open with: server, unsynced device changes, or pre-account data. */
async function openAccount(user: User): Promise<{ initial: AppState; setup: Setup | null }> {
  const setupP = api
    .getSetup()
    .then((r) => r.setup)
    .catch((err) => {
      if (err instanceof ApiError && err.status === 401) throw err;
      return readSetupCache(user.id);
    });
  const initial = await openState(user);
  const setup = await setupP;
  if (setup) writeSetupCache(user.id, setup);
  return { initial, setup };
}

async function openState(user: User): Promise<AppState> {
  const cache = readCache(user.id);
  const legacy = readLegacy();
  let server: { state: AppState | null; updatedAt: string | null } | null = null;
  try {
    server = await api.getState();
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) throw err;
    if (cache) return cache.state; // offline: open what this device has
    throw err;
  }

  let initial: AppState;
  let upload = false;
  let fromLegacy = false;
  const serverTime = server.updatedAt ? Date.parse(server.updatedAt) : 0;

  if (cache && !cache.synced && cache.savedAt > serverTime) {
    initial = cache.state;
    upload = true;
  } else if (server.state) {
    initial = validateState(server.state);
  } else if (legacy && hasData(legacy)) {
    initial = legacy;
    upload = true;
    fromLegacy = true;
  } else {
    initial = emptyState();
  }

  writeCache(user.id, initial, !upload);
  if (upload) {
    try {
      await api.putState(initial);
      markSynced(user.id);
      if (fromLegacy) clearLegacy();
    } catch {
      // stays unsynced in the cache; the store retries on the next change
    }
  }
  return initial;
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>({ k: 'loading' });

  const enter = useCallback(async (user: User) => {
    // Leave the log in, sign up or reset address behind, so logging out shows the landing page
    if (/^#(login|signup|reset=)/.test(location.hash)) history.replaceState(null, '', location.pathname);
    try {
      const { initial, setup } = await openAccount(user);
      setPhase(setup ? { k: 'in', user, initial, setup } : { k: 'setup', user, initial });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setPhase({ k: 'out' });
      else
        setPhase({
          k: 'error',
          message: err instanceof Error ? err.message : 'Could not load your data',
        });
    }
  }, []);

  const check = useCallback(async () => {
    setPhase({ k: 'loading' });
    try {
      const { user } = await api.me();
      await enter(user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setPhase({ k: 'out' });
      else
        setPhase({
          k: 'error',
          message: err instanceof Error ? err.message : 'Could not reach the server',
        });
    }
  }, [enter]);

  useEffect(() => {
    check();
  }, [check]);

  const logout = useCallback(async () => {
    if (phase.k !== 'in' && phase.k !== 'setup') return;
    const cache = readCache(phase.user.id);
    if (cache && !cache.synced) {
      try {
        await api.putState(cache.state);
      } catch {
        // keep the unsynced cache so nothing is lost; it uploads on next login
        await api.logout().catch(() => {});
        setPhase({ k: 'out' });
        return;
      }
    }
    await api.logout().catch(() => {});
    clearCache(phase.user.id);
    setPhase({ k: 'out' });
  }, [phase]);

  if (phase.k === 'loading') return <Loading />;
  if (phase.k === 'error') {
    return (
      <div className="gate-loading" role="alert">
        <span className="display">Summit City</span>
        <span className="small muted">{phase.message}</span>
        <button className="btn" onClick={check}>
          Try again
        </button>
      </div>
    );
  }
  if (phase.k === 'out')
    return (
      <Suspense fallback={<Loading />}>
        <SignedOut onAuthed={enter} />
      </Suspense>
    );
  if (phase.k === 'setup') {
    const { user, initial, previous } = phase;
    return (
      <AccountCtx.Provider value={{ user, logout }}>
        <Suspense fallback={<Loading />}>
          <Questionnaire
            user={user}
            onLogout={logout}
            initial={previous?.answers}
            onCancel={previous ? () => setPhase({ k: 'in', user, initial, setup: previous }) : undefined}
            onDone={(setup) => {
              writeSetupCache(user.id, setup);
              // Their language becomes the default for logging. A new plan has new
              // week numbers, so pushes from the old one no longer apply
              const lang = setup.answers?.lang ?? initial.prefs.lang;
              const next =
                lang === initial.prefs.lang && (!previous || initial.pushes.length === 0)
                  ? initial
                  : {
                      ...initial,
                      pushes: previous ? [] : initial.pushes,
                      prefs: { ...initial.prefs, lang },
                    };
              if (next !== initial) {
                writeCache(user.id, next, false);
                api
                  .putState(next)
                  .then(() => markSynced(user.id))
                  .catch(() => {});
              }
              setPhase({ k: 'in', user, initial: next, setup });
            }}
          />
        </Suspense>
      </AccountCtx.Provider>
    );
  }

  return (
    <AccountCtx.Provider
      value={{
        user: phase.user,
        logout,
        changePlan:
          phase.setup.kind === 'generated'
            ? () =>
                setPhase({
                  k: 'setup',
                  user: phase.user,
                  initial: readCache(phase.user.id)?.state ?? phase.initial,
                  previous: phase.setup,
                })
            : undefined,
      }}
    >
      <Suspense fallback={<Loading />}>
        <Opened phase={phase}>{children}</Opened>
      </Suspense>
    </AccountCtx.Provider>
  );
}

function Loading() {
  return (
    <div className="gate-loading" role="status" aria-live="polite">
      <span className="display">Summit City</span>
      <span className="small muted">Opening base camp</span>
    </div>
  );
}

function Opened({ phase, children }: { phase: { user: User; initial: AppState; setup: Setup }; children: ReactNode }) {
  const resolved = useMemo(() => resolveSetup(phase.setup), [phase.setup]);
  return (
    <StoreProvider key={phase.user.id} userId={phase.user.id} initial={phase.initial} setup={resolved}>
      {children}
    </StoreProvider>
  );
}

/** Landing page first; its buttons open the log in or sign up form */
function SignedOut({ onAuthed }: { onAuthed: (u: User) => Promise<void> }) {
  const [mode, setMode] = useState<Mode | null>(() => (location.hash === '#login' ? 'login' : location.hash === '#signup' ? 'signup' : null));
  useEffect(() => {
    const on = () => setMode(location.hash === '#login' ? 'login' : location.hash === '#signup' ? 'signup' : null);
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const open = (m: Mode | null) => {
    history.pushState(null, '', m ? `#${m}` : location.pathname);
    setMode(m);
    window.scrollTo(0, 0);
  };
  const reset = location.hash.startsWith('#reset=') ? location.hash.slice(7) : null;
  if (reset) return <ResetPage token={reset} onAuthed={onAuthed} onBack={() => open('login')} />;
  if (!mode) return <Landing onStart={open} />;
  return <AuthPage initialMode={mode} onBack={() => open(null)} onAuthed={onAuthed} />;
}
