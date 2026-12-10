import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Status } from '../lib/model';
import type { Difficulty, Lang } from '../types';

/** The lit-window square: the app's status mark everywhere outside the scene. */
export function WindowGlyph({ status, due = false, size = 14 }: { status: Status; due?: boolean; size?: number }) {
  const s = size;
  const pad = 2;
  const inner = s - pad * 2;
  return (
    <svg className={`glyph win-${status}${due ? ' win-due' : ''}`} width={s} height={s} viewBox={`0 0 ${s} ${s}`} aria-hidden>
      {due && <rect className="win-due-ring" x={0.5} y={0.5} width={s - 1} height={s - 1} rx={2} />}
      <rect className="win-frame" x={pad + 0.5} y={pad + 0.5} width={inner - 1} height={inner - 1} rx={1} />
      {status === 'alone' && <rect className="win-fill" x={pad} y={pad} width={inner} height={inner} rx={1} />}
      {status === 'hint' && <rect className="win-fill" x={pad} y={pad + inner / 2} width={inner} height={inner / 2} />}
      {status === 'failed' && (
        <g className="win-cross">
          <line x1={pad + 2} y1={pad + 2} x2={s - pad - 2} y2={s - pad - 2} />
          <line x1={s - pad - 2} y1={pad + 2} x2={pad + 2} y2={s - pad - 2} />
        </g>
      )}
    </svg>
  );
}

export const STATUS_TEXT: Record<Status, string> = {
  none: 'Not started',
  alone: 'Solved alone',
  hint: 'With hint',
  failed: 'Failed',
};

export function StatusTag({ status, due }: { status: Status; due?: boolean }) {
  return (
    <span className="status-tag">
      <WindowGlyph status={status} due={due} />
      <span>{STATUS_TEXT[status]}</span>
    </span>
  );
}

export function Diff({ d }: { d: Difficulty }) {
  return <span className={`diff diff-${d.toLowerCase()}`}>{d}</span>;
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>;
}

export const LANG_LABEL: Record<Lang, string> = { cpp: 'C++', python: 'Python' };

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ toasts */

type Toast = { id: number; text: string };
let push: ((t: string) => void) | null = null;
export const toast = (text: string) => push?.(text);

export function Toasts() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    push = (text) => {
      const id = Date.now() + Math.random();
      setItems((x) => [...x.slice(-2), { id, text }]);
      setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 3200);
    };
    return () => {
      push = null;
    };
  }, []);
  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {items.map((t) => (
          <motion.div
            key={t.id}
            className="toast"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function useMedia(query: string): boolean {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    on();
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return m;
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}
