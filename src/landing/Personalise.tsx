import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';
import { addDays, formatLong, todayISO } from '../lib/dates';
import { buildPreview, programModules, type Answers } from '../lib/setup';
import { roleById } from '../data/roles';
import type { Mode } from '../auth/AuthPage';
import { EASE, Skyline, Stat, Timeline, Words } from './parts';

/**
 * A pinned section where a sample person answers the questionnaire as you
 * scroll. Each answer rebuilds the plan beside it with the real plan builder,
 * so what changes on screen is exactly what would change for them.
 */

const NAME = 'Riya';

function script(): { q: string; a: string; why: string; answers: Answers }[] {
  const t = todayISO();
  const d = new Date(t + 'T00:00:00');
  d.setMonth(d.getMonth() + 1, 1);
  const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
  const base: Answers = { roles: ['data-engineer'], start, end: addDays(start, 181), hours: 14, days: ['Mon', 'Wed', 'Fri'], level: 'new', known: [], lang: 'python', companies: [] };
  const s2 = { ...base, end: addDays(start, 242) };
  const s3 = { ...s2, hours: 16, days: ['Mon', 'Wed', 'Fri', 'Sat'] as Answers['days'] };
  const s4 = { ...s3, level: 'basics' as const, known: ['Arrays & Hashing', 'Two Pointers'] };
  const s5 = { ...s4, companies: ['Amazon', 'Flipkart'] };
  return [
    { q: 'Which job are you aiming for', a: 'Data engineer', why: 'Data engineers get the core 75 problems, IBM’s Data Engineering program and SQL first in prep', answers: base },
    { q: 'When do you start and finish', a: `${formatLong(start)} to ${formatLong(s2.end)}`, why: 'Eight months instead of six: the same climb at a gentler pace, courses stretched to fit', answers: s2 },
    { q: 'How much time a week', a: '16 hours · Mon, Wed, Fri, Sat', why: 'A fourth study day. The plan checks the weekly hours it needs against the hours she has', answers: s3 },
    { q: 'How much DSA do you know', a: 'The basics · Arrays & Hashing, Two Pointers', why: 'Easy problems in topics she knows are skipped. The harder ones stay as a check', answers: s4 },
    { q: 'Companies you are aiming at', a: 'Amazon, Flipkart', why: 'The problems Amazon and Flipkart ask most move to the front of each topic', answers: s5 },
  ];
}

export function Personalise({ onStart }: { onStart: (m: Mode) => void }) {
  const ref = useRef<HTMLElement>(null);
  const steps = useMemo(script, []);
  const previews = useMemo(() => steps.map((s) => buildPreview(s.answers, NAME)), [steps]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  // Wide screens pin the section and scroll drives the answers. Narrow ones
  // do not pin, so the answers play by themselves while it is on screen
  const [pinned] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 961px)').matches);
  const inView = useInView(ref, { amount: 0.3 });
  const scrollBar = useTransform(p, [0.04, 0.92], [0, 1], { clamp: true });
  const autoBar = useMotionValue(0);
  const bar = pinned ? scrollBar : autoBar;
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!pinned) return;
    const s = Math.min(steps.length, Math.max(1, Math.floor(v * (steps.length + 0.6)) + 1));
    if (s !== step) setStep(s);
  });
  useEffect(() => {
    if (pinned || !inView) return;
    const id = setInterval(() => setStep((s) => (s >= steps.length ? 1 : s + 1)), 2600);
    setStep((s) => s || 1);
    return () => clearInterval(id);
  }, [pinned, inView, steps.length]);
  useEffect(() => {
    if (!pinned) autoBar.set(Math.max(step - 1, 0) / (steps.length - 1));
  }, [pinned, step, steps.length, autoBar]);

  const cur = Math.max(step, 1) - 1;
  const pv = previews[cur];
  const ans = steps[cur].answers;
  const firstWeek = pv.plan.problems.filter((x) => x.week === 1);
  const over = pv.weeklyNeed > ans.hours;

  return (
    <section ref={ref} id="personal" className="lp-personal" aria-label="Personalised from your answers">
      <div className="lp-personal-stage">
        <div className="lp-personal-head">
          <p className="eyebrow">Personalised for you</p>
          <h2 className="display lp-h2">
            <Words text="Seven questions in. Your own plan out" inView />
          </h2>
          <p className="lp-lead lp-personal-lead">Nobody gets a generic list. After sign up you answer a short questionnaire, and the plan is built from your answers</p>
        </div>

        <div className="lp-personal-grid">
          <ol className="lp-answers">
            <motion.span className="lp-answers-line" style={{ scaleY: bar }} aria-hidden />
            {steps.map((s, i) => {
              const state = i < cur ? 'done' : i === cur ? 'now' : 'next';
              return (
                <li key={s.q} className={`lp-answer ${state}`}>
                  <span className="lp-answer-dot" aria-hidden>
                    {state === 'done' && <Check size={12} strokeWidth={2} />}
                  </span>
                  <span className="lp-answer-q">{s.q}</span>
                  <AnimatePresence initial={false}>
                    {i <= cur && (
                      <motion.span
                        className="lp-answer-a"
                        initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        {s.a}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>

          <div className="lp-plan lp-plan-live">
            <div className="lp-plan-top">
              <div>
                <p className="lp-label">{NAME}’s plan</p>
                <p className="lp-plan-role">{ans.roles.map((r) => roleById(r)!.name).join(' + ')}</p>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={cur}
                  className="lp-why"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {steps[cur].why}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="lp-plan-stats">
              <Stat label="Problems" value={pv.plan.problems.length} />
              <Stat label="Weeks of DSA" value={pv.plan.weeks.length} />
              <Stat label="Course modules" value={pv.courses.reduce((a, c) => a + programModules(c.id), 0)} />
              <Stat label={`Hours a week of ${ans.hours}`} value={pv.weeklyNeed} warn={over} />
            </div>

            <Skyline pv={pv} compact />
            <Timeline pv={pv} start={ans.start} end={ans.end} />

            <div className="lp-first">
              <p className="lp-label">First week</p>
              <ol className="lp-first-list">
                <AnimatePresence initial={false} mode="popLayout">
                  {firstWeek.slice(0, 4).map((x) => (
                    <motion.li
                      key={x.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <span className="lp-first-day num">{x.day}</span>
                      <span className="lp-first-name">{x.name}</span>
                      <span className={`lp-first-diff ${x.difficulty.toLowerCase()}`}>{x.difficulty}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ol>
            </div>
          </div>
        </div>

        <div className="lp-personal-cta">
          <button className="btn btn-primary lp-cta" onClick={() => onStart('signup')}>
            Answer them for yourself
          </button>
          <span className="small muted">About two minutes. Change your answers any time and the plan rebuilds</span>
        </div>
      </div>
    </section>
  );
}
