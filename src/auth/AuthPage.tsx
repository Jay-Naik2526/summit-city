import { useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { api, type User } from '../lib/api';
import { BASE_PLAN as plan } from '../lib/setup';
import { COURSES } from '../data/courses';
import { buildGeometry } from '../scene/geometry';
import { BaseCamp, StreetLamp, Summit, TowerBody } from '../scene/parts';
import { Segmented } from '../components/bits';

export type Mode = 'login' | 'signup';

export function AuthPage({ onAuthed, initialMode = 'login', onBack }: { onAuthed: (u: User) => Promise<void>; initialMode?: Mode; onBack?: () => void }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === 'signup' && password.length < 8) {
      setError('Use at least 8 characters for the password');
      return;
    }
    setBusy(true);
    try {
      const { user } = mode === 'login' ? await api.login(email, password) : await api.signup(name, email, password);
      await onAuthed(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setBusy(false);
    }
  }

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
  }

  return (
    <div className="auth">
      <AuthScene />
      <header className="auth-top">
        <div className="brand">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path d="M1 19 L8 8 L11.5 12.5 L15 5 L21 19 Z" className="brand-mtn" />
            <rect x="7" y="13" width="3.5" height="3.5" className="brand-win" />
          </svg>
          <span className="display brand-word">Summit City</span>
        </div>
        {onBack && (
          <button className="btn-quiet" onClick={onBack}>
            <ArrowLeft size={16} strokeWidth={1.5} />
            Back
          </button>
        )}
      </header>

      <motion.main
        className="auth-card"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="display auth-title">{mode === 'signup' ? 'Start your climb' : 'Back to the mountain'}</h1>
        <p className="auth-sub">
          {mode === 'signup'
            ? 'After sign up you answer a few questions and get a plan for the role you want'
            : 'Your plan and progress are saved to your account'}
        </p>

        {forgot ? (
          <ForgotForm initialEmail={email} onBack={() => setForgot(false)} />
        ) : (
          <>
        <Segmented<Mode>
          label="Log in or sign up"
          value={mode}
          onChange={switchMode}
          options={[
            { value: 'login', label: 'Log in' },
            { value: 'signup', label: 'Sign up' },
          ]}
        />

        <form className="auth-form" onSubmit={submit} noValidate>
          {mode === 'signup' && (
            <label className="field">
              <span className="field-label">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required maxLength={60} />
            </label>
          )}
          <label className="field">
            <span className="field-label">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              inputMode="email"
              required
              autoFocus
            />
          </label>
          <label className="field">
            <span className="field-label">Password</span>
            <span className="pw">
              <input
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
                minLength={mode === 'signup' ? 8 : undefined}
              />
              <button type="button" className="icon-btn pw-toggle" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </span>
            {mode === 'signup' && <span className="field-hint">At least 8 characters</span>}
            {mode === 'login' && (
              <button type="button" className="link field-hint auth-forgot" onClick={() => setForgot(true)}>
                Forgot password?
              </button>
            )}
          </label>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn btn-primary auth-submit" type="submit" disabled={busy || !email || !password || (mode === 'signup' && !name)}>
            {busy ? (mode === 'login' ? 'Logging in' : 'Creating account') : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch small muted">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <button className="link" onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? 'Create an account' : 'Log in'}
          </button>
        </p>
          </>
        )}
      </motion.main>
    </div>
  );
}

/** A still frame of the city at night, a third of the way up */
function AuthScene() {
  const geo = useMemo(() => buildGeometry(plan, 'wide', COURSES), []);
  const progress = 0.34;
  return (
    <div className="scene auth-scene sky-night" aria-hidden>
      <svg className="scene-svg" viewBox={`0 0 ${geo.width} ${geo.height}`} preserveAspectRatio="xMaxYMax slice">
        <defs>
          <radialGradient id="lampLight">
            <stop offset="0" stopColor="var(--amber)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="halo">
            <stop offset="0" stopColor="var(--amber)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g className="stars">
          {geo.stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
          ))}
        </g>
        <circle className="moon" cx={1010} cy={120} r={16} />
        {geo.ridges.map((r, i) => (
          <path key={i} d={r.d} className={`ridge ridge-${r.tone}`} />
        ))}
        <path d={geo.ground} className="ground" />
        <path d={geo.rim} className="rim" />
        <g className="houses">
          {geo.houses.map((h, i) => (
            <rect key={i} className="house" x={h.x} y={h.y} width={h.w} height={h.h} />
          ))}
        </g>
        <path d={geo.trailPath} className="trail-ahead" />
        <path d={geo.trailPath} className="trail-done" pathLength={1} strokeDasharray={`${progress} 1`} />
        <BaseCamp at={geo.base} />
        <Summit at={geo.summit} ready={false} />
        {geo.districts.map((d) => {
          const done = d.u < progress;
          return (
            <g key={d.topic}>
              <StreetLamp at={{ x: d.x + d.w + 6, y: d.base.y + 2 }} dim={false} />
              <TowerBody g={d} complete={done && d.index % 3 === 0} overdue={0} />
              {d.windows.map((w, k) => {
                const lit = done && (k * 7 + d.index * 3) % 5 !== 0;
                return (
                  <g key={w.id} className={lit ? 'win win-alone' : 'win win-none'}>
                    <rect className="win-frame" x={w.x + 0.5} y={w.y + 0.5} width={geo.win - 1} height={geo.win - 1} rx={0.8} />
                    {lit && <rect className="win-fill" x={w.x} y={w.y} width={geo.win} height={geo.win} rx={0.8} />}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Asks for a reset link by email */
function ForgotForm({ initialEmail, onBack }: { initialEmail: string; onBack: () => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const r = await api.forgot(email);
      setNote({ ok: true, text: r.message });
    } catch (err) {
      setNote({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    }
    setBusy(false);
  }
  return (
    <form className="auth-form" onSubmit={submit} noValidate>
      <p className="auth-sub">Enter your account email and we send a link to choose a new password</p>
      <label className="field">
        <span className="field-label">Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" required autoFocus />
      </label>
      {note && (
        <p className={note.ok ? 'auth-ok' : 'auth-error'} role={note.ok ? 'status' : 'alert'}>
          {note.text}
        </p>
      )}
      <button className="btn btn-primary auth-submit" type="submit" disabled={busy || !email}>
        {busy ? 'Sending' : 'Send reset link'}
      </button>
      <p className="auth-switch small muted">
        <button type="button" className="link" onClick={onBack}>
          Back to log in
        </button>
      </p>
    </form>
  );
}

/** The page a reset link opens: choose a new password, then straight in */
export function ResetPage({ token, onAuthed, onBack }: { token: string; onAuthed: (u: User) => Promise<void>; onBack: () => void }) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters for the password');
    setBusy(true);
    setError(null);
    try {
      const { user } = await api.reset(token, password);
      history.replaceState(null, '', location.pathname);
      await onAuthed(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setBusy(false);
    }
  }
  return (
    <div className="auth">
      <AuthScene />
      <header className="auth-top">
        <div className="brand">
          <span className="display brand-word">Summit City</span>
        </div>
        <button className="btn-quiet" onClick={onBack}>
          <ArrowLeft size={16} strokeWidth={1.5} />
          Back
        </button>
      </header>
      <main className="auth-card">
        <h1 className="display auth-title">Choose a new password</h1>
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">New password</span>
            <span className="pw">
              <input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required minLength={8} autoFocus />
              <button type="button" className="icon-btn pw-toggle" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
              </button>
            </span>
            <span className="field-hint">At least 8 characters</span>
          </label>
          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-primary auth-submit" type="submit" disabled={busy || !password}>
            {busy ? 'Saving' : 'Save and log in'}
          </button>
        </form>
      </main>
    </div>
  );
}
