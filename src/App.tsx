import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BarChart3, BookOpen, Briefcase, Building2, Download, KeyRound, LogOut, Map, Mountain, Route, Search as SearchIcon, Upload } from 'lucide-react';
import { roleById } from './data/roles';
import { api } from './lib/api';
import { useStore, type SyncStatus } from './lib/store';
import { useAccount } from './auth/AuthGate';
import { downloadBackup, fromBackup } from './lib/storage';
import { Today } from './views/Today';
import { PlanView } from './views/Plan';
import { CoursesView } from './views/Courses';
import { StatsView } from './views/Stats';
import { CompaniesView } from './views/Companies';
import { PrepView } from './views/Prep';
import { Panel } from './components/Panel';
import { Search } from './components/Search';
import { Kbd, Toasts, plural, toast, useMedia } from './components/bits';
import type { AppState } from './types';

type View = 'today' | 'plan' | 'courses' | 'companies' | 'prep' | 'stats';
const VIEWS: { id: View; label: string; key: string; Icon: typeof Map }[] = [
  { id: 'today', label: 'Today', key: 'T', Icon: Mountain },
  { id: 'plan', label: 'Plan', key: 'P', Icon: Map },
  { id: 'courses', label: 'Courses', key: 'C', Icon: BookOpen },
  { id: 'companies', label: 'Companies', key: 'K', Icon: Building2 },
  { id: 'prep', label: 'Prep', key: 'I', Icon: Briefcase },
  { id: 'stats', label: 'Stats', key: 'S', Icon: BarChart3 },
];

function viewFromHash(): View {
  const h = window.location.hash.replace('#', '').split('/')[0];
  return (VIEWS.find((v) => v.id === h)?.id ?? 'today') as View;
}

export default function App() {
  const { model, plan } = useStore();
  const [view, setView] = useState<View>(viewFromHash);
  const [district, setDistrict] = useState<number | null>(null);
  const [problem, setProblem] = useState<number | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [courseFocus, setCourseFocus] = useState<string | null>(null);
  const phone = useMedia('(max-width: 720px)');
  const orientation = phone ? 'tall' : 'wide';
  const lastFocus = useRef<HTMLElement | null>(null);

  const go = useCallback((v: View) => {
    setView(v);
    window.history.replaceState(null, '', `#${v}`);
    if (v !== 'today') setDistrict(null);
  }, []);

  useEffect(() => {
    const on = () => setView(viewFromHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const closePanel = useCallback(() => {
    setProblem(null);
    setDistrict(null);
    lastFocus.current?.focus?.();
  }, []);

  const selectProblem = useCallback(
    (id: number) => {
      if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) {
        lastFocus.current = document.activeElement as HTMLElement;
      }
      setProblem(id);
      const p = model.byId.get(id);
      if (p) setDistrict(plan.topics.indexOf(p.topic));
    },
    [model.byId, plan.topics],
  );

  const selectDistrict = useCallback((i: number | null) => {
    if (document.activeElement instanceof SVGElement) lastFocus.current = document.activeElement as unknown as HTMLElement;
    setDistrict(i);
    setProblem(null);
  }, []);

  const openCompany = useCallback(
    (name: string) => {
      localStorage.setItem('summit-city:company', name);
      localStorage.setItem('summit-city:companies-tab', 'company');
      go('companies');
      window.scrollTo(0, 0);
    },
    [go],
  );

  const openCourse = useCallback(
    (id: string) => {
      setCourseFocus(id);
      go('courses');
    },
    [go],
  );

  // Keyboard: T today, P plan, C courses, K companies, I interview prep, S stats, / search, Esc closes
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement;
      const typing = el.closest('input, textarea, select, [contenteditable="true"]');
      if (e.key === 'Escape') {
        if (searchOpen) return; // the search box handles its own Esc
        if (problem !== null && district !== null && view === 'today') {
          setProblem(null);
        } else if (problem !== null || district !== null) {
          closePanel();
        }
        return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey || searchOpen) return;
      const k = e.key.toLowerCase();
      if (k === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else {
        const v = VIEWS.find((x) => x.key.toLowerCase() === k);
        if (v) {
          e.preventDefault();
          go(v.id);
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, problem, district, view, go, closePanel]);

  // The panel shows a district only on the scene; elsewhere only problems
  const panelOpen = problem !== null || (view === 'today' && district !== null);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app view-${view}`}>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="topbar">
          <div className="brand" aria-label="Summit City">
            <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
              <path d="M1 19 L8 8 L11.5 12.5 L15 5 L21 19 Z" className="brand-mtn" />
              <rect x="7" y="13" width="3.5" height="3.5" className="brand-win" />
            </svg>
            <span className="display brand-word">Summit City</span>
          </div>
          <nav className="tabs" aria-label="Views">
            {VIEWS.map(({ id, label, key, Icon }) => (
              <button key={id} className={view === id ? 'tab on' : 'tab'} aria-current={view === id ? 'page' : undefined} onClick={() => go(id)}>
                <Icon size={16} strokeWidth={1.5} aria-hidden />
                <span className="tab-label">{label}</span>
                <Kbd>{key}</Kbd>
              </button>
            ))}
          </nav>
          <div className="topbar-right">
            <button className="btn btn-ghost search-btn" onClick={() => setSearchOpen(true)}>
              <SearchIcon size={16} strokeWidth={1.5} />
              <span className="search-btn-label">Search</span>
              <Kbd>/</Kbd>
            </button>
            <AccountMenu />
          </div>
        </header>

        <main id="main" className="main">
          {view === 'today' ? (
            <Today
              orientation={orientation}
              selectedDistrict={district}
              selectedProblem={problem}
              panelOpen={panelOpen}
              onSelectDistrict={selectDistrict}
              onSelectProblem={selectProblem}
              onOpenCourse={openCourse}
            />
          ) : (
            <motion.div key={view} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              {view === 'plan' && <PlanView onSelectProblem={selectProblem} />}
              {view === 'courses' && <CoursesView focus={courseFocus} />}
              {view === 'companies' && <CompaniesView onSelectProblem={selectProblem} />}
              {view === 'prep' && <PrepView onOpenCompany={openCompany} />}
              {view === 'stats' && <StatsView />}
            </motion.div>
          )}
        </main>

        <AnimatePresence>
          {panelOpen && (
            <>
              {phone && (
                <motion.div
                  key="scrim"
                  className="scrim"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={closePanel}
                />
              )}
              <Panel
                key="panel"
                district={view === 'today' ? district : null}
                problem={problem}
                sheet={phone}
                onClose={closePanel}
                onPickProblem={selectProblem}
                onBackToDistrict={() => setProblem(null)}
              />
            </>
          )}
        </AnimatePresence>

        {searchOpen && (
          <Search
            onClose={() => setSearchOpen(false)}
            onPick={(id) => {
              setSearchOpen(false);
              selectProblem(id);
            }}
          />
        )}
        <Toasts />
      </div>
    </MotionConfig>
  );
}

function AccountMenu() {
  const { state, model, dispatch, sync, roles } = useStore();
  const { user, logout, changePlan } = useAccount();
  const [pwOpen, setPwOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<{ state: AppState; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  async function onFile(file: File) {
    setError(null);
    try {
      const next = fromBackup(await file.text());
      setPending({ state: next, name: file.name });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file');
    }
  }

  const count = (s: AppState) => Object.values(s.attempts).reduce((n, l) => n + l.length, 0);

  return (
    <div className="menu-wrap" ref={boxRef}>
      <button className="account-btn" aria-expanded={open} aria-haspopup="true" aria-label={`Account: ${user.name}`} onClick={() => setOpen((o) => !o)}>
        <span className="avatar" aria-hidden>
          {initials(user.name)}
        </span>
        <span className={`sync-dot sync-${sync}`} title={SYNC_TEXT[sync]} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-user">
            <span className="menu-user-name">{user.name}</span>
            <span className="small muted">{user.email}</span>
            <span className={`sync-line sync-${sync}`}>
              <span className={`sync-dot sync-${sync}`} aria-hidden />
              {SYNC_TEXT[sync]}
            </span>
            <span className="small muted menu-roles">{roles.map((r) => roleById(r)?.name).join(' + ')}</span>
          </div>
          {changePlan && (
            <button
              role="menuitem"
              className="menu-item"
              onClick={() => {
                setOpen(false);
                changePlan();
              }}
            >
              <Route size={16} strokeWidth={1.5} />
              Change plan
            </button>
          )}
          <button role="menuitem" className="menu-item" aria-expanded={pwOpen} onClick={() => setPwOpen((v) => !v)}>
            <KeyRound size={16} strokeWidth={1.5} />
            Change password
          </button>
          {pwOpen && <PasswordForm onDone={() => setPwOpen(false)} />}
          <button
            role="menuitem"
            className="menu-item"
            onClick={() => {
              downloadBackup(state, model.today);
              toast('Backup downloaded');
              setOpen(false);
            }}
          >
            <Download size={16} strokeWidth={1.5} />
            Export JSON
          </button>
          <button role="menuitem" className="menu-item" onClick={() => fileRef.current?.click()}>
            <Upload size={16} strokeWidth={1.5} />
            Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onFile(f);
              e.target.value = '';
            }}
          />
          {error && <p className="menu-note warn">{error}</p>}
          {pending && (
            <div className="menu-confirm">
              <p className="menu-note">
                Replace everything here ({plural(count(state), 'attempt')}) with {pending.name} ({plural(count(pending.state), 'attempt')})?
              </p>
              <div className="menu-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    dispatch({ type: 'replace', state: pending.state });
                    setPending(null);
                    setOpen(false);
                    toast('Backup restored');
                  }}
                >
                  Replace
                </button>
                <button className="btn btn-ghost" onClick={() => setPending(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
          <div className="menu-sep" />
          <button role="menuitem" className="menu-item" onClick={() => logout()}>
            <LogOut size={16} strokeWidth={1.5} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next.length < 8) return setError('Use at least 8 characters for the new password');
    setBusy(true);
    setError(null);
    try {
      await api.changePassword(current, next);
      toast('Password changed');
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not change the password');
      setBusy(false);
    }
  }
  return (
    <form className="menu-form" onSubmit={submit}>
      <label className="field">
        <span className="field-label">Current password</span>
        <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" autoFocus />
      </label>
      <label className="field">
        <span className="field-label">New password</span>
        <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={8} />
      </label>
      {error && <p className="menu-note warn">{error}</p>}
      <div className="menu-actions">
        <button className="btn btn-primary btn-sm" type="submit" disabled={busy || !current || !next}>
          {busy ? 'Saving' : 'Save'}
        </button>
        <button className="btn btn-ghost btn-sm" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

const SYNC_TEXT: Record<SyncStatus, string> = {
  saved: 'Saved to your account',
  saving: 'Saving',
  offline: 'Saved on this device, will sync',
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}
