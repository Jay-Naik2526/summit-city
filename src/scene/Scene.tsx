import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { useStore } from '../lib/store';
import { buildGeometry, problemWF, type Geometry, type Orientation } from './geometry';
import { useSkyPeriod } from './sky';
import {
  BaseCamp,
  BeaconRing,
  Camp,
  ClimberFigure,
  Landmark,
  SceneWindow,
  StreetLamp,
  Summit,
  TowerBody,
} from './parts';

interface Props {
  orientation: Orientation;
  selectedDistrict: number | null;
  selectedProblem: number | null;
  panelOpen: boolean;
  onSelectDistrict: (index: number | null) => void;
  onSelectProblem: (id: number) => void;
  onOpenCourse: (id: string) => void;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Scene(props: Props) {
  const { orientation, selectedDistrict, selectedProblem, panelOpen, onSelectDistrict, onSelectProblem, onOpenCourse } = props;
  const { model, plan, courses } = useStore();
  const period = useSkyPeriod();
  const reduce = useReducedMotion();
  const geo = useMemo(() => buildGeometry(plan, orientation, courses), [plan, orientation, courses]);
  const wide = orientation === 'wide';

  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 1, h: 1 });
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  /* ------------------------------------------------ arc length for the trail */
  const arc = useMemo(() => arcTable(geo), [geo]);

  /* ------------------------------------------------ climber and ghost */
  const climberU = model.next ? geo.uOfWF(problemWF(model.next)) : 1;
  const ghostU =
    model.behindBy > 0
      ? model.plannedByToday >= model.problems.length
        ? 1
        : geo.uOfWF(problemWF(model.problems[model.plannedByToday]))
      : null;

  const u = useMotionValue(climberU);
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (Math.abs(u.get() - climberU) < 1e-6) return;
    if (reduce) {
      u.set(climberU);
      return;
    }
    setWalking(true);
    const controls = animate(u, climberU, { duration: 1.1, ease: [0.45, 0, 0.25, 1], onComplete: () => setWalking(false) });
    return () => controls.stop();
  }, [climberU, reduce, u]);

  const cx = useTransform(u, (v) => geo.trail(v).x);
  const cy = useTransform(u, (v) => geo.trail(v).y);
  const solidDash = useTransform(u, (v) => `${arc(v)} 100000`);
  const facingLeft = !wide && Math.cos(climberU * Math.PI * 9 + 0.6) < 0;

  /* ------------------------------------------------ zoom (wide only) */
  const fullVB = useMemo(() => [0, 0, geo.width, geo.height] as const, [geo]);
  const targetVB = useMemo(() => {
    if (!wide || selectedDistrict === null) return fullVB;
    const d = geo.districts[selectedDistrict];
    const aspect = box.w / Math.max(box.h, 1);
    const zw = Math.max(640, d.h * aspect * 3.2);
    const zh = zw / aspect;
    const panelPx = panelOpen && box.w > 900 ? 420 : 0;
    const shift = (panelPx / 2) * (zw / box.w);
    const centerX = d.x + d.w / 2 + shift;
    const centerY = d.y + d.h / 2 + 40;
    return [centerX - zw / 2, centerY - zh / 2, zw, zh] as const;
  }, [wide, selectedDistrict, geo, box, panelOpen, fullVB]);

  const [vb, setVB] = useState<readonly number[]>(fullVB);
  const vbRef = useRef<readonly number[]>(fullVB);
  useEffect(() => {
    const from = vbRef.current;
    const to = targetVB;
    if (reduce) {
      vbRef.current = to;
      setVB(to);
      return;
    }
    const controls = animate(0, 1, {
      duration: 0.7,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (t) => {
        const next = from.map((f, i) => f + (to[i] - f) * t);
        vbRef.current = next;
        setVB(next);
      },
    });
    return () => controls.stop();
  }, [targetVB, reduce]);

  /* ------------------------------------------------ tall: start at the climber */
  useEffect(() => {
    if (wide) return;
    const el = wrapRef.current;
    if (!el) return;
    const scale = el.clientWidth / geo.width;
    const y = el.getBoundingClientRect().top + window.scrollY + geo.trail(climberU).y * scale;
    window.scrollTo({ top: Math.max(0, y - window.innerHeight * 0.6) });
    // only on first layout of this orientation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wide, geo]);

  /* ------------------------------------------------ beacon ring when a topic completes */
  const prevComplete = useRef<Set<number> | null>(null);
  const [rings, setRings] = useState<{ key: number; index: number }[]>([]);
  useEffect(() => {
    const now = new Set(model.topics.filter((t) => t.complete).map((t) => t.index));
    const prev = prevComplete.current;
    prevComplete.current = now;
    if (!prev || reduce) return;
    const fresh = [...now].filter((i) => !prev.has(i));
    if (!fresh.length) return;
    const key = Date.now();
    setRings((r) => [...r, ...fresh.map((index) => ({ key, index }))]);
    const t = setTimeout(() => setRings((r) => r.filter((x) => x.key !== key)), 1600);
    return () => clearTimeout(t);
  }, [model.topics, reduce]);

  const [hovered, setHovered] = useState<number | null>(null);
  const currentTopic = model.next ? plan.topics.indexOf(model.next.topic) : null;
  const signFor = new Set<number>([hovered, selectedDistrict, currentTopic].filter((x): x is number => x !== null));

  const landmarkData = model.courses.map((c) => ({
    id: c.id,
    kind: c.landmark,
    name: c.landmarkName,
    short: c.short,
    done: c.done,
    total: c.total,
    behind: c.behind,
  }));

  const svgProps = wide
    ? { viewBox: vb.join(' '), preserveAspectRatio: 'xMidYMax meet' }
    : { viewBox: `0 0 ${geo.width} ${geo.height}`, preserveAspectRatio: 'xMidYMin meet' };

  return (
    <div
      ref={wrapRef}
      className={`scene scene-${orientation} sky-${period}`}
      onClick={() => selectedDistrict !== null && onSelectDistrict(null)}
    >
      <svg className="scene-svg" {...svgProps} role="group" aria-label="Summit City: your climb from base camp to the summit">
        <defs>
          <radialGradient id="lampLight">
            <stop offset="0" stopColor="var(--amber)" stopOpacity="0.55" />
            <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="halo">
            <stop offset="0" stopColor="var(--amber)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--amber)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="beam" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--beam)" stopOpacity="0.5" />
            <stop offset="1" stopColor="var(--beam)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* sky */}
        <g className="stars" aria-hidden>
          {geo.stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
          ))}
        </g>
        {wide && <circle className="moon" cx={1010} cy={120} r={16} aria-hidden />}

        {/* mountains */}
        <g aria-hidden>
          {geo.ridges.map((r, i) => (
            <path key={i} d={r.d} className={`ridge ridge-${r.tone}`} />
          ))}
          <path d={geo.ground} className="ground" />
          {geo.rim && <path d={geo.rim} className="rim" />}
        </g>

        {/* town */}
        <g aria-hidden className="houses">
          {geo.houses.map((h, i) => (
            <g key={i}>
              <rect className="house" x={h.x} y={h.y} width={h.w} height={h.h} />
              {h.lit.map((k) => {
                const cols = Math.floor(h.w / 5);
                return <rect key={k} className="house-win" x={h.x + 1.5 + (k % cols) * 5} y={h.y + 2 + Math.floor(k / cols) * 6} width={2.4} height={2.4} />;
              })}
            </g>
          ))}
        </g>

        {/* trail */}
        <g aria-hidden>
          <path d={geo.trailPath} className="trail-ahead" />
          <motion.path d={geo.trailPath} className="trail-done" style={{ strokeDasharray: solidDash }} />
        </g>

        {/* course landmarks */}
        <g>
          {geo.landmarks.map((l, i) => (
            <Landmark key={l.courseId} at={l.at} d={landmarkData[i]} scale={wide ? 1 : 1.15} onOpen={onOpenCourse} />
          ))}
        </g>

        {/* camps */}
        <g aria-hidden>
          <BaseCamp at={geo.base} />
          {geo.camps.map((c) => (
            <Camp key={`${c.week}-${c.high}`} at={{ x: c.at.x, y: c.at.y + (wide ? 16 : 0) }} high={c.high} label={c.high ? 'High camp' : `Camp · wk ${c.week}`} />
          ))}
          <Summit at={geo.summit} ready={model.solved === model.problems.length} when={summitWhen(model.weeks)} />
        </g>

        {/* districts */}
        <g>
          {geo.districts.map((d) => {
            const t = model.topics[d.index];
            const zoomed = selectedDistrict === d.index;
            return (
              <g
                key={d.topic}
                className={`district${zoomed ? ' district-zoomed' : ''}${t.overdue ? ' district-overdue' : ''}`}
                role="button"
                tabIndex={0}
                aria-label={`${t.name} district: ${t.solved} of ${t.problems.length} solved${t.overdue ? `, ${t.overdue} redo${t.overdue > 1 ? 's' : ''} overdue` : ''}${t.complete ? ', beacon lit' : ''}`}
                aria-expanded={zoomed}
                onMouseEnter={() => setHovered(d.index)}
                onMouseLeave={() => setHovered((h) => (h === d.index ? null : h))}
                onFocus={(e) => e.target === e.currentTarget && setHovered(d.index)}
                onBlur={() => setHovered((h) => (h === d.index ? null : h))}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDistrict(d.index);
                }}
                onKeyDown={(e) => {
                  if (e.target !== e.currentTarget) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectDistrict(d.index);
                  }
                }}
              >
                <StreetLamp at={{ x: d.x + d.w + 6, y: d.base.y + 2 }} dim={t.overdue > 0} />
                <TowerBody g={d} complete={t.complete} overdue={t.overdue} />
                {d.windows.map((w) => {
                  const p = model.byId.get(w.id)!;
                  return (
                    <SceneWindow
                      key={w.id}
                      p={p}
                      x={w.x}
                      y={w.y}
                      size={geo.win}
                      focusable={zoomed || !wide}
                      selected={selectedProblem === w.id}
                      onSelect={onSelectProblem}
                    />
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* beacon rings */}
        <g aria-hidden>
          {rings.map((r) => {
            const d = geo.districts[r.index];
            return <BeaconRing key={`${r.key}-${r.index}`} at={{ x: d.x + d.w / 2, y: d.y - 9 }} />;
          })}
        </g>

        {/* ghost and climber */}
        <g aria-hidden>
          {ghostU !== null && (
            <g transform={`translate(${geo.trail(ghostU).x} ${geo.trail(ghostU).y})`}>
              <ClimberFigure ghost flip={facingLeft} />
              <text className="scene-caption ghost-label" x={0} y={-28} textAnchor="middle">
                Planned
              </text>
            </g>
          )}
          <motion.g style={{ x: cx, y: cy }}>
            <ClimberFigure walking={walking} flip={facingLeft} />
          </motion.g>
        </g>

        {/* district signs on top of everything */}
        <g aria-hidden className="signs">
          <AnimatePresence>
            {[...signFor].map((i) => {
              const d = geo.districts[i];
              const t = model.topics[i];
              const label = t.name;
              const meta = `${t.solved}/${t.problems.length}${t.overdue ? ` · ${t.overdue} overdue` : ''}`;
              const wLabel = Math.max(label.length * 6.1, meta.length * 5.6) + 16;
              const sx = d.x + d.w / 2;
              const sy = d.y - 22;
              return (
                <motion.g
                  key={i}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: EASE }}
                >
                  <g transform={`translate(${sx} ${sy})`}>
                    <rect className="sign" x={-wLabel / 2} y={-30} width={wLabel} height={28} rx={4} />
                    <line className="sign-stem" x1={0} y1={-2} x2={0} y2={8} />
                    <text className="sign-title" x={0} y={-18} textAnchor="middle">
                      {label}
                    </text>
                    <text className="sign-meta" x={0} y={-7} textAnchor="middle">
                      {meta}
                    </text>
                  </g>
                </motion.g>
              );
            })}
          </AnimatePresence>
        </g>
      </svg>
    </div>
  );
}

function arcTable(geo: Geometry) {
  const N = 600;
  const lens = new Float64Array(N + 1);
  let prev = geo.trail(0);
  for (let i = 1; i <= N; i++) {
    const p = geo.trail(i / N);
    lens[i] = lens[i - 1] + Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return (u: number) => {
    const f = Math.min(Math.max(u, 0), 1) * N;
    const i = Math.floor(f);
    if (i >= N) return lens[N];
    return lens[i] + (lens[i + 1] - lens[i]) * (f - i);
  };
}


function summitWhen(weeks: { effEnd: string }[]): string {
  const last = weeks[weeks.length - 1];
  return last ? new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(new Date(last.effEnd + 'T00:00:00')) : '';
}
