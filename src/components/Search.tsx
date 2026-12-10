import { useEffect, useMemo, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useStore } from '../lib/store';
import type { Status } from '../lib/model';
import { Diff, Kbd, WindowGlyph } from './bits';

type StatusFilter = 'any' | Status | 'due';

export function Search({ onClose, onPick }: { onClose: () => void; onPick: (id: number) => void }) {
  const { model, plan } = useStore();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('any');
  const [diff, setDiff] = useState('any');
  const [status, setStatus] = useState<StatusFilter>('any');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return model.problems.filter((p) => {
      if (needle && !`${p.n} ${p.name}`.toLowerCase().includes(needle)) return false;
      if (topic !== 'any' && p.topic !== topic) return false;
      if (diff !== 'any' && p.difficulty !== diff) return false;
      if (status === 'due') return p.redoDue;
      if (status !== 'any' && p.status !== status) return false;
      return true;
    });
  }, [model.problems, q, topic, diff, status]);

  useEffect(() => setActive(0), [q, topic, diff, status]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  function onKey(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault();
      onPick(results[active].id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="search" role="dialog" aria-modal="true" aria-label="Search problems" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <div className="search-input">
          <SearchIcon size={18} strokeWidth={1.5} className="muted" aria-hidden />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or number"
            aria-label="Search"
            aria-controls="search-results"
            aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
          />
          <Kbd>Esc</Kbd>
        </div>
        <div className="search-filters">
          <label className="select">
            <span className="sr-only">Topic</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="any">All topics</option>
              {plan.topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="select">
            <span className="sr-only">Difficulty</span>
            <select value={diff} onChange={(e) => setDiff(e.target.value)}>
              <option value="any">Any difficulty</option>
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </label>
          <label className="select">
            <span className="sr-only">Status</span>
            <select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
              <option value="any">Any status</option>
              <option value="none">Not started</option>
              <option value="alone">Solved alone</option>
              <option value="hint">With hint</option>
              <option value="failed">Failed</option>
              <option value="due">Redo due</option>
            </select>
          </label>
          <span className="small muted num search-count">{results.length}</span>
        </div>
        <ul className="search-results" id="search-results" role="listbox" ref={listRef}>
          {results.map((p, i) => (
            <li
              key={p.id}
              id={`sr-${p.id}`}
              data-i={i}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'row active' : 'row'}
              onMouseMove={() => setActive(i)}
              onClick={() => onPick(p.id)}
            >
              <WindowGlyph status={p.status} due={p.redoDue} />
              <span className="row-num num">{p.n}</span>
              <span className="row-name">{p.name}</span>
              <span className="small muted row-topic">{p.topic}</span>
              <Diff d={p.difficulty} />
            </li>
          ))}
          {results.length === 0 && <li className="search-empty muted">No problems match</li>}
        </ul>
      </div>
    </div>
  );
}
