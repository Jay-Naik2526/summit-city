import { useEffect, useRef, useState } from 'react';
import { CalendarClock, Tent, Undo2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { addDays, formatLong, formatRange, formatShort } from '../lib/dates';
import { makePush } from '../lib/schedule';
import { Diff, WindowGlyph, plural, toast } from '../components/bits';

export function PlanView({ onSelectProblem }: { onSelectProblem: (id: number) => void }) {
  const { model, state, dispatch, plan } = useStore();
  const [confirming, setConfirming] = useState(false);
  const currentRef = useRef<HTMLLIElement>(null);
  const { position, weeks } = model;

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center' });
  }, []);

  const push = makePush(weeks, model.today);
  const lastEnd = weeks[weeks.length - 1].effEnd;

  function doPush() {
    dispatch({ type: 'push', push });
    setConfirming(false);
    toast(`Week ${push.fromWeek} onward moved by one week`);
  }

  const phases: { n: 1 | 2; title: string }[] = [
    { n: 1, title: 'Phase 1 · Core' },
    { n: 2, title: `Phase 2 · Complete the ${plan.problems.length}` },
  ];

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="display page-title">Plan</h1>
          <p className="page-sub">
            {position.phase === 'before' ? 'Starts ' + formatLong(weeks[0].effStart) : `Week ${position.week} of ${plan.weeks.length}`}
            {' · '}finishes {formatLong(lastEnd)}
            {state.pushes.length > 0 && ` · pushed back ${plural(state.pushes.length, 'week')}`}
          </p>
        </div>
        <div className="page-actions">
          {state.pushes.length > 0 && (
            <button
              className="btn btn-ghost"
              onClick={() => {
                dispatch({ type: 'undoPush' });
                toast('Last push undone');
              }}
            >
              <Undo2 size={16} strokeWidth={1.5} />
              Undo last push
            </button>
          )}
          {confirming ? (
            <div className="confirm" role="group" aria-label="Confirm push">
              <span className="small">
                Week {push.fromWeek} onward moves 7 days. New finish {formatLong(addDays(lastEnd, 7))}
              </span>
              <button className="btn btn-primary" onClick={doPush} autoFocus>
                Push
              </button>
              <button className="btn btn-ghost" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="btn" onClick={() => setConfirming(true)}>
              <CalendarClock size={16} strokeWidth={1.5} />
              Push plan by 1 week
            </button>
          )}
        </div>
      </header>

      {phases.map((ph) => (
        <section key={ph.n} className="plan-phase">
          <h2 className="phase-title">{ph.title}</h2>
          <ol className="weeks">
            {weeks
              .filter((w) => w.phase === ph.n)
              .map((w) => {
                const isCurrent = position.phase === 'during' && w.week === position.week;
                return (
                  <li key={w.week} ref={isCurrent ? currentRef : undefined} className={`week${isCurrent ? ' week-current' : ''}${w.revision ? ' week-rev' : ''}`}>
                    <div className="week-when">
                      <span className="num week-n">Wk {w.week}</span>
                      <span className="small muted">{formatRange(w.effStart, w.effEnd)}</span>
                      {w.shift > 0 && <span className="small shifted">+{w.shift} wk</span>}
                      {isCurrent && <span className="now-tag">{model.today < w.effStart ? `Starts ${formatShort(w.effStart)}` : 'This week'}</span>}
                    </div>
                    <div className="week-what">
                      {w.revision ? (
                        <>
                          <p className="week-label">
                            <Tent size={16} strokeWidth={1.5} className="muted" />
                            Revision camp
                          </p>
                          <ul className="tasks">
                            {w.tasks.map((t) => (
                              <li key={t} className="small">{t}</li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <>
                          <p className="week-label">{w.label}</p>
                          <ul className="week-problems">
                            {w.problemIds.map((id) => {
                              const p = model.byId.get(id)!;
                              return (
                                <li key={id}>
                                  <button className="row" onClick={() => onSelectProblem(id)}>
                                    <WindowGlyph status={p.status} due={p.redoDue} />
                                    <span className="row-day small muted">{p.day}</span>
                                    <span className="row-num num">{p.n}</span>
                                    <span className="row-name">{p.name}</span>
                                    <Diff d={p.difficulty} />
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}

      <section className="plan-phase">
        <h2 className="phase-title">Phase 3 · Interview ready</h2>
        <p className="page-note">
          Weekly: one timed mock (2 problems, 45 min), 3 random redos, and your weakest topic. Explain the approach aloud.
        </p>
      </section>
    </div>
  );
}
