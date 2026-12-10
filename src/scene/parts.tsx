import { memo } from 'react';
import { motion } from 'framer-motion';
import type { ProblemView } from '../lib/model';
import type { DistrictGeo, Pt } from './geometry';

export const STATUS_WORD: Record<ProblemView['status'], string> = {
  none: 'not started',
  alone: 'solved alone',
  hint: 'solved with a hint',
  failed: 'failed',
};

export function problemLabel(p: ProblemView): string {
  const bits = [`Problem ${p.n}, ${p.name}`, p.difficulty, STATUS_WORD[p.status]];
  if (p.redoDue) bits.push(p.redoOverdue ? 'redo overdue' : 'redo due today');
  return bits.join(', ');
}

/* ---------------------------------------------------------------- Window */

interface WindowProps {
  p: ProblemView;
  x: number;
  y: number;
  size: number;
  focusable: boolean;
  selected: boolean;
  onSelect: (id: number) => void;
}

export const SceneWindow = memo(function SceneWindow({ p, x, y, size, focusable, selected, onSelect }: WindowProps) {
  const s = size;
  const lit = p.status === 'alone' ? 1 : 0;
  const half = p.status === 'hint' ? 1 : 0;
  return (
    <g
      className={`win win-${p.status}${p.redoDue ? ' win-due' : ''}${selected ? ' win-selected' : ''}`}
      role="button"
      tabIndex={focusable ? 0 : -1}
      aria-label={problemLabel(p)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(p.id);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onSelect(p.id);
        }
      }}
    >
      <title>{`${p.n}. ${p.name}`}</title>
      {/* larger invisible hit area */}
      <rect x={x - 2} y={y - 2} width={s + 4} height={s + 4} fill="transparent" />
      {p.redoDue && (
        <rect className="win-due-ring" x={x - 2.5} y={y - 2.5} width={s + 5} height={s + 5} rx={1.5} />
      )}
      <rect className="win-frame" x={x + 0.5} y={y + 0.5} width={s - 1} height={s - 1} rx={0.8} />
      <motion.rect
        className="win-fill"
        x={x}
        y={y}
        width={s}
        height={s}
        rx={0.8}
        initial={false}
        animate={{ opacity: lit }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.rect
        className="win-fill"
        x={x}
        y={y + s / 2}
        width={s}
        height={s / 2}
        initial={false}
        animate={{ opacity: half }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      />
      {p.status === 'failed' && (
        <g className="win-cross">
          <line x1={x + 2} y1={y + 2} x2={x + s - 2} y2={y + s - 2} />
          <line x1={x + s - 2} y1={y + 2} x2={x + 2} y2={y + s - 2} />
        </g>
      )}
      {selected && <rect className="win-select" x={x - 3.5} y={y - 3.5} width={s + 7} height={s + 7} rx={2} />}
    </g>
  );
});

/* ---------------------------------------------------------------- Tower */

export function TowerBody({ g, complete, overdue }: { g: DistrictGeo; complete: boolean; overdue: number }) {
  const { x, y, w, h, roof } = g;
  const roofTop = y;
  const bodyTop = y + 10;
  let roofShape;
  if (roof === 0) {
    roofShape = <rect className="tower" x={x + 3} y={roofTop + 4} width={w - 6} height={6} />;
  } else if (roof === 1) {
    roofShape = <path className="tower" d={`M${x} ${bodyTop} L${x + w / 2} ${roofTop} L${x + w} ${bodyTop} Z`} />;
  } else if (roof === 2) {
    roofShape = (
      <path
        className="tower"
        d={`M${x} ${bodyTop} L${x} ${roofTop + 5} L${x + w * 0.4} ${roofTop + 5} L${x + w * 0.4} ${roofTop} L${x + w} ${roofTop} L${x + w} ${bodyTop} Z`}
      />
    );
  } else {
    roofShape = <rect className="tower" x={x + w * 0.2} y={roofTop + 2} width={w * 0.6} height={8} />;
  }
  const bx = x + w / 2;
  const by = roof === 1 ? roofTop - 1 : roofTop + (roof === 0 ? 3 : roof === 3 ? 1 : -1);
  return (
    <g>
      {roofShape}
      <rect className="tower" x={x} y={bodyTop} width={w} height={h - 10} />
      <line className="tower-edge" x1={x + 0.5} y1={bodyTop} x2={x + 0.5} y2={y + h} />
      {/* beacon mast */}
      <line className="mast" x1={bx} y1={by} x2={bx} y2={by - 7} />
      <circle className={complete ? 'beacon beacon-on' : 'beacon'} cx={bx} cy={by - 8.5} r={2} />
      {complete && <circle className="beacon-halo" cx={bx} cy={by - 8.5} r={9} />}
      <title>{overdue ? `${overdue} redo${overdue > 1 ? 's' : ''} overdue` : ''}</title>
    </g>
  );
}

export function BeaconRing({ at }: { at: Pt }) {
  return (
    <motion.circle
      className="beacon-ring"
      cx={at.x}
      cy={at.y}
      initial={{ r: 2, opacity: 0.9 }}
      animate={{ r: 34, opacity: 0 }}
      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

export function StreetLamp({ at, dim }: { at: Pt; dim: boolean }) {
  return (
    <g className={dim ? 'lamp lamp-dim' : 'lamp'}>
      <ellipse className="lamp-pool" cx={at.x} cy={at.y + 1} rx={16} ry={4} />
      <line className="lamp-post" x1={at.x} y1={at.y} x2={at.x} y2={at.y - 13} />
      <line className="lamp-post" x1={at.x} y1={at.y - 13} x2={at.x + 3} y2={at.y - 13} />
      <circle className="lamp-head" cx={at.x + 3} cy={at.y - 12} r={1.8} />
    </g>
  );
}

/* ---------------------------------------------------------------- Camps */

export function Camp({ at, high, label }: { at: Pt; high: boolean; label: string }) {
  const s = high ? 1.4 : 1;
  return (
    <g className="camp" transform={`translate(${at.x} ${at.y}) scale(${s})`}>
      <path className="tent" d="M-9 3 L0 -9 L9 3 Z" />
      <path className="tent-door" d="M-1.6 3 L0 -3 L1.6 3 Z" />
      <line className="flag-pole" x1={11} y1={3} x2={11} y2={-17} />
      <path className="flag" d="M11 -17 L20 -14 L11 -11 Z" />
      {high && (
        <>
          <line className="flag-pole" x1={-12} y1={3} x2={-12} y2={-13} />
          <path className="flag flag-2" d="M-12 -13 L-5 -10.5 L-12 -8 Z" />
        </>
      )}
      <text className="scene-caption" x={0} y={15} textAnchor="middle" transform={`scale(${1 / s})`}>
        {label}
      </text>
    </g>
  );
}

export function BaseCamp({ at }: { at: Pt }) {
  return (
    <g className="camp" transform={`translate(${at.x} ${at.y})`}>
      <rect className="tower" x={-16} y={-12} width={20} height={12} />
      <path className="tower" d="M-18 -12 L-6 -20 L6 -12 Z" />
      <rect className="win-fill base-light" x={-11} y={-8} width={5} height={5} />
      <text className="scene-caption" x={-6} y={14} textAnchor="middle">
        Base camp
      </text>
    </g>
  );
}

export function Summit({ at, ready, when = 'Jan 2028' }: { at: Pt; ready: boolean; when?: string }) {
  return (
    <g className="summit" transform={`translate(${at.x} ${at.y})`}>
      <line className="flag-pole" x1={0} y1={0} x2={0} y2={-34} />
      <path className={ready ? 'flag summit-flag ready' : 'flag summit-flag'} d="M0 -34 L18 -29 L0 -24 Z" />
      <text className="scene-label" x={-8} y={-44} textAnchor="end">
        Interview ready
      </text>
      <text className="scene-caption" x={-8} y={-31} textAnchor="end">
        Summit · {when}
      </text>
    </g>
  );
}

/* ---------------------------------------------------------------- Climber */

export function ClimberFigure({ ghost, walking, flip }: { ghost?: boolean; walking?: boolean; flip?: boolean }) {
  return (
    <g className={`climber${ghost ? ' ghost' : ''}${walking ? ' walking' : ''}`} transform={flip ? 'scale(-1 1)' : undefined}>
      {!ghost && <path className="beam" d="M3 -17 L44 -34 L44 -6 Z" />}
      <rect className="pack" x={-6} y={-14} width={4.5} height={7} rx={1} />
      <path className="body" d="M-2 -14 L2.5 -14 L3 -6 L-2 -6 Z" />
      <circle className="head" cx={1} cy={-17.5} r={3} />
      {!ghost && <circle className="lamp-dot" cx={3.6} cy={-18} r={1.1} />}
      <line className="leg leg-a" x1={0} y1={-6} x2={-2} y2={0} />
      <line className="leg leg-b" x1={1.5} y1={-6} x2={4} y2={0} />
      <line className="pole" x1={4} y1={-11} x2={7} y2={0} />
    </g>
  );
}

/* ---------------------------------------------------------------- Landmarks */

export interface LandmarkData {
  id: string;
  kind: string;
  name: string;
  short: string;
  done: number;
  total: number;
  behind: boolean;
}

export function Landmark({ at, d, scale, onOpen }: { at: Pt; d: LandmarkData; scale: number; onOpen: (id: string) => void }) {
  // One floor per module up to 10; longer programs fill floors in proportion
  const floors = Math.min(Math.max(d.total, 4), 10);
  const builtFloors = d.total === 0 ? 0 : d.done === d.total ? floors : Math.floor((d.done / d.total) * floors);
  const fh = 7;
  const w = 30;
  const complete = d.total > 0 && d.done === d.total;
  const topY = -floors * fh;
  return (
    <g
      className={`landmark${complete ? ' complete' : ''}`}
      transform={`translate(${at.x} ${at.y}) scale(${scale})`}
      role="button"
      tabIndex={0}
      aria-label={`${d.name}: ${d.short}, ${d.total ? `${d.done} of ${d.total} modules done` : 'no modules added yet'}${d.behind ? ', behind schedule' : ''}`}
      onClick={() => onOpen(d.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(d.id);
        }
      }}
    >
      <rect x={-w / 2 - 8} y={topY - 26} width={w + 16} height={-topY + 44} fill="transparent" />
      {Array.from({ length: floors }, (_, i) => {
        const built = i < builtFloors;
        const y = -(i + 1) * fh;
        const inset = i * 0.5;
        return built ? (
          <g key={i}>
            <rect className="lm-floor" x={-w / 2 + inset} y={y} width={w - inset * 2} height={fh} />
            <rect className="lm-light" x={-w / 2 + inset + 4} y={y + 2.5} width={w - inset * 2 - 8} height={2} />
          </g>
        ) : (
          <rect key={i} className="lm-scaffold" x={-w / 2 + inset + 0.5} y={y + 0.5} width={w - inset * 2 - 1} height={fh - 1} />
        );
      })}
      <g className="lm-crown" transform={`translate(0 ${topY})`}>
        <Crown kind={d.kind} />
      </g>
      <text className="scene-caption" x={0} y={12} textAnchor="middle">
        {d.name}
      </text>
      <text className="scene-num" x={0} y={23} textAnchor="middle">
        {d.total ? `${d.done}/${d.total}` : 'no modules yet'}
        {d.behind ? ' · behind' : ''}
      </text>
    </g>
  );
}

function Crown({ kind }: { kind: string }) {
  switch (kind) {
    case 'observatory':
      return (
        <>
          <path className="crown" d="M-11 0 A11 11 0 0 1 11 0 Z" />
          <line className="crown-line" x1={2} y1={-10} x2={6} y2={-2} />
        </>
      );
    case 'lab':
      return (
        <>
          <rect className="crown" x={-12} y={-6} width={24} height={6} />
          <rect className="crown" x={-8} y={-14} width={4} height={8} />
          <path className="crown" d="M3 -6 L5 -13 L8 -13 L10 -6 Z" />
        </>
      );
    case 'cloud':
      return (
        <>
          <line className="crown-line" x1={0} y1={0} x2={0} y2={-12} />
          <path className="crown" d="M-9 -12 A9 9 0 0 0 9 -12 Z" />
          <circle className="crown" cx={0} cy={-18} r={2} />
        </>
      );
    case 'forge':
      return (
        <>
          <path className="crown" d="M-12 0 L-12 -4 L12 -8 L12 0 Z" />
          <rect className="crown" x={4} y={-18} width={5} height={12} />
          <circle className="ember" cx={6.5} cy={-21} r={1.6} />
        </>
      );
    default:
      return (
        <>
          <rect className="crown" x={-12} y={-4} width={24} height={4} />
          <line className="crown-line" x1={-7} y1={-4} x2={-7} y2={-30} />
          <line className="crown-line" x1={-7} y1={-14} x2={-1} y2={-14} />
          <line className="crown-line" x1={-7} y1={-24} x2={-1} y2={-24} />
          <path className="crown" d="M2 -4 L2 -24 Q4 -32 6 -24 L6 -4 Z" />
          <path className="crown" d="M2 -8 L0 -4 L2 -4 Z M6 -8 L8 -4 L6 -4 Z" />
        </>
      );
  }
}
