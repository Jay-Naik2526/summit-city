import { Briefcase, ExternalLink, TriangleAlert } from 'lucide-react';
import { useStore } from '../lib/store';
import { addDays, formatLong, formatShort, relativeDay } from '../lib/dates';
import { weeklyStreak } from '../lib/model';
import { Scene } from '../scene/Scene';
import type { Orientation } from '../scene/geometry';
import { Diff, WindowGlyph, plural } from '../components/bits';

interface Props {
  orientation: Orientation;
  selectedDistrict: number | null;
  selectedProblem: number | null;
  panelOpen: boolean;
  onSelectDistrict: (i: number | null) => void;
  onSelectProblem: (id: number) => void;
  onOpenCourse: (id: string) => void;
}

export function Today(props: Props) {
  const wide = props.orientation === 'wide';
  return (
    <div className={`${wide ? 'today today-wide' : 'today today-tall'}${wide && props.selectedDistrict !== null ? ' zoomed' : ''}`}>
      <Scene {...props} />
      <BaseCampCard onSelectProblem={props.onSelectProblem} onOpenCourse={props.onOpenCourse} />
      <AltitudeMeter />
    </div>
  );
}

function BaseCampCard({ onSelectProblem, onOpenCourse }: { onSelectProblem: (id: number) => void; onOpenCourse: (id: string) => void }) {
  const { model, state, plan } = useStore();
  const { position, next, redosDue, currentCourse, today } = model;
  // Application steps from the overdue ones to two weeks ahead
  const soon = state.prep.apps
    .filter((a) => a.date && a.stage !== 'Offer' && a.stage !== 'Rejected' && a.date <= addDays(today, 14))
    .sort((a, b) => a.date.localeCompare(b.date));
  const week = model.weeks[position.week - 1];

  let weekLine: string;
  if (position.phase === 'before') weekLine = `Plan starts ${formatLong(model.weeks[0].effStart)}`;
  else if (position.phase === 'after') weekLine = 'Plan weeks complete';
  else weekLine = `Week ${week.week} of ${plan.weeks.length} · ${week.revision ? 'Revision week' : week.label}`;

  const nextModule = currentCourse?.modules.find((m) => !m.done);

  return (
    <section className="basecamp" aria-labelledby="bc-title">
      <header className="bc-head">
        <h1 id="bc-title" className="display">
          Base camp
        </h1>
        <p className="bc-date">
          {formatLong(today)} · {weekLine}
        </p>
      </header>

      <div className="bc-cols">
      <div className="bc-col">
      <div className="bc-block">
        <p className="bc-label">{next && next.date <= today ? 'Today’s problem' : 'Next problem'}</p>
        {next ? (
          <>
            <button className="bc-problem" onClick={() => onSelectProblem(next.id)}>
              <span className="num muted">#{next.n}</span>
              <span className="bc-problem-name">{next.name}</span>
            </button>
            <p className="bc-meta">
              <Diff d={next.difficulty} />
              <span>{next.topic}</span>
              <span>{next.date === today ? 'Scheduled today' : `${next.date < today ? 'Was due' : 'Scheduled'} ${relativeDay(next.date, today)}`}</span>
            </p>
            <div className="bc-actions">
              <a className="btn btn-primary" href={next.link} target="_blank" rel="noreferrer">
                Open problem
                <ExternalLink size={16} strokeWidth={1.5} />
              </a>
              <button className="btn" onClick={() => onSelectProblem(next.id)}>
                Log result
              </button>
            </div>
          </>
        ) : (
          <p className="bc-empty">All {model.problems.length} attempted. Keep the redos going</p>
        )}
        <p className={model.behindBy ? 'pace pace-behind' : 'pace'}>
          {model.behindBy
            ? `${plural(model.behindBy, 'problem')} behind plan. The faint climber marks where the plan is`
            : position.phase === 'before'
              ? 'Climb starts Monday. Nothing is due yet'
              : 'On pace with the plan'}
        </p>
      </div>
      </div>

      <div className="bc-col">
      <div className="bc-block">
        <p className="bc-label">
          Redos due <span className="num">{redosDue.length}</span>
        </p>
        {redosDue.length ? (
          <ul className="bc-redos">
            {redosDue.slice(0, 3).map((p) => (
              <li key={p.id}>
                <button className="row row-compact" onClick={() => onSelectProblem(p.id)}>
                  <WindowGlyph status={p.status} due />
                  <span className="row-name">{p.name}</span>
                  <span className="muted small">
                    {p.redoOverdue ? `since ${formatShort(p.revision.due!)}` : 'today'}
                  </span>
                </button>
              </li>
            ))}
            {redosDue.length > 3 && <li className="muted small bc-more">{redosDue.length - 3} more due</li>}
          </ul>
        ) : (
          <p className="bc-empty">None due today</p>
        )}
      </div>

      <div className="bc-block">
        <p className="bc-label">Course</p>
        {currentCourse ? (
          <button className="bc-course" onClick={() => onOpenCourse(currentCourse.id)}>
            <span className="bc-course-name">{currentCourse.short}</span>
            <span className="muted small">
              {currentCourse.total === 0
                ? 'Add its modules in Courses'
                : nextModule
                  ? `Next: ${nextModule.name} · ${currentCourse.done}/${currentCourse.total} modules`
                  : 'All modules done'}
            </span>
            {currentCourse.behind && (
              <span className="warn-inline">
                <TriangleAlert size={14} strokeWidth={1.5} />
                Behind schedule
              </span>
            )}
          </button>
        ) : (
          <p className="bc-empty">{model.courses.length ? 'All courses done' : 'No course in your plan'}</p>
        )}
      </div>

      {soon.length > 0 && (
        <div className="bc-block">
          <p className="bc-label">
            Interviews <span className="num">{soon.length}</span>
          </p>
          <ul className="bc-redos">
            {soon.slice(0, 2).map((a) => (
              <li key={a.id}>
                <button
                  className="row row-compact"
                  onClick={() => {
                    localStorage.setItem('summit-city:prep-section', 'apps');
                    window.location.hash = 'prep';
                  }}
                >
                  <Briefcase size={14} strokeWidth={1.5} className="muted" />
                  <span className="row-name">
                    {a.company}
                    {a.next ? ` · ${a.next}` : ''}
                  </span>
                  <span className={a.date < today ? 'warn-inline' : 'muted small'}>{relativeDay(a.date, today)}</span>
                </button>
              </li>
            ))}
            {soon.length > 2 && <li className="muted small bc-more">{soon.length - 2} more in Prep</li>}
          </ul>
        </div>
      )}
      </div>
      </div>
    </section>
  );
}

function AltitudeMeter() {
  const { model, state } = useStore();
  const streak = weeklyStreak(state, model.today);
  const pct = model.solved / model.problems.length;
  return (
    <aside className="altimeter" aria-label="Altitude">
      <div className="alt-row">
        <span className="bc-label">Altitude</span>
        <span className="alt-figure num">
          {model.solved}
          <span className="alt-of">/{model.problems.length}</span>
        </span>
      </div>
      <div className="alt-track" role="meter" aria-valuemin={0} aria-valuemax={model.problems.length} aria-valuenow={model.solved} aria-label="Problems solved">
        <div className="alt-fill" style={{ transform: `scaleX(${pct})` }} />
        {[0.2, 0.4, 0.6, 0.8].map((t) => (
          <span key={t} className="alt-tick" style={{ left: `${t * 100}%` }} />
        ))}
      </div>
      <div className="alt-foot">
        <span>
          Streak <span className="num">{streak.current}</span> wk
        </span>
        <span>
          This week <span className="num">{Math.min(streak.thisWeekCount, 3)}/3</span>
        </span>
      </div>
      <ul className="legend" aria-label="Window key">
        <li><WindowGlyph status="none" size={12} />Not started</li>
        <li><WindowGlyph status="alone" size={12} />Alone</li>
        <li><WindowGlyph status="hint" size={12} />Hint</li>
        <li><WindowGlyph status="failed" size={12} />Failed</li>
        <li><WindowGlyph status="none" due size={12} />Redo due</li>
      </ul>
    </aside>
  );
}
