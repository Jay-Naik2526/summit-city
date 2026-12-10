import type { Day, Difficulty, Plan, Problem, Week } from '../types';

/**
 * Some weeks cover two or three topics ("Arrays & Hashing + Two Pointers"),
 * and the plan does not say which problem belongs to which. These are the
 * problem numbers where a week moves on to its next listed topic. The parser
 * checks that every multi-topic week has exactly the right number of switches,
 * so a mistake here fails loudly instead of mislabelling a problem.
 */
export const TOPIC_SWITCHES = new Set([
  9, 17, 21, 26, 33, 45, 53, 54, 68, 72, 76, 77, 79, 82, 88, 91, 94, 101, 106, 113, 118,
  127, 133, 136,
]);

const MONTHS: Record<string, string> = {
  Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
  Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12',
};

function toISO(text: string): string {
  const m = /^(\d{2}) (\w{3}) (\d{4})$/.exec(text.trim());
  if (!m || !MONTHS[m[2]]) throw new Error(`Bad date: ${text}`);
  return `${m[3]}-${MONTHS[m[2]]}-${m[1]}`;
}

const WEEK_RE = /^### Week (\d+) \((\d{2} \w{3} \d{4}) to (\d{2} \w{3} \d{4})\) · (.+)$/;
const PROBLEM_RE =
  /^- \[[ x]\] (Mon|Wed|Fri) · (\d+)\. \[(.+)\]\((https?:\/\/[^)\s]+)\) · (Easy|Medium|Hard)\s*$/;
const TASK_RE = /^- \[[ x]\] (.+)$/;
const PHASE_RE = /^## Phase (\d)/;

export function parsePlan(markdown: string): Plan {
  const lines = markdown.split(/\r?\n/);
  const weeks: Week[] = [];
  const problems: Problem[] = [];
  let phase: 1 | 2 | 3 = 1;
  let title = '';
  let current: Week | null = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (!title && line.startsWith('# ')) title = line.slice(2);

    const ph = PHASE_RE.exec(line);
    if (ph) {
      phase = Number(ph[1]) as 1 | 2 | 3;
      current = null;
      continue;
    }

    const wk = WEEK_RE.exec(line);
    if (wk) {
      if (phase === 3) throw new Error('Week found inside Phase 3');
      const label = wk[4].trim();
      const revision = /^Revision/i.test(label);
      current = {
        week: Number(wk[1]),
        start: toISO(wk[2]),
        end: toISO(wk[3]),
        label,
        topics: revision ? [] : label.split(' + ').map((t) => t.trim()),
        revision,
        phase,
        tasks: [],
        problemIds: [],
      };
      weeks.push(current);
      continue;
    }

    if (!current) continue;

    const pr = PROBLEM_RE.exec(line);
    if (pr) {
      if (current.revision) throw new Error(`Problem inside revision week ${current.week}`);
      problems.push({
        id: Number(pr[2]),
        name: pr[3],
        link: pr[4],
        difficulty: pr[5] as Difficulty,
        topic: '',
        week: current.week,
        day: pr[1] as Day,
        phase: current.phase,
      });
      current.problemIds.push(Number(pr[2]));
      continue;
    }

    const task = TASK_RE.exec(line);
    if (task && current.revision) current.tasks.push(task[1]);
  }

  // Assign each problem a topic from its week's label
  const byId = new Map(problems.map((p) => [p.id, p]));
  for (const w of weeks) {
    if (w.revision) continue;
    let t = 0;
    const counts = new Array(w.topics.length).fill(0);
    w.problemIds.forEach((id, i) => {
      if (i > 0 && TOPIC_SWITCHES.has(id)) t++;
      if (t >= w.topics.length) throw new Error(`Week ${w.week}: too many topic switches`);
      byId.get(id)!.topic = w.topics[t];
      counts[t]++;
    });
    if (counts.some((c) => c === 0)) {
      throw new Error(`Week ${w.week}: a listed topic got no problem (${w.label})`);
    }
  }
  for (const id of TOPIC_SWITCHES) {
    const p = byId.get(id);
    if (!p) throw new Error(`Topic switch ${id} is not a problem`);
    const w = weeks.find((x) => x.week === p.week)!;
    if (w.problemIds[0] === id) throw new Error(`Topic switch ${id} starts a week`);
  }

  const topics: string[] = [];
  for (const p of problems) if (!topics.includes(p.topic)) topics.push(p.topic);

  return { title, weeks, problems, topics };
}
