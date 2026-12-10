import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, LayoutGroup, animate, motion, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { diffDays, formatMonthYear, fromISO } from '../lib/dates';
import { PROGRAM_INFO, type Preview } from '../lib/setup';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** A number that rolls to its new value */
export function Counter({ value, className = 'display num lp-stat-num' }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.7, ease: EASE, onUpdate: setShown });
    return () => c.stop();
  }, [mv, value]);
  return <span className={className}>{Number.isInteger(value) ? Math.round(shown) : shown.toFixed(1)}</span>;
}

export function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div className={warn ? 'lp-stat lp-stat-warn' : 'lp-stat'}>
      <Counter value={value} />
      <span className="lp-stat-label">{label}</span>
    </div>
  );
}

/** One tower per topic, one window per problem; re-forms when the plan changes */
export function Skyline({ pv, compact }: { pv: Preview; compact?: boolean }) {
  const towers = pv.plan.topics.map((t) => ({ t, n: pv.plan.problems.filter((p) => p.topic === t).length }));
  return (
    <div className={compact ? 'lp-skyline compact' : 'lp-skyline'} aria-label={`${pv.plan.problems.length} problems across ${towers.length} topics`}>
      <LayoutGroup>
        <AnimatePresence initial={false}>
          {towers.map(({ t, n }) => (
            <motion.div
              key={t}
              layout
              className="lp-sky-tower"
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
              title={`${t}: ${n}`}
            >
              {Array.from({ length: n }, (_, k) => (
                <motion.span key={k} layout="position" className="lp-sky-win" />
              ))}
            </motion.div>
          ))}
        </AnimatePresence>
      </LayoutGroup>
    </div>
  );
}

/**
 * The plan on a calendar: DSA weeks (revision weeks dimmer), then each course
 * as a bar, all placed by date between the start and the end.
 */
export function Timeline({ pv, start, end }: { pv: Preview; start: string; end: string }) {
  const reduce = useReducedMotion();
  const span = Math.max(diffDays(start, end) + 1, 1);
  const pct = (iso: string) => `${Math.min(Math.max((diffDays(start, iso) / span) * 100, 0), 100)}%`;
  const width = (a: string, b: string) => `${Math.max(((diffDays(a, b) + 1) / span) * 100, 0.6)}%`;
  const t = { duration: reduce ? 0 : 0.6, ease: EASE };
  const ticks: string[] = [];
  const d = fromISO(start);
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  const step = span > 300 ? 3 : span > 150 ? 2 : 1;
  while (true) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    if (iso > end) break;
    ticks.push(iso);
    d.setMonth(d.getMonth() + step);
  }
  return (
    <div className="lp-timeline" aria-label="The plan by date">
      <div className="lp-tl-row">
        <span className="lp-tl-label">DSA</span>
        <div className="lp-tl-track">
          <AnimatePresence initial={false}>
            {pv.plan.weeks.map((w) => (
              <motion.span
                key={w.week}
                className={w.revision ? 'lp-tl-week rev' : 'lp-tl-week'}
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: w.revision ? 1 : 0.35 + Math.min(w.problemIds.length / 8, 0.65), scaleY: 1, left: pct(w.start), width: width(w.start, w.end) }}
                exit={{ opacity: 0, scaleY: 0 }}
                transition={t}
                title={w.revision ? 'Revision week' : `${w.problemIds.length} problems`}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
      {pv.courses.map((c) => (
        <div key={c.id} className="lp-tl-row">
          <span className="lp-tl-label">Course</span>
          <div className="lp-tl-track">
            <motion.span className="lp-tl-course" initial={false} animate={{ left: pct(c.start), width: width(c.start, c.end) }} transition={t}>
              <span>{PROGRAM_INFO[c.id].short}</span>
            </motion.span>
          </div>
        </div>
      ))}
      <div className="lp-tl-row lp-tl-axis">
        <span className="lp-tl-label" />
        <div className="lp-tl-track">
          {ticks.map((iso) => (
            <span key={iso} className="lp-tl-tick num" style={{ left: pct(iso) }}>
              {formatMonthYear(iso)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Fades and rises once when scrolled into view */
export function Reveal({ children, as = 'div', className, delay = 0 }: { children: ReactNode; as?: 'div' | 'li'; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const C = as === 'li' ? motion.li : motion.div;
  return (
    <C
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </C>
  );
}

/** Headline words rise in one after another */
export function Words({ text, delay = 0, inView = false }: { text: string; delay?: number; inView?: boolean }) {
  const reduce = useReducedMotion();
  // Watch the wrapper: each word starts clipped out of its own box, so it would never count as seen
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '-60px' });
  const show = !inView || seen;
  const from = reduce ? { opacity: 0 } : { y: '110%' };
  const to = reduce ? { opacity: 1 } : { y: '0%' };
  return (
    <span ref={ref}>
      {text.split(' ').map((w, i) => (
        <span key={i}>
          <span className="lp-word">
            <motion.span initial={from} animate={show ? to : from} transition={{ delay: delay + i * 0.05, duration: 0.7, ease: EASE }}>
              {w}
            </motion.span>
          </span>{' '}
        </span>
      ))}
    </span>
  );
}
