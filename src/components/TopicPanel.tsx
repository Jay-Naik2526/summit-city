import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { DETAILS } from '../data/details';
import type { PrepGroup } from '../data/prep';
import { useStore } from '../lib/store';
import { formatLong } from '../lib/dates';
import { Diff } from './bits';

/** Where a topic's own practice link comes from, named by its site */
function practiceLabel(url: string): string {
  if (url.includes('indiabix.com')) return 'Practice questions (IndiaBix)';
  if (url.includes('awesome-low-level-design')) return 'Worked design with code (Awesome LLD)';
  if (url.includes('system-design-primer')) return 'Worked solution (System Design Primer)';
  if (url.includes('refactoring.guru')) return 'Refactoring Guru';
  if (url.includes('leetcode.com')) return 'Solve on LeetCode';
  return 'Open';
}

interface Props {
  group: PrepGroup;
  id: string;
  /** SQL problems keep their done date with the company lists, keyed by slug */
  shared?: boolean;
  sheet: boolean;
  onClose: () => void;
  onPick: (id: string) => void;
}

export function TopicPanel({ group, id, shared, sheet, onClose, onPick }: Props) {
  const { state, dispatch, model } = useStore();
  const ref = useRef<HTMLElement>(null);
  const index = group.items.findIndex((i) => i.id === id);
  const item = group.items[index];
  const detail = DETAILS[id];
  const doneOn = shared ? state.extra[id] : state.prep.done[id];
  const prev = group.items[index - 1];
  const next = group.items[index + 1];

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.querySelector('.panel-body')?.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, textarea, select')) return;
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && next) onPick(next.id);
      else if (e.key === 'ArrowLeft' && prev) onPick(prev.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, onClose, onPick]);

  if (!item) return null;

  const links = [...(detail?.links ?? [])];
  if (item.url && !links.some(([, u]) => u === item.url)) links.unshift([practiceLabel(item.url), item.url]);
  const [primary, ...rest] = links;

  const variants = sheet
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { x: 24, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: 24, opacity: 0 } };

  return (
    <motion.aside
      ref={ref}
      tabIndex={-1}
      className={sheet ? 'panel panel-sheet' : 'panel'}
      aria-label={item.title}
      {...variants}
      transition={{ duration: sheet ? 0.36 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="panel-top">
        <div className="topic-steps">
          <button className="icon-btn" disabled={!prev} onClick={() => prev && onPick(prev.id)} aria-label="Previous topic" title={prev?.title}>
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <span className="small muted num">
            {index + 1} of {group.items.length}
          </span>
          <button className="icon-btn" disabled={!next} onClick={() => next && onPick(next.id)} aria-label="Next topic" title={next?.title}>
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
        </div>
        <button className="icon-btn" onClick={onClose} aria-label="Close topic">
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className="panel-body">
        <p className="eyebrow">{group.title}</p>
        <h2 className="panel-title">{item.title}</h2>
        <p className="panel-meta">
          {item.difficulty && <Diff d={item.difficulty} />}
          <span>{doneOn ? `Done ${formatLong(doneOn)}` : 'Not done yet'}</span>
        </p>

        <div className="panel-actions">
          <button
            className={doneOn ? 'btn btn-ghost' : 'btn btn-primary'}
            aria-pressed={Boolean(doneOn)}
            onClick={() =>
              dispatch(shared ? { type: 'toggleExtra', slug: id, date: model.today } : { type: 'togglePrep', id, date: model.today })
            }
          >
            <Check size={16} strokeWidth={1.5} />
            {doneOn ? 'Done' : 'Mark done'}
          </button>
          {primary && (
            <a className="btn btn-ghost" href={primary[1]} target="_blank" rel="noreferrer">
              {shared ? 'Solve' : 'Study'}
              <ExternalLink size={16} strokeWidth={1.5} />
            </a>
          )}
        </div>

        {detail ? (
          <>
            <p className="topic-summary">{detail.summary}</p>
            {item.detail && <p className="small muted topic-goal">Goal: {item.detail}</p>}

            <section className="panel-section">
              <h3>{shared ? 'How to solve it' : 'Know this cold'}</h3>
              <ul className="topic-points">
                {detail.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>

            {detail.questions && detail.questions.length > 0 && (
              <section className="panel-section">
                <h3>{shared ? 'Also asked' : 'Interviewers ask'}</h3>
                <ul className="topic-questions">
                  {detail.questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </section>
            )}
          </>
        ) : (
          item.detail && <p className="topic-summary">{item.detail}</p>
        )}

        {links.length > 0 && (
          <section className="panel-section">
            <h3>{shared ? 'Solve and revise the concepts' : 'Read and practice'}</h3>
            <ul className="topic-links">
              {[primary, ...rest].map(([label, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    <span>{label}</span>
                    <span className="topic-host">{new URL(url).hostname.replace(/^www\./, '')}</span>
                    <ExternalLink size={14} strokeWidth={1.5} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {next && (
          <button className="topic-next" onClick={() => onPick(next.id)}>
            <span className="small muted">Next</span>
            <span>{next.title}</span>
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>
    </motion.aside>
  );
}
