import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { api, type User } from '../lib/api';
import { addDays, diffDays, formatLong, formatMonthYear, todayISO } from '../lib/dates';
import { BASE_PLAN, COMPANY_OPTIONS, DAYS, MAX_DAYS, MIN_DAYS, PROGRAM_INFO, buildPreview, companyLabel, programHours, programModules, type Answers, type Level, type Setup } from '../lib/setup';
import { ROLE_GROUPS, roleById, type Depth, type PrepSection, type RoleId } from '../data/roles';

const DEPTH_COUNT: Record<Depth, number> = { full: 150, core: 75, basic: 40, light: 20 };
import type { Lang } from '../types';
import '../styles/onboarding.css';

const STEPS = ['Role', 'Dates', 'Time', 'DSA', 'Companies', 'Language', 'Your plan'] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const PREP_NAME: Record<PrepSection, string> = {
  role: 'Topics for your role',
  core: 'Core subjects',
  sql: 'SQL',
  aptitude: 'Aptitude',
  design: 'System design',
  stories: 'Story bank',
  apps: 'Applications',
};

const LEVELS: { id: Level; name: string; line: string }[] = [
  { id: 'new', name: 'New to it', line: 'Never done DSA, or only a little. The plan starts slower' },
  { id: 'basics', name: 'Know the basics', line: 'Arrays, strings and some recursion. Tick what you are comfortable with' },
  { id: 'revising', name: 'Revising', line: 'Done it before and want it sharp again. Tick the topics you know' },
];

const SPANS: [string, number][] = [
  ['3 months', 91],
  ['6 months', 182],
  ['9 months', 273],
  ['1 year', 365],
];

export function Questionnaire({
  user,
  onDone,
  onLogout,
  initial,
  onCancel,
}: {
  user: User;
  onDone: (s: Setup) => void;
  onLogout?: () => void;
  /** Answers to start from, when changing an existing plan */
  initial?: Answers;
  onCancel?: () => void;
}) {
  const reduce = useReducedMotion();
  const today = todayISO();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(() => initial ?? {
    roles: [],
    start: today,
    end: addDays(today, 181),
    hours: 10,
    days: ['Mon', 'Tue', 'Thu', 'Sat'],
    level: 'basics',
    known: [],
    lang: 'python',
    companies: [],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [built, setBuilt] = useState<Setup | null>(null);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => setA((s) => ({ ...s, [k]: v }));
  const span = diffDays(a.start, a.end) + 1;
  const datesOk = a.start >= addDays(today, -30) && span >= MIN_DAYS && span <= MAX_DAYS;

  const blocked = [a.roles.length === 0, !datesOk, a.days.length === 0, false, false, false, false][step];
  const [companyQuery, setCompanyQuery] = useState('');
  const preview = useMemo(() => (a.roles.length && datesOk && a.days.length ? buildPreview(a, user.name.split(' ')[0]) : null), [a, datesOk, user.name]);

  function go(n: number) {
    setDir(n > step ? 1 : -1);
    setStep(n);
    setError(null);
  }

  async function build() {
    setBusy(true);
    setError(null);
    try {
      const { setup } = await api.putSetup(a);
      setBuilt(setup);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your plan');
      setBusy(false);
    }
  }

  // Enter moves on, like a form
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.target instanceof HTMLButtonElement || built) return;
      if (step < STEPS.length - 1 && !blocked) go(step + 1);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });

  if (built) return <Building setup={built} reduce={!!reduce} onDone={() => onDone(built)} />;

  const first = user.name.split(' ')[0];

  return (
    <div className="ob">
      <header className="ob-top">
        <div className="brand">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path d="M1 19 L8 8 L11.5 12.5 L15 5 L21 19 Z" className="brand-mtn" />
            <rect x="7" y="13" width="3.5" height="3.5" className="brand-win" />
          </svg>
          <span className="display brand-word">Summit City</span>
        </div>
        {onCancel ? (
          <button className="btn-quiet" onClick={onCancel}>
            Keep my current plan
          </button>
        ) : (
          onLogout && (
            <button className="btn-quiet" onClick={onLogout}>
              Log out
            </button>
          )
        )}
      </header>

      <Trail step={step} onGo={(n) => n < step && go(n)} />

      <main className="ob-main">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.section
            key={step}
            className="ob-step"
            custom={dir}
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.32, ease: EASE }}
          >
            {step === 0 && (
              <>
                <Head eyebrow={`Hi ${first}`} title="Which job are you aiming for" sub="Pick one. Add a second if you are applying for both. Each role comes with its own DSA depth, courses and prep order" />
                {ROLE_GROUPS.map((grp, gi) => (
                  <div key={grp.name} className="ob-role-group">
                    <p className="ob-group-title">{grp.name}</p>
                    <div className="ob-roles">
                      {grp.ids.map((id, i) => {
                        const r = roleById(id)!;
                        const at = a.roles.indexOf(r.id);
                        return (
                          <motion.button
                            key={r.id}
                            type="button"
                            className={`ob-role${at >= 0 ? ' on' : ''}`}
                            aria-pressed={at >= 0}
                            onClick={() => set('roles', toggleRole(a.roles, r.id))}
                            initial={reduce ? false : { opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.03 * (gi * 4 + i), duration: 0.3, ease: EASE }}
                          >
                            <span className="ob-role-head">
                              <span className="ob-role-name">{r.name}</span>
                              {at >= 0 && <span className="ob-tag num">{at === 0 ? 'Main' : 'Second'}</span>}
                            </span>
                            <span className="ob-role-blurb">{r.blurb}</span>
                            <span className="ob-role-meta num">
                              {DEPTH_COUNT[r.depth]} problems · {r.programs.length ? r.programs.map((p) => PROGRAM_INFO[p].short).join(', ') : 'no course needed'}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}

            {step === 1 && (
              <>
                <Head eyebrow="Dates" title="When do you start, and when do you want to be done" sub="Your interview season, a placement date, or just a finish line. The plan fits DSA and courses between these two days" />
                <div className="ob-dates">
                  <label className="field">
                    <span className="field-label">Start</span>
                    <input type="date" value={a.start} min={addDays(today, -30)} onChange={(e) => e.target.value && set('start', e.target.value)} />
                  </label>
                  <span className="ob-dates-arrow" aria-hidden>
                    <ArrowRight size={16} strokeWidth={1.5} />
                  </span>
                  <label className="field">
                    <span className="field-label">End</span>
                    <input type="date" value={a.end} min={addDays(a.start, MIN_DAYS - 1)} onChange={(e) => e.target.value && set('end', e.target.value)} />
                  </label>
                </div>
                <div className="ob-chips" role="group" aria-label="Quick lengths">
                  {SPANS.map(([label, d]) => (
                    <button key={label} type="button" className={`ob-chip${span === d ? ' on' : ''}`} onClick={() => set('end', addDays(a.start, d - 1))}>
                      {label}
                    </button>
                  ))}
                </div>
                <p className={`ob-note${datesOk ? '' : ' ob-warn'}`}>
                  {datesOk
                    ? `${Math.round(span / 7)} weeks, ${formatLong(a.start)} to ${formatLong(a.end)}`
                    : span < MIN_DAYS
                      ? 'Leave at least 3 weeks between start and end'
                      : span > MAX_DAYS
                        ? 'Keep it within 3 years'
                        : 'Start can be at most a month in the past'}
                </p>
              </>
            )}

            {step === 2 && (
              <>
                <Head eyebrow="Time" title="How much time a week" sub="Count DSA and courses together. Be honest, the plan warns you when it asks for more than this" />
                <div className="ob-hours">
                  <span className="ob-hours-num display num">{a.hours}</span>
                  <span className="muted">hours a week</span>
                </div>
                <input
                  className="ob-range"
                  type="range"
                  min={2}
                  max={40}
                  value={a.hours}
                  onChange={(e) => set('hours', Number(e.target.value))}
                  aria-label="Hours a week"
                  style={{ ['--p' as string]: `${((a.hours - 2) / 38) * 100}%` }}
                />
                <p className="ob-label">Days you can sit down for problems</p>
                <div className="ob-days" role="group" aria-label="Study days">
                  {DAYS.map((d) => {
                    const on = a.days.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        className={`ob-day${on ? ' on' : ''}`}
                        aria-pressed={on}
                        onClick={() => set('days', on ? a.days.filter((x) => x !== d) : DAYS.filter((x) => x === d || a.days.includes(x)))}
                      >
                        <span className="ob-day-win" aria-hidden />
                        {d}
                      </button>
                    );
                  })}
                </div>
                <p className={`ob-note${a.days.length ? '' : ' ob-warn'}`}>{a.days.length ? `${a.days.length} ${a.days.length > 1 ? 'days' : 'day'} a week, up to two problems a day` : 'Pick at least one day'}</p>
              </>
            )}

            {step === 3 && (
              <>
                <Head eyebrow="DSA" title="How much DSA do you know" sub="Topics you already know skip their easy problems and keep the harder ones as a check" />
                <div className="ob-levels">
                  {LEVELS.map((l) => (
                    <button key={l.id} type="button" className={`ob-level${a.level === l.id ? ' on' : ''}`} aria-pressed={a.level === l.id} onClick={() => set('level', l.id)}>
                      <span className="ob-radio" aria-hidden />
                      <span>
                        <span className="ob-role-name">{l.name}</span>
                        <span className="ob-role-blurb">{l.line}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <AnimatePresence initial={false}>
                  {a.level !== 'new' && (
                    <motion.div
                      className="ob-topics-wrap"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.26, ease: EASE }}
                    >
                      <p className="ob-label">Comfortable with</p>
                      <div className="ob-chips">
                        {BASE_PLAN.topics.map((t) => {
                          const on = a.known.includes(t);
                          return (
                            <button key={t} type="button" className={`ob-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => set('known', on ? a.known.filter((x) => x !== t) : [...a.known, t])}>
                              {on && <Check size={14} strokeWidth={1.5} />}
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {step === 4 && (
              <>
                <Head eyebrow="Companies" title="Any companies you are aiming at" sub="Optional. Pick up to five and the problems they ask most move earlier in each topic, and stay in when the plan has to be trimmed" />
                <input
                  className="ob-search"
                  value={companyQuery}
                  onChange={(e) => setCompanyQuery(e.target.value)}
                  placeholder="Search companies"
                  aria-label="Search companies"
                />
                <div className="ob-chips ob-companies">
                  {COMPANY_OPTIONS.filter((c) => (a.companies ?? []).includes(c) || c.toLowerCase().includes(companyQuery.trim().toLowerCase()))
                    .slice(0, companyQuery ? 60 : 36)
                    .map((c) => {
                      const list = a.companies ?? [];
                      const on = list.includes(c);
                      const full = !on && list.length >= 5;
                      return (
                        <button key={c} type="button" disabled={full} className={`ob-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => set('companies', on ? list.filter((x) => x !== c) : [...list, c])}>
                          {on && <Check size={14} strokeWidth={1.5} />}
                          {companyLabel(c)}
                        </button>
                      );
                    })}
                </div>
                <p className="ob-note">{(a.companies ?? []).length ? `${(a.companies ?? []).map(companyLabel).join(', ')}` : 'None picked. Skip this if you have no list yet'}</p>
              </>
            )}

            {step === 5 && (
              <>
                <Head eyebrow="Language" title="Which language will you code in" sub="Solutions and your logged attempts default to it. You can switch per problem later" />
                <div className="ob-levels ob-langs">
                  {(
                    [
                      ['python', 'Python', 'Shorter code, the common pick for interviews'],
                      ['cpp', 'C++', 'Faster, and common in competitive programming'],
                    ] as [Lang, string, string][]
                  ).map(([id, name, line]) => (
                    <button key={id} type="button" className={`ob-level${a.lang === id ? ' on' : ''}`} aria-pressed={a.lang === id} onClick={() => set('lang', id)}>
                      <span className="ob-radio" aria-hidden />
                      <span>
                        <span className="ob-role-name">{name}</span>
                        <span className="ob-role-blurb">{line}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {step === 6 && preview && (
              <>
                <Head eyebrow="Your plan" title={a.roles.map((r) => roleById(r)!.name).join(' + ')} sub="Built from your answers. Go back to change anything, nothing is saved until you build it" />
                <div className="ob-summary">
                  <section className="ob-card">
                    <p className="ob-card-label">DSA</p>
                    <p className="ob-big">
                      <span className="display num">{preview.plan.problems.length}</span> problems
                    </p>
                    <p className="ob-line">
                      {preview.depthLabel} · {preview.plan.weeks.length} weeks · {formatMonthYear(preview.dsaStart)} to {formatMonthYear(preview.dsaEnd)}
                    </p>
                    <TopicStrip topics={preview.plan.topics} />
                    {(a.companies ?? []).length > 0 && <p className="ob-line muted">Weighted toward {(a.companies ?? []).map(companyLabel).join(', ')}</p>}
                    {preview.skippedKnown > 0 && <p className="ob-line muted">{preview.skippedKnown} easy problems skipped in topics you know</p>}
                    {preview.trimmed > 0 && (
                      <p className="ob-line ob-warn">
                        <AlertTriangle size={14} strokeWidth={1.5} /> {preview.trimmed} problems left out to fit your dates. Every topic is still covered
                      </p>
                    )}
                  </section>

                  <section className="ob-card">
                    <p className="ob-card-label">Courses</p>
                    {preview.courses.length === 0 ? (
                      <p className="ob-line">This role needs no course. All your time goes to DSA and interview prep</p>
                    ) : (
                      <ol className="ob-courses">
                        {preview.courses.map((c) => (
                          <li key={c.id}>
                            <span className="ob-course-name">{PROGRAM_INFO[c.id].short}</span>
                            <span className="ob-line num">
                              {formatMonthYear(c.start)} – {formatMonthYear(c.end)} · {programModules(c.id)} modules · {programHours(c.id)} h
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>

                  <section className="ob-card">
                    <p className="ob-card-label">Each week</p>
                    <p className="ob-big">
                      <span className={`display num${preview.weeklyNeed > a.hours ? ' ob-warn' : ''}`}>{preview.weeklyNeed}</span> of {a.hours} hours
                    </p>
                    <p className={`ob-line${preview.weeklyNeed > a.hours ? ' ob-warn' : ''}`}>
                      {preview.weeklyNeed > a.hours
                        ? `About ${Math.ceil(preview.weeklyNeed - a.hours)} hours more than you have. Push the end date later or pick fewer hours elsewhere`
                        : 'Fits your time, with room for redos'}
                    </p>
                  </section>

                  <section className="ob-card">
                    <p className="ob-card-label">Interview prep, in this order</p>
                    <ol className="ob-prep">
                      {preview.prep.slice(0, 4).map((p, i) => (
                        <li key={p}>
                          <span className="num muted">{i + 1}</span> {PREP_NAME[p]}
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>
                {error && (
                  <p className="auth-error" role="alert">
                    {error}
                  </p>
                )}
              </>
            )}
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="ob-foot">
        <button className="btn btn-ghost" onClick={() => go(step - 1)} disabled={step === 0} style={{ visibility: step === 0 ? 'hidden' : undefined }}>
          <ArrowLeft size={16} strokeWidth={1.5} />
          Back
        </button>
        <span className="small muted num">
          {step + 1} of {STEPS.length}
        </span>
        {step < STEPS.length - 1 ? (
          <button className="btn btn-primary" onClick={() => go(step + 1)} disabled={blocked}>
            Continue
            <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={build} disabled={busy || !preview}>
            {busy ? 'Building' : initial ? 'Rebuild my plan' : 'Build my plan'}
          </button>
        )}
      </footer>
    </div>
  );
}

function toggleRole(roles: RoleId[], id: RoleId): RoleId[] {
  if (roles.includes(id)) return roles.filter((r) => r !== id);
  return roles.length < 2 ? [...roles, id] : [roles[0], id];
}

function Head({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return (
    <div className="ob-head">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display ob-title">{title}</h1>
      <p className="ob-sub">{sub}</p>
    </div>
  );
}

/** Progress as a trail with a camp per step */
function Trail({ step, onGo }: { step: number; onGo: (n: number) => void }) {
  return (
    <nav className="ob-trail" aria-label="Steps">
      <div className="ob-trail-line">
        <motion.div className="ob-trail-done" animate={{ scaleX: step / (STEPS.length - 1) }} transition={{ duration: 0.5, ease: EASE }} />
      </div>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s} className={i < step ? 'done' : i === step ? 'now' : ''}>
            <button type="button" onClick={() => onGo(i)} disabled={i >= step} aria-current={i === step ? 'step' : undefined}>
              <span className="ob-camp" aria-hidden />
              <span className="ob-camp-label">{s}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function TopicStrip({ topics }: { topics: string[] }) {
  return (
    <p className="ob-topics small muted">
      {topics.length} topics: {topics.slice(0, 6).join(', ')}
      {topics.length > 6 ? ` and ${topics.length - 6} more` : ''}
    </p>
  );
}

/** A short scene while the city is laid out, then into the app */
function Building({ setup, reduce, onDone }: { setup: Setup; reduce: boolean; onDone: () => void }) {
  const towers = setup.plan?.topics.length ?? 8;
  useEffect(() => {
    const t = setTimeout(onDone, reduce ? 300 : 2200);
    return () => clearTimeout(t);
  }, [onDone, reduce]);
  const heights = useMemo(() => Array.from({ length: towers }, (_, i) => 30 + ((i * 37) % 50) + i * 4), [towers]);
  return (
    <div className="ob ob-building" role="status" aria-live="polite">
      <div className="ob-build-scene" aria-hidden>
        {heights.map((h, i) => (
          <motion.div
            key={i}
            className="ob-build-tower"
            style={{ height: h }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: reduce ? 0 : 0.08 * i, duration: 0.5, ease: EASE }}
          >
            {Array.from({ length: Math.floor(h / 14) }, (_, k) => (
              <motion.span
                key={k}
                className="ob-build-win"
                initial={{ opacity: 0 }}
                animate={{ opacity: (k + i) % 3 ? 1 : 0.15 }}
                transition={{ delay: reduce ? 0 : 0.5 + 0.08 * i + 0.05 * k, duration: 0.3 }}
              />
            ))}
          </motion.div>
        ))}
      </div>
      <motion.p className="display ob-build-title" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4, ease: EASE }}>
        Laying out your city
      </motion.p>
      <p className="small muted">
        {setup.plan?.problems.length} problems · {setup.plan?.topics.length} districts · {setup.courses?.length ?? 0} landmarks
      </p>
    </div>
  );
}
