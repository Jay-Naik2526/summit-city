import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { buildGeometry } from '../scene/geometry';
import { BaseCamp, ClimberFigure, Landmark, StreetLamp, Summit, TowerBody } from '../scene/parts';
import { COURSES } from '../data/courses';
import { BASE_PLAN, PROGRAM_INFO, buildPreview, programModules, type Answers } from '../lib/setup';
import { ROLES, type RoleId } from '../data/roles';
import { APTITUDE, CORE, DESIGN, QUESTIONS, SQL } from '../data/prep';
import { addDays, todayISO } from '../lib/dates';
import type { Mode } from '../auth/AuthPage';
import { Personalise } from './Personalise';
import { RoleSlots, toggleRole } from '../onboarding/RoleSlots';
import { EASE, Reveal, Skyline, Stat, Words } from './parts';
import '../styles/landing.css';


const CHAPTERS = [
  { from: 0.3, title: 'Every lit window is a problem you solved', line: 'Each one links to the problem and a solution video. Log how it went and redos come back on a schedule' },
  { from: 0.5, title: 'Every tower is a topic', line: 'Arrays at the bottom, graphs and DP higher up. A tower’s beacon lights when you finish it' },
  { from: 0.68, title: 'Courses rise as landmarks', line: 'The programs your role needs, module by module, with dates that tell you when you fall behind' },
  { from: 0.86, title: 'The summit is interview day', line: 'The trail ends on the date you choose. Push it a week when life happens' },
];

export function Landing({ onStart }: { onStart: (m: Mode) => void }) {
  return (
    <div className="lp">
      <header className="lp-nav">
        <a className="brand" href="#" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: 'smooth' }))}>
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
            <path d="M1 19 L8 8 L11.5 12.5 L15 5 L21 19 Z" className="brand-mtn" />
            <rect x="7" y="13" width="3.5" height="3.5" className="brand-win" />
          </svg>
          <span className="display brand-word">Summit City</span>
        </a>
        <nav className="lp-nav-links">
          <a href="#personal">How it’s personal</a>
          <a href="#roles">Roles</a>
          <a href="#inside">What’s inside</a>
          <button className="lp-login" onClick={() => onStart('login')}>
            Log in
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => onStart('signup')}>
            Sign up
          </button>
        </nav>
      </header>

      <Climb onStart={onStart} />
      <Personalise onStart={onStart} />
      <RolePicker onStart={onStart} />
      <Inside />
      <Final onStart={onStart} />

      <footer className="lp-foot small muted">
        <span>Summit City</span>
        <span>Problems from NeetCode 150 · company lists from public LeetCode data · courses from Coursera</span>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------- the climb */

/** The hero: a tall section whose scroll drives the camera, the trail and the windows */
function Climb({ onStart }: { onStart: (m: Mode) => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const geo = useMemo(() => buildGeometry(BASE_PLAN, 'wide', COURSES), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  // Camera: starts close on base camp, pulls back to the whole mountain
  // Phones start less zoomed in, so the town is still readable
  const [zoom] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 720 ? 1.45 : 2.1));
  const scale = useTransform(p, [0, 0.28], reduce ? [1, 1] : [zoom, 1]);
  const y = useTransform(p, [0, 0.28], reduce ? ['0%', '0%'] : ['-18%', '0%']);
  // Trail progress: the climb happens over the middle of the scroll
  const t = useTransform(p, [0.24, 0.94], [0, 1], { clamp: true });
  const climberX = useTransform(t, (v) => geo.trail(v).x);
  const climberY = useTransform(t, (v) => geo.trail(v).y);
  const heroOpacity = useTransform(p, [0, 0.16], [1, 0]);
  const heroY = useTransform(p, [0, 0.16], [0, -40]);
  const cueOpacity = useTransform(p, [0, 0.05], [1, 0]);

  // Windows and landmarks only change in steps, so React redraws rarely
  const [step, setStep] = useState(0);
  useMotionValueEvent(t, 'change', (v) => {
    const s = Math.round(v * 160) / 160;
    if (s !== step) setStep(s);
  });
  const [chapter, setChapter] = useState(-1);
  useMotionValueEvent(p, 'change', (v) => {
    let c = -1;
    CHAPTERS.forEach((ch, i) => v >= ch.from && (c = i));
    if (c !== chapter) setChapter(c);
  });

  const landmarks = geo.landmarks.map((l, i) => {
    const c = COURSES[i];
    const total = c.courses.reduce((a, sc) => a + sc.modules.length, 0);
    const done = Math.round(Math.min(Math.max((step - (l.u - 0.12)) / 0.12, 0), 1) * total);
    return { l, d: { id: c.id, kind: c.landmark, name: c.landmarkName, short: c.short, done, total, behind: false } };
  });

  return (
    <section ref={ref} className="lp-climb" aria-label="How Summit City works">
      <div className="lp-stage">
        <motion.div className="lp-scene sky-night" style={{ scale, y }} aria-hidden inert>
          <svg className="scene-svg" viewBox={`0 0 ${geo.width} ${geo.height}`} preserveAspectRatio="xMidYMax slice">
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
            <g className="stars lp-stars">
              {geo.stars.map((s, i) => (
                <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} style={{ animationDelay: `${(i % 40) * 30}ms` }} />
              ))}
            </g>
            <circle className="moon" cx={1010} cy={120} r={16} />
            {geo.ridges.map((r, i) => (
              <path key={i} d={r.d} className={`ridge ridge-${r.tone} lp-ridge`} style={{ animationDelay: `${i * 120}ms` }} />
            ))}
            <path d={geo.ground} className="ground" />
            <path d={geo.rim} className="rim" />
            <g className="houses">
              {geo.houses.map((h, i) => (
                <rect key={i} className="house" x={h.x} y={h.y} width={h.w} height={h.h} />
              ))}
            </g>
            <path d={geo.trailPath} className="trail-ahead" />
            <motion.path d={geo.trailPath} className="trail-done" style={{ pathLength: t }} />
            <BaseCamp at={geo.base} />
            {geo.districts.map((d) => {
              const done = d.windows.filter((_, k) => step > d.u + k * 0.0016).length;
              const complete = done === d.windows.length;
              return (
                <g key={d.topic} className="lp-tower" style={{ animationDelay: `${300 + d.index * 60}ms` }}>
                  <StreetLamp at={{ x: d.x + d.w + 6, y: d.base.y + 2 }} dim={step < d.u} />
                  <TowerBody g={d} complete={complete} overdue={0} />
                  {d.windows.map((w, k) => {
                    const lit = k < done;
                    const tone = (k * 7 + d.index * 3) % 6 === 0 ? 'win-hint' : 'win-alone';
                    return (
                      <g key={w.id} className={lit ? `win ${tone}` : 'win win-none'}>
                        <rect className="win-frame" x={w.x + 0.5} y={w.y + 0.5} width={geo.win - 1} height={geo.win - 1} rx={0.8} />
                        <rect className={`win-fill lp-win${lit ? ' on' : ''}`} x={w.x} y={w.y} width={geo.win} height={geo.win} rx={0.8} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {landmarks.map(({ l, d }) => (
              <Landmark key={l.courseId} at={l.at} d={d} scale={1} onOpen={() => {}} />
            ))}
            <Summit at={geo.summit} ready={step >= 1} when="your date" />
            <motion.g style={{ x: climberX, y: climberY }}>
              <ClimberFigure walking={step > 0 && step < 1} />
            </motion.g>
          </svg>
        </motion.div>
        <div className="lp-shade" aria-hidden />

        <motion.div className="lp-hero" style={{ opacity: heroOpacity, y: heroY }}>
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5, ease: EASE }}>
            Personalised placement prep
          </motion.p>
          <h1 className="display lp-title">
            <Words text="Pick the job. Climb the plan that gets you there" delay={0.3} />
          </h1>
          <motion.p className="lp-sub" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.5, ease: EASE }}>
            Answer seven questions about the job you want, your dates, your hours and what you already know. You get your own plan of DSA problems, Coursera programs and interview prep, laid out week by week as a town on a mountain
          </motion.p>
          <motion.div className="lp-actions" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.05, duration: 0.5, ease: EASE }}>
            <button className="btn btn-primary lp-cta" onClick={() => onStart('signup')}>
              Start your climb
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
            <a className="btn btn-ghost lp-cta" href="#personal">
              See how it’s built
            </a>
          </motion.div>
          <motion.a
            href="#roles"
            className="lp-two"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5, ease: EASE }}
          >
            <span className="lp-two-wins" aria-hidden>
              <span />
              <span />
            </span>
            <span>
              <span className="lp-two-title">Pick up to 2 roles</span>
              <span className="lp-two-line">Applying for two kinds of jobs? One plan covers both</span>
            </span>
          </motion.a>
        </motion.div>

        <motion.div className="lp-cue small muted" style={{ opacity: cueOpacity }} aria-hidden>
          <span>Scroll to climb</span>
          <span className="lp-cue-line" />
        </motion.div>

        <div className="lp-chapter" aria-live="polite">
          <AnimatePresence mode="wait">
            {chapter >= 0 && (
              <motion.div
                key={chapter}
                initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <p className="lp-chapter-num num muted">0{chapter + 1} / 0{CHAPTERS.length}</p>
                <h2 className="display lp-chapter-title">{CHAPTERS[chapter].title}</h2>
                <p className="lp-chapter-line">{CHAPTERS[chapter].line}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Progress p={p} />
      </div>
    </section>
  );
}

function Progress({ p }: { p: MotionValue<number> }) {
  return (
    <div className="lp-progress" aria-hidden>
      <motion.span style={{ scaleY: p }} />
    </div>
  );
}

/* ------------------------------------------------------------ role picker */

const READY = ROLES;
const PREP_NAME: Record<string, string> = { role: 'Topics for the role', core: 'Core subjects', sql: 'SQL', aptitude: 'Aptitude', design: 'System design', stories: 'Story bank', apps: 'Applications' };

function RolePicker({ onStart }: { onStart: (m: Mode) => void }) {
  const [roles, setRoles] = useState<RoleId[]>(['sde-product']);
  // Never leave the demo with no role: removing the last one is ignored
  const pick = (id: RoleId) => setRoles((rs) => {
    const next = toggleRole(rs, id);
    return next.length ? next : rs;
  });
  const answers = useMemo<Answers>(() => {
    const start = todayISO();
    return { roles, start, end: addDays(start, 181), hours: 12, days: ['Mon', 'Tue', 'Thu', 'Sat'], level: 'basics', known: [], lang: 'python', companies: [] };
  }, [roles]);
  const pv = useMemo(() => buildPreview(answers), [answers]);

  return (
    <section id="roles" className="lp-section lp-roles">
      <Reveal>
        <p className="eyebrow">Roles</p>
        <h2 className="display lp-h2">18 jobs, 18 different climbs</h2>
        <p className="lp-lead">Tap a role, then tap a second to combine them. This is the plan they get for six months at twelve hours a week. Yours is built from your own answers</p>
      </Reveal>
      <Reveal className="lp-slots">
        <RoleSlots roles={roles} title="Try it: pick up to 2 roles" onRemove={roles.length > 1 ? (id) => setRoles((rs) => rs.filter((r) => r !== id)) : undefined} />
      </Reveal>

      <div className="lp-roles-grid">
        <div className="lp-role-list" role="group" aria-label="Roles, pick up to two">
          {READY.map((x) => {
            const at = roles.indexOf(x.id);
            return (
              <button key={x.id} aria-pressed={at >= 0} className={`lp-role${at >= 0 ? ' on' : ''}`} onClick={() => pick(x.id)}>
                {at >= 0 && <motion.span layoutId={`lp-role-mark-${at}`} className={`lp-role-mark${at === 1 ? ' second' : ''}`} transition={{ duration: 0.35, ease: EASE }} />}
                <span className="lp-role-name">{x.name}</span>
                {at >= 0 && <span className="lp-role-tag">{at === 0 ? 'Main' : 'Second'}</span>}
              </button>
            );
          })}
        </div>

        <div className="lp-plan">
          <Skyline pv={pv} />

          <div className="lp-plan-stats">
            <Stat label="Problems" value={pv.plan.problems.length} />
            <Stat label="Weeks" value={pv.plan.weeks.length} />
            <Stat label="Topics" value={pv.plan.topics.length} />
            <Stat label="Hours a week" value={pv.weeklyNeed} />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={roles.join('+')}
              className="lp-plan-detail"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              <div>
                <p className="lp-label">Courses</p>
                {pv.courses.length ? (
                  <ul className="lp-plain">
                    {pv.courses.map((c) => (
                      <li key={c.id}>
                        {PROGRAM_INFO[c.id].short} <span className="muted num">· {programModules(c.id)} modules</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="lp-plain muted">None needed. The time goes to DSA and prep</p>
                )}
              </div>
              <div>
                <p className="lp-label">Interview prep first</p>
                <ol className="lp-plain">
                  {pv.prep.slice(0, 3).map((x) => (
                    <li key={x}>{PREP_NAME[x]}</li>
                  ))}
                </ol>
              </div>
              <div>
                <p className="lp-label">The interviews test</p>
                <ul className="lp-plain">
                  {roles.flatMap((id) => READY.find((x) => x.id === id)!.tests.slice(0, roles.length > 1 ? 2 : 3)).map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </AnimatePresence>
          <button className="btn btn-primary lp-plan-cta" onClick={() => onStart('signup')}>
            Get this plan with your dates
            <ArrowRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- inside */

function Inside() {
  const count = (gs: { items: unknown[] }[]) => gs.reduce((a, g) => a + g.items.length, 0);
  const sql = SQL.reduce((a, g) => a + g.problems.length, 0);
  const modules = Object.keys(PROGRAM_INFO).reduce((a, id) => a + programModules(id), 0);
  const rows: [string, string, string][] = [
    ['150', 'DSA problems with solution videos', 'The NeetCode 150, ordered so every topic builds on the one before. Your role decides how many of them you get'],
    ['422', 'Company question lists', 'What Google, Amazon, Flipkart and 419 others ask, ranked by how often, with what was asked in the last six months'],
    [String(modules), 'Coursera modules, read one by one', `${Object.keys(PROGRAM_INFO).length} programs. Tick modules as you finish them and the landmark on your mountain gets another floor`],
    [String(count(CORE) + count(DESIGN) + count(APTITUDE)), 'Interview prep topics', 'OOP, DBMS, OS, networks, ML, system design and aptitude. Each one opens to what to know and what interviewers ask'],
    [String(sql), 'SQL problems', 'The questions SQL rounds ask, each with the concept behind it and the trap people fall into'],
    [String(QUESTIONS.length), 'Behavioural questions', 'A story bank with templates and example answers, so you are not writing them the night before'],
  ];
  return (
    <section id="inside" className="lp-section lp-inside">
      <Reveal>
        <p className="eyebrow">What’s inside</p>
        <h2 className="display lp-h2">Everything a placement season needs, in one place</h2>
      </Reveal>
      <ol className="lp-rows">
        {rows.map(([n, title, line], i) => (
          <Reveal key={title} as="li" className="lp-row" delay={i * 0.04}>
            <span className="display num lp-row-num">{n}</span>
            <span className="lp-row-text">
              <span className="lp-row-title">{title}</span>
              <span className="lp-row-line">{line}</span>
            </span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}

function Final({ onStart }: { onStart: (m: Mode) => void }) {
  return (
    <section className="lp-section lp-final">
      <Reveal>
        <h2 className="display lp-final-title">
          <Words text="Seven questions, about two minutes. Then a plan that is only yours" inView />
        </h2>
        <ol className="lp-steps">
          <li>
            <span className="num muted">1</span> Sign up
          </li>
          <li>
            <span className="num muted">2</span> Answer seven questions: role, dates, hours, DSA level, companies, language
          </li>
          <li>
            <span className="num muted">3</span> Get your own city and solve the first problem. Change your answers any time
          </li>
        </ol>
        <button className="btn btn-primary lp-cta" onClick={() => onStart('signup')}>
          Start your climb
          <ArrowRight size={16} strokeWidth={1.5} />
        </button>
      </Reveal>
    </section>
  );
}
