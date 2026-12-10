import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CirclePlay, ExternalLink, Trash2, X } from 'lucide-react';
import { companiesFor, companyCount, videoUrl } from '../data/extras';
import { useStore } from '../lib/store';
import type { ProblemView } from '../lib/model';
import { sortAttempts } from '../lib/revision';
import { formatLong, relativeDay } from '../lib/dates';
import type { Lang, Result } from '../types';
import { Diff, LANG_LABEL, STATUS_TEXT, Segmented, StatusTag, WindowGlyph, plural, toast } from './bits';

interface Props {
  district: number | null;
  problem: number | null;
  sheet: boolean;
  onClose: () => void;
  onPickProblem: (id: number) => void;
  onBackToDistrict: () => void;
}

export function Panel({ district, problem, sheet, onClose, onPickProblem, onBackToDistrict }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, [district, problem]);

  const { plan } = useStore();
  const variants = sheet
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { x: 24, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: 24, opacity: 0 } };

  return (
    <motion.aside
      ref={ref}
      tabIndex={-1}
      className={sheet ? 'panel panel-sheet' : 'panel'}
      aria-label={problem ? 'Problem' : 'District'}
      {...variants}
      transition={{ duration: sheet ? 0.36 : 0.26, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="panel-top">
        {problem && district !== null ? (
          <button className="btn-quiet" onClick={onBackToDistrict}>
            <ArrowLeft size={16} strokeWidth={1.5} />
            {plan.topics[district]}
          </button>
        ) : (
          <span />
        )}
        <button className="icon-btn" onClick={onClose} aria-label="Close panel">
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>
      <div className="panel-body">
        {problem ? <ProblemDetail id={problem} /> : district !== null ? <DistrictList index={district} onPick={onPickProblem} /> : null}
      </div>
    </motion.aside>
  );
}

function DistrictList({ index, onPick }: { index: number; onPick: (id: number) => void }) {
  const { model, plan } = useStore();
  const t = model.topics[index];
  return (
    <div>
      <p className="eyebrow">District {index + 1} of {plan.topics.length}</p>
      <h2 className="panel-title">{t.name}</h2>
      <p className="panel-meta">
        <span className="num">{t.solved}/{t.problems.length}</span> solved
        {t.strength !== null && (
          <>
            {' · '}
            <span className="num">{Math.round(t.strength * 100)}%</span> alone
          </>
        )}
        {t.complete && ' · beacon lit'}
      </p>
      {t.overdue > 0 && <p className="warn-line">Street lamps dimmed: {plural(t.overdue, 'redo')} overdue</p>}
      <ul className="rows">
        {t.problems.map((p) => (
          <li key={p.id}>
            <button className="row" onClick={() => onPick(p.id)}>
              <WindowGlyph status={p.status} due={p.redoDue} />
              <span className="row-num num">{p.n}</span>
              <span className="row-name">{p.name}</span>
              <Diff d={p.difficulty} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

const RESULT_BUTTONS: { result: Result; label: string }[] = [
  { result: 'alone', label: 'Solved alone' },
  { result: 'hint', label: 'With hint' },
  { result: 'failed', label: 'Failed' },
];

function ProblemDetail({ id }: { id: number }) {
  const { model, state, dispatch } = useStore();
  const p = model.byId.get(id)!;
  const [minutes, setMinutes] = useState('');
  const [lang, setLang] = useState<Lang>(state.prefs.lang);
  const [note, setNote] = useState(p.note);
  const [armed, setArmed] = useState<number | null>(null);

  useEffect(() => {
    setNote(p.note);
    setMinutes('');
    setArmed(null);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const video = videoUrl(id);
  const attempts = sortAttempts(state.attempts[id] ?? []).reverse();
  const first = attempts.length === 0;
  const r = p.revision;
  const logLabel = first
    ? 'Log your first try'
    : r.nextRedo
      ? `Log redo ${r.nextRedo} of 3`
      : 'Log another try';

  function log(result: Result) {
    const m = minutes.trim() === '' ? null : Math.max(0, Math.round(Number(minutes)));
    dispatch({ type: 'log', id, result, minutes: Number.isFinite(m as number) ? m : null, lang, date: model.today });
    setMinutes('');
    toast(`${p.name}: ${STATUS_TEXT[result].toLowerCase()}${m ? ` in ${m} min` : ''}`);
  }

  function saveNote() {
    if (note !== p.note) dispatch({ type: 'note', id, note: note.trim() });
  }

  return (
    <div>
      <p className="eyebrow">
        <span className="num">#{p.n}</span> · {p.topic}
      </p>
      <h2 className="panel-title">{p.name}</h2>
      <p className="panel-meta">
        <Diff d={p.difficulty} />
        <span>
          Week {p.week} · {formatLong(p.date)}
        </span>
      </p>

      <div className="panel-actions">
        <a className="btn btn-primary" href={p.link} target="_blank" rel="noreferrer">
          Open problem
          <ExternalLink size={16} strokeWidth={1.5} />
        </a>
        {video && (
          <a className="btn btn-ghost" href={video} target="_blank" rel="noreferrer" title="Solution explanation on YouTube">
            <CirclePlay size={16} strokeWidth={1.5} />
            Watch solution
          </a>
        )}
      </div>

      <section className="panel-section">
        <div className="section-head">
          <h3>{logLabel}</h3>
          <StatusTag status={p.status} due={p.redoDue} />
        </div>
        <div className="log-inputs">
          <Segmented
            label="Language"
            value={lang}
            onChange={(v) => {
              setLang(v);
              dispatch({ type: 'lang', lang: v });
            }}
            options={[
              { value: 'cpp', label: 'C++' },
              { value: 'python', label: 'Python' },
            ]}
          />
          <label className="field field-min">
            <span className="field-label">Minutes</span>
            <input
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="35"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value.replace(/[^0-9]/g, '').slice(0, 3))}
            />
          </label>
        </div>
        <div className="result-buttons">
          {RESULT_BUTTONS.map((b) => (
            <button key={b.result} className={`btn result-btn result-${b.result}`} onClick={() => log(b.result)}>
              <WindowGlyph status={b.result} />
              {b.label}
            </button>
          ))}
        </div>
        <p className="hint-line">
          {r.due
            ? `Redo ${r.nextRedo} of 3 due ${relativeDay(r.due, model.today)}`
            : r.remaining === 0
              ? 'All three redos passed'
              : 'Redos follow at 3, 7 and 21 days. A failed redo starts the cycle again'}
        </p>
      </section>

      <AskedAt id={id} />

      <section className="panel-section">
        <label className="field">
          <span className="field-label">The trick</span>
          <input
            value={note}
            maxLength={160}
            placeholder="One line you want to remember"
            onChange={(e) => setNote(e.target.value)}
            onBlur={saveNote}
            onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
          />
        </label>
      </section>

      {attempts.length > 0 && (
        <section className="panel-section">
          <h3>History</h3>
          <ul className="history">
            {attempts.map((a, i) => (
              <li key={a.at}>
                <WindowGlyph status={a.result} />
                <span>{STATUS_TEXT[a.result]}</span>
                <span className="num muted">{a.minutes != null ? `${a.minutes} min` : '–'}</span>
                <span className="muted">{LANG_LABEL[a.lang]}</span>
                <span className="muted">
                  {i === attempts.length - 1 ? 'First try' : `Redo`} · {formatLong(a.date)}
                </span>
                {armed === a.at ? (
                  <button
                    className="btn-quiet danger"
                    onClick={() => {
                      dispatch({ type: 'deleteAttempt', id, at: a.at });
                      setArmed(null);
                    }}
                  >
                    Delete
                  </button>
                ) : (
                  <button className="icon-btn" aria-label="Delete this attempt" onClick={() => setArmed(a.at)}>
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export type { ProblemView };

function AskedAt({ id }: { id: number }) {
  const [all, setAll] = useState(false);
  useEffect(() => setAll(false), [id]);
  const list = companiesFor(id);
  const count = companyCount(id);
  if (list.length === 0) return null;
  const shown = all ? list : list.slice(0, 6);
  return (
    <section className="panel-section">
      <div className="section-head">
        <h3>Asked at</h3>
        <span className="small muted num">{plural(count, 'company', 'companies')}</span>
      </div>
      <ul className="asked">
        {shown.map((c) => (
          <li key={c.name}>
            <span className="asked-name">{c.name}</span>
            <span className="asked-bar" aria-hidden>
              <span style={{ transform: `scaleX(${c.freq / 100})` }} />
            </span>
            <span className="asked-freq num">{Math.round(c.freq)}</span>
            <span className="asked-meta num">{c.recent ? 'recent' : ''}</span>
          </li>
        ))}
      </ul>
      {list.length > 6 && (
        <button className="link small" onClick={() => setAll((a) => !a)}>
          {all ? 'Show fewer' : `Show top ${list.length}`}
        </button>
      )}
      <p className="hint-line">Frequency out of 100 is how often each company asks it, from LeetCode company tags. Recent means the last six months</p>
    </section>
  );
}
