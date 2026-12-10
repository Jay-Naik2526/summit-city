import { useMemo } from 'react';
import { useStore } from '../lib/store';
import { activityByDay, weeklyStreak, mondayKey } from '../lib/model';
import { addDays, formatLong, fromISO } from '../lib/dates';
import { plural } from '../components/bits';
import type { Lang } from '../types';

export function StatsView() {
  const { model, state } = useStore();
  const streak = weeklyStreak(state, model.today);

  const all = Object.values(state.attempts).flat();
  const firstTries = Object.values(state.attempts).map((l) => [...l].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.at - b.at))[0]);
  const timed = firstTries.filter((a) => a.minutes != null);
  const avgMin = timed.length ? Math.round(timed.reduce((s, a) => s + (a.minutes ?? 0), 0) / timed.length) : null;
  const aloneShare = model.attempted ? model.problems.filter((p) => p.status === 'alone').length / model.attempted : null;

  const langs = all.reduce<Record<Lang, number>>((acc, a) => ({ ...acc, [a.lang]: acc[a.lang] + 1 }), { cpp: 0, python: 0 });

  const ranked = [...model.topics].sort((a, b) => {
    if (a.strength === null && b.strength === null) return a.index - b.index;
    if (a.strength === null) return 1;
    if (b.strength === null) return -1;
    return a.strength - b.strength || a.index - b.index;
  });

  const diffs = (['Easy', 'Medium', 'Hard'] as const).map((d) => {
    const ps = model.problems.filter((p) => p.difficulty === d);
    return { d, total: ps.length, solved: ps.filter((p) => p.status === 'alone' || p.status === 'hint').length };
  });

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="display page-title">Stats</h1>
          <p className="page-sub">{model.attempted ? `${plural(all.length, 'attempt')} logged across ${plural(model.attempted, 'problem')}` : 'Nothing logged yet. Numbers fill in as you climb'}</p>
        </div>
      </header>

      <div className="stat-row">
        <Stat label="Solved" value={`${model.solved}`} of={`/${model.problems.length}`} sub={`${model.plannedByToday} planned by today`} />
        <Stat label="Solved alone" value={aloneShare === null ? '–' : `${Math.round(aloneShare * 100)}%`} sub="of problems attempted" />
        <Stat label="Weekly streak" value={`${streak.current}`} of={streak.current === 1 ? ' week' : ' weeks'} sub={`Best ${streak.best} · this week ${Math.min(streak.thisWeekCount, 3)}/3`} />
        <Stat label="First-try time" value={avgMin === null ? '–' : `${avgMin}`} of={avgMin === null ? '' : ' min'} sub="average, target 35 to 45" />
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Activity</h2>
          <p className="small muted">Problems worked on per day. A week is kept at 3, so rest days never break the streak</p>
        </div>
        <Heatmap />
      </section>

      <div className="stats-split">
        <section className="card">
          <div className="card-head">
            <h2>Topic strength</h2>
            <p className="small muted">Share solved alone, weakest first</p>
          </div>
          <ul className="strength">
            {ranked.map((t) => (
              <li key={t.name} className={t.strength === null ? 'untouched' : ''}>
                <span className="strength-name">{t.name}</span>
                <span className="strength-bar">
                  <span style={{ transform: `scaleX(${t.strength ?? 0})` }} />
                </span>
                <span className="num small strength-num">
                  {t.strength === null ? 'not started' : `${t.alone}/${t.attempted} alone`}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card card-narrow">
          <div className="card-head">
            <h2>By difficulty</h2>
          </div>
          <table className="mini-table">
            <tbody>
              {diffs.map((d) => (
                <tr key={d.d}>
                  <th scope="row">{d.d}</th>
                  <td className="num">
                    {d.solved}
                    <span className="muted">/{d.total}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="card-head card-head-sub">
            <h2>Language</h2>
          </div>
          <table className="mini-table">
            <tbody>
              <tr>
                <th scope="row">C++</th>
                <td className="num">{plural(langs.cpp, 'attempt')}</td>
              </tr>
              <tr>
                <th scope="row">Python</th>
                <td className="num">{plural(langs.python, 'attempt')}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

function Stat({ label, value, of, sub }: { label: string; value: string; of?: string; sub: string }) {
  return (
    <div className="stat">
      <p className="stat-label">{label}</p>
      <p className="stat-value num">
        {value}
        {of && <span className="muted stat-of">{of}</span>}
      </p>
      <p className="small muted">{sub}</p>
    </div>
  );
}

const CELL = 12;
const GAP = 3;

function Heatmap() {
  const { model, state } = useStore();
  const { days, start, weeks, kept } = useMemo(() => {
    const days = activityByDay(state);
    const planStart = mondayKey(model.weeks[0].effStart);
    const firstLogged = [...days.keys()].sort()[0];
    const start = firstLogged && firstLogged < planStart ? mondayKey(firstLogged) : planStart;
    const end = model.weeks[model.weeks.length - 1].effEnd;
    const weeks = Math.ceil((fromISO(end).getTime() - fromISO(start).getTime()) / (7 * 86400000)) + 1;
    return { days, start, weeks, kept: weeklyStreak(state, model.today).keptWeeks };
  }, [state, model.weeks, model.today]);

  const width = 28 + weeks * (CELL + GAP);
  const height = 22 + 7 * (CELL + GAP) + 14;
  const months: { x: number; label: string }[] = [];
  let lastMonth = -1;
  for (let w = 0; w < weeks; w++) {
    const d = fromISO(addDays(start, w * 7));
    if (d.getMonth() !== lastMonth) {
      lastMonth = d.getMonth();
      months.push({ x: 28 + w * (CELL + GAP), label: d.toLocaleString('en-GB', { month: 'short' }) });
    }
  }

  return (
    <div className="heatmap-scroll">
      <svg className="heatmap" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily activity heatmap">
        {months.map((m) => (
          <text key={`${m.x}`} x={m.x} y={10} className="hm-label">
            {m.label}
          </text>
        ))}
        {['Mon', 'Wed', 'Fri'].map((l, i) => (
          <text key={l} x={0} y={22 + i * 2 * (CELL + GAP) + CELL - 2} className="hm-label">
            {l}
          </text>
        ))}
        {Array.from({ length: weeks }, (_, w) => {
          const monday = addDays(start, w * 7);
          const x = 28 + w * (CELL + GAP);
          return (
            <g key={w}>
              {Array.from({ length: 7 }, (_, d) => {
                const iso = addDays(monday, d);
                const n = days.get(iso) ?? 0;
                const level = Math.min(n, 3);
                const isToday = iso === model.today;
                return (
                  <rect
                    key={d}
                    x={x}
                    y={16 + d * (CELL + GAP)}
                    width={CELL}
                    height={CELL}
                    rx={2}
                    className={`hm-cell hm-${level}${isToday ? ' hm-today' : ''}`}
                  >
                    <title>{`${formatLong(iso)}: ${n ? plural(n, 'problem') : 'rest'}`}</title>
                  </rect>
                );
              })}
              <rect
                x={x}
                y={16 + 7 * (CELL + GAP) + 2}
                width={CELL}
                height={3}
                rx={1}
                className={kept.has(monday) ? 'hm-kept on' : 'hm-kept'}
              >
                <title>{kept.has(monday) ? 'Week kept' : 'Week not kept'}</title>
              </rect>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
