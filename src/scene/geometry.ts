import type { Plan, Problem } from '../types';
import type { Course } from '../data/courses';
import { diffDays } from '../lib/dates';

export type Orientation = 'wide' | 'tall';

export interface Pt {
  x: number;
  y: number;
}

const DAY_FRAC: Record<Problem['day'], number> = { Mon: 0, Tue: 1 / 7, Wed: 2 / 7, Thu: 3 / 7, Fri: 4 / 7, Sat: 5 / 7, Sun: 6 / 7 };

/** Week-float: 0 = Monday of week 1, 1 = Monday of week 2, ... */
export const problemWF = (p: Problem) => p.week - 1 + DAY_FRAC[p.day];

/* Deterministic noise so the skyline never changes between renders */
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface DistrictGeo {
  topic: string;
  index: number;
  u: number;
  base: Pt;
  /** Tower rectangle */
  x: number;
  y: number;
  w: number;
  h: number;
  cols: number;
  roof: 0 | 1 | 2 | 3;
  windows: { id: number; x: number; y: number }[];
  /** Which side of the trail the label sits on, tall layout only */
  side: 1 | -1;
}

export interface Geometry {
  orientation: Orientation;
  width: number;
  height: number;
  trail: (u: number) => Pt;
  trailPath: string;
  uOfWF: (wf: number) => number;
  base: Pt;
  summit: Pt;
  districts: DistrictGeo[];
  camps: { week: number; u: number; at: Pt; high: boolean }[];
  landmarks: { courseId: string; kind: string; u: number; at: Pt }[];
  ridges: { d: string; tone: number }[];
  houses: { x: number; y: number; w: number; h: number; lit: number[] }[];
  rim: string;
  ground: string;
  stars: { x: number; y: number; r: number; o: number }[];
  win: number;
  gap: number;
}

export function buildGeometry(plan: Plan, orientation: Orientation, courses: Pick<Course, 'id' | 'start' | 'end' | 'landmark'>[] = []): Geometry {
  const LAST_WF = Math.max(plan.weeks.length, 1);
  const planStart = plan.weeks[0]?.start ?? '2026-01-05';
  const dateWF = (iso: string) => diffDays(planStart, iso) / 7;
  const wide = orientation === 'wide';
  const width = wide ? 1600 : 440;
  const height = wide ? 980 : 3400;
  const win = wide ? 9 : 12;
  const gap = wide ? 4 : 5;

  const trail = wide
    ? (u: number): Pt => ({
        x: 70 + u * 1420,
        y: 852 - 668 * Math.pow(u, 1.55) + Math.sin(u * Math.PI * 7) * 9 * (1 - u),
      })
    : (u: number): Pt => ({
        x: width / 2 + Math.sin(u * Math.PI * 9 + 0.6) * 108 * (1 - u * 0.75),
        y: height - 150 - u * (height - 360),
      });

  // --- District anchors: start at their first problem's time, then relax so
  // towers never collide.
  const firstWF = plan.topics.map((t) => Math.min(...plan.problems.filter((p) => p.topic === t).map(problemWF)));
  const minGap = wide ? 0.031 : 0.05;
  const us: number[] = [];
  firstWF.forEach((wf, i) => {
    const raw = 0.04 + (0.9 * wf) / LAST_WF;
    us.push(i === 0 ? raw : Math.max(raw, us[i - 1] + minGap));
  });

  // Piecewise-linear map from time to trail position through those anchors
  const anchors: [number, number][] = [[-1, 0], ...firstWF.map((wf, i): [number, number] => [wf, us[i]]), [LAST_WF, 1]];
  const uOfWF = (wf: number) => {
    if (wf <= anchors[0][0]) return 0;
    for (let i = 1; i < anchors.length; i++) {
      const [w0, u0] = anchors[i - 1];
      const [w1, u1] = anchors[i];
      if (wf <= w1) return u0 + ((wf - w0) / (w1 - w0 || 1)) * (u1 - u0);
    }
    return 1;
  };

  const r = rand(7);
  const districts: DistrictGeo[] = plan.topics.map((topic, i) => {
    const ids = plan.problems.filter((p) => p.topic === topic).map((p) => p.id);
    const cols = 2;
    const rows = Math.ceil(ids.length / cols);
    const w = cols * win + (cols + 1) * gap;
    const roofH = 10;
    const h = rows * win + (rows + 1) * gap + roofH;
    const at = trail(us[i]);
    const side: 1 | -1 = i % 2 === 0 ? 1 : -1;
    const cx = wide ? at.x : at.x + side * 46;
    const x = cx - w / 2;
    const baseY = wide ? at.y - 3 : at.y + 14;
    const y = baseY - h;
    const windows = ids.map((id, k) => {
      const row = Math.floor(k / cols);
      const col = k % cols;
      // fill from the bottom floor up, left to right
      return { id, x: x + gap + col * (win + gap), y: baseY - gap - (row + 1) * win - row * gap };
    });
    return {
      topic,
      index: i,
      u: us[i],
      base: { x: cx, y: baseY },
      x,
      y,
      w,
      h,
      cols,
      roof: Math.floor(r() * 4) as 0 | 1 | 2 | 3,
      windows,
      side,
    };
  });

  const camps = plan.weeks
    .filter((w) => w.revision)
    .map((w) => {
      const u = uOfWF(w.week - 1 + 0.5);
      return { week: w.week, u, at: trail(u), high: false };
    });
  const phase1End = Math.max(...plan.weeks.filter((w) => w.phase === 1).map((w) => w.week));
  const hu = uOfWF(phase1End - 0.15);
  camps.push({ week: phase1End, u: hu, at: trail(hu), high: true });

  const landmarks = courses.map((c) => {
    const mid = (dateWF(c.start) + dateWF(c.end)) / 2;
    const u = Math.min(uOfWF(mid), 0.97);
    const t = trail(u);
    const at = wide ? { x: t.x + 10, y: Math.min(t.y + 100, 928) } : { x: t.x - 92 * Math.sign(Math.sin(u * Math.PI * 9 + 0.6) || 1), y: t.y + 40 };
    return { courseId: c.id, kind: c.landmark, u, at };
  });

  // --- Trail path
  const pts: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const p = trail(i / 240);
    pts.push(`${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  const trailPath = pts.join(' ');
  const base = trail(0);
  const summit = trail(1);

  // --- Mountains
  const ridges: Geometry['ridges'] = [];
  const ground = wide ? wideGround(trail, width, height) : tallGround(trail, width, height);
  if (wide) {
    ridges.push({ d: ridge(rand(11), width, height, 520, 160, 9), tone: 0 });
    ridges.push({ d: ridge(rand(23), width, height, 640, 120, 7), tone: 1 });
    ridges.push({ d: ridge(rand(41), width, height, 760, 70, 11), tone: 2 });
  } else {
    ridges.push({ d: sideRidge(rand(5), width, height, 0.12, -1), tone: 0 });
    ridges.push({ d: sideRidge(rand(9), width, height, 0.2, 1), tone: 1 });
  }

  // Small non-interactive houses between the towers, so the slope reads as a town
  const hr = rand(31);
  const houses: Geometry['houses'] = [];
  const hStep = wide ? 0.0105 : 0.012;
  for (let hu = 0.012; hu < 0.93; hu += hStep * (0.7 + hr() * 0.8)) {
    const nearTower = districts.some((d) => Math.abs(d.u - hu) < (wide ? 0.0125 : 0.02));
    if (nearTower || hr() < 0.25) continue;
    const t = trail(hu);
    const w = 8 + Math.floor(hr() * 3) * 3;
    const h = 7 + Math.floor(hr() * 4) * 3;
    const lit: number[] = [];
    const slots = Math.floor(w / 5) * Math.floor(h / 6);
    for (let k = 0; k < slots; k++) if (hr() < 0.35) lit.push(k);
    houses.push({ x: (wide ? t.x : t.x + (hr() < 0.5 ? -1 : 1) * (40 + hr() * 30)) - w / 2, y: (wide ? t.y - 1 : t.y + 8) - h, w, h, lit });
  }

  const rimPts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const p = trail(i / 120);
    rimPts.push(`${i ? 'L' : 'M'}${p.x.toFixed(1)} ${(p.y + 3).toFixed(1)}`);
  }
  const rim = wide ? rimPts.join(' ') : '';

  const sr = rand(99);
  const stars = Array.from({ length: wide ? 260 : 220 }, () => ({
    x: wide ? -700 + sr() * (width + 1400) : sr() * width,
    y: wide ? -500 + sr() * 980 : sr() * height * 0.9,
    r: sr() < 0.12 ? 1.4 : 0.8,
    o: 0.25 + sr() * 0.6,
  }));

  return { orientation, width, height, trail, trailPath, uOfWF, base, summit, districts, camps, landmarks, ridges, houses, rim, ground, stars, win, gap };
}

function wideGround(trail: (u: number) => Pt, width: number, height: number): string {
  const pts: string[] = [`M-1200 ${height + 400}`, `L-1200 ${trail(0).y + 8}`, `L0 ${trail(0).y + 6}`];
  for (let i = 0; i <= 120; i++) {
    const p = trail(i / 120);
    pts.push(`L${p.x.toFixed(1)} ${(p.y + 2).toFixed(1)}`);
  }
  const s = trail(1);
  pts.push(`L${s.x + 22} ${s.y + 18}`, `L${s.x + 60} ${s.y + 90}`, `L${width} ${s.y + 300}`, `L${width + 1200} ${s.y + 620}`, `L${width + 1200} ${height + 400}`, 'Z');
  return pts.join(' ');
}

function tallGround(trail: (u: number) => Pt, width: number, height: number): string {
  // A broad mountain body behind the switchbacks, narrowing to the summit
  const s = trail(1);
  return [
    `M0 ${height}`,
    `L0 ${height * 0.42}`,
    `C ${width * 0.1} ${height * 0.25}, ${s.x - 90} ${s.y + 160}, ${s.x - 8} ${s.y - 6}`,
    `L${s.x + 8} ${s.y - 6}`,
    `C ${s.x + 90} ${s.y + 160}, ${width * 0.9} ${height * 0.25}, ${width} ${height * 0.4}`,
    `L${width} ${height}`,
    'Z',
  ].join(' ');
}

function ridge(r: () => number, width: number, height: number, baseY: number, amp: number, peaks: number): string {
  const step = width / peaks;
  const pts = [`M-1200 ${height + 400}`, `L-1200 ${baseY}`];
  for (let i = -5; i <= peaks + 5; i++) {
    const x = i * step;
    const peakX = x + step * (0.3 + r() * 0.4);
    const peakY = baseY - amp * (0.35 + r() * 0.65);
    pts.push(`L${peakX.toFixed(0)} ${peakY.toFixed(0)}`);
    pts.push(`L${(x + step).toFixed(0)} ${(baseY - amp * r() * 0.25).toFixed(0)}`);
  }
  pts.push(`L${width + 1200} ${baseY}`, `L${width + 1200} ${height + 400}`, 'Z');
  return pts.join(' ');
}

function sideRidge(r: () => number, width: number, height: number, depth: number, side: 1 | -1): string {
  const edge = side === 1 ? width : 0;
  const pts = [`M${edge} ${height}`];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const y = height - (i / n) * height * 0.92;
    const inset = width * depth * (0.4 + r() * 0.9);
    pts.push(`L${(edge - side * inset).toFixed(0)} ${y.toFixed(0)}`);
  }
  pts.push(`L${edge} 0`, 'Z');
  return pts.join(' ');
}
