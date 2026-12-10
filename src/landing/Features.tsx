import { useMemo, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check } from 'lucide-react';
import extras from '../data/extras.json';
import { EASE, Reveal, Words } from './parts';

/**
 * What you get once you are in: each feature with a small drawing of the real
 * screen, so it reads as the product and not a list of promises.
 */

const IN_VIEW = { once: true, margin: '-60px' } as const;

export function Features() {
  return (
    <section id="features" className="lp-section lp-features">
      <Reveal>
        <p className="eyebrow">Features</p>
        <h2 className="display lp-h2">
          <Words text="Everything you use between today and the offer" inView />
        </h2>
        <p className="lp-lead">Not just a list of problems. A daily plan, a memory for what you got wrong, and the rest of placement prep in one place</p>
      </Reveal>

      <div className="lp-feat-grid">
        <Card wide title="Today, ready when you open it" line="The problems for today, any redos that are due and the course module you should be on. No planning each morning" delay={0}>
          <TodayPreview />
        </Card>
        <Card title="Log how it went" line="Solved alone, with a hint, or failed. Each try schedules a redo 3, 7 and 21 days later, so mistakes come back" delay={0.05}>
          <RedoPreview />
        </Card>
        <Card title="Push a week when life happens" line="Exams, travel, a bad week. Move the plan back by 7 days in one click, and undo it if you change your mind" delay={0}>
          <PushPreview />
        </Card>
        <Card title="Courses that build the city" line="Every Coursera module by its real name. Tick one and its landmark on your mountain gets another floor" delay={0.05}>
          <CoursePreview />
        </Card>
        <Card title="Company question lists" line="What each company asks, ranked by how often, with what came up in the last six months" delay={0.1}>
          <CompanyPreview />
        </Card>
        <Card title="Interview prep beyond DSA" line="Core subjects, SQL, aptitude and system design as checklists, each opening to what to know" delay={0}>
          <PrepPreview />
        </Card>
        <Card title="Applications in one board" line="Track every company from wishlist to offer, next to the stories you will tell in the interview" delay={0.05}>
          <AppsPreview />
        </Card>
        <Card title="A streak that allows rest" line="Three problem days a week keep the streak alive, so one day off never resets it" delay={0.1}>
          <StreakPreview />
        </Card>
        <Card wide title="Yours on every device" line="Saved to your account as you go, so your phone and laptop show the same climb. Search everything with /, jump around with single keys, and export a backup any time" delay={0}>
          <KeysPreview />
        </Card>
      </div>
    </section>
  );
}

function Card({ title, line, children, wide, delay }: { title: string; line: string; children: ReactNode; wide?: boolean; delay: number }) {
  return (
    <Reveal className={wide ? 'lp-feat wide' : 'lp-feat'} delay={delay}>
      <div className="lp-feat-shot" aria-hidden>
        {children}
      </div>
      <h3 className="lp-feat-title">{title}</h3>
      <p className="lp-feat-line">{line}</p>
    </Reveal>
  );
}

/* --------------------------------------------------------------- previews */

function TodayPreview() {
  return (
    <div className="fp-today">
      <div className="fp-today-head">
        <span className="fp-strong">Thursday</span>
        <span className="fp-muted num">Week 3 · Two Pointers</span>
      </div>
      <Row name="Valid Palindrome" tag="Easy" />
      <Row name="3Sum" tag="Medium" />
      <Row name="Two Sum" tag="Redo due" accent />
      <div className="fp-course">
        <span className="fp-win" />
        <span>Meta Back-End Developer · Module 4 of 9</span>
      </div>
    </div>
  );
}

function Row({ name, tag, accent }: { name: string; tag: string; accent?: boolean }) {
  return (
    <div className="fp-row">
      <span className="fp-box" />
      <span className="fp-row-name">{name}</span>
      <span className={accent ? 'fp-tag accent' : 'fp-tag'}>{tag}</span>
    </div>
  );
}

function RedoPreview() {
  const reduce = useReducedMotion();
  return (
    <div className="fp-redo">
      <div className="fp-results">
        <span className="fp-pill on">Solved alone</span>
        <span className="fp-pill">With a hint</span>
        <span className="fp-pill">Failed</span>
      </div>
      <div className="fp-track">
        <motion.span className="fp-track-fill" initial={{ scaleX: reduce ? 1 : 0 }} whileInView={{ scaleX: 1 }} viewport={IN_VIEW} transition={{ duration: 1.2, ease: EASE, delay: 0.2 }} />
        {['3 days', '7 days', '21 days'].map((d, i) => (
          <motion.span
            key={d}
            className="fp-stop"
            style={{ left: `${[18, 46, 92][i]}%` }}
            initial={{ opacity: 0.3 }}
            whileInView={{ opacity: 1 }}
            viewport={IN_VIEW}
            transition={{ delay: 0.4 + i * 0.35, duration: 0.3 }}
          >
            <span className="fp-stop-dot" />
            <span className="fp-stop-label num">{d}</span>
          </motion.span>
        ))}
      </div>
    </div>
  );
}

function PushPreview() {
  const reduce = useReducedMotion();
  return (
    <div className="fp-push">
      <div className="fp-weeks">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span
            key={i}
            className={i < 2 ? 'fp-week done' : 'fp-week'}
            initial={{ x: 0 }}
            whileInView={{ x: i >= 2 && !reduce ? 'calc(100% + 6px)' : 0 }}
            viewport={IN_VIEW}
            transition={{ delay: 0.5 + (4 - i) * 0.06, duration: 0.6, ease: EASE }}
          >
            <span className="num">W{i + 1}</span>
          </motion.span>
        ))}
      </div>
      <div className="fp-push-foot">
        <span className="fp-muted">Pushed by 1 week</span>
        <span className="fp-link">Undo</span>
      </div>
    </div>
  );
}

function CoursePreview() {
  const floors = 8;
  return (
    <div className="fp-course-shot">
      <div className="fp-landmark">
        {Array.from({ length: floors }, (_, i) => (
          <motion.span
            key={i}
            className="fp-floor"
            initial={{ opacity: 0, scaleY: 0 }}
            whileInView={{ opacity: 1, scaleY: 1 }}
            viewport={IN_VIEW}
            transition={{ delay: 0.2 + i * 0.09, duration: 0.3, ease: EASE }}
          >
            <span />
            <span />
            <span />
          </motion.span>
        ))}
      </div>
      <div className="fp-modules">
        {['Version control', 'HTML and CSS in depth', 'Programming in Python', 'Django web framework'].map((m, i) => (
          <div key={m} className="fp-row">
            <span className={i < 3 ? 'fp-box on' : 'fp-box'}>{i < 3 && <Check size={10} strokeWidth={2.5} />}</span>
            <span className="fp-row-name">{m}</span>
          </div>
        ))}
        <span className="fp-muted num">Lab · 8 of 36 modules</span>
      </div>
    </div>
  );
}

function CompanyPreview() {
  const top = useMemo(() => {
    const n = new Map<string, number>();
    for (const list of Object.values((extras as unknown as { companies: Record<string, [string, number, number][]> }).companies)) for (const [c] of list) n.set(c, (n.get(c) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1]).slice(0, 4);
  }, []);
  const max = top[0]?.[1] ?? 1;
  return (
    <div className="fp-companies">
      {top.map(([c, k], i) => (
        <div key={c} className="fp-co">
          <span className="fp-co-name">{c}</span>
          <span className="fp-co-bar">
            <motion.span
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: k / max }}
              viewport={IN_VIEW}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.8, ease: EASE }}
              className={i === 0 ? 'accent' : undefined}
            />
          </span>
          <span className="fp-muted num">{k}</span>
        </div>
      ))}
      <span className="fp-muted">Problems from the 150 each one asks</span>
    </div>
  );
}

function PrepPreview() {
  const rows: [string, number, number][] = [
    ['Core subjects', 12, 59],
    ['SQL 50', 18, 50],
    ['Aptitude', 9, 24],
    ['System design', 3, 16],
  ];
  return (
    <div className="fp-prep">
      {rows.map(([name, d, t], i) => (
        <div key={name} className="fp-prep-row">
          <span className="fp-row-name">{name}</span>
          <span className="fp-prep-bar">
            <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: d / t }} viewport={IN_VIEW} transition={{ delay: 0.2 + i * 0.1, duration: 0.8, ease: EASE }} />
          </span>
          <span className="fp-muted num">
            {d}/{t}
          </span>
        </div>
      ))}
    </div>
  );
}

function AppsPreview() {
  const cols: [string, string[]][] = [
    ['Applied', ['Razorpay', 'Atlassian']],
    ['Online test', ['Amazon']],
    ['Interviewing', ['Flipkart']],
    ['Offer', []],
  ];
  return (
    <div className="fp-apps">
      {cols.map(([stage, cos], i) => (
        <div key={stage} className="fp-app-col">
          <span className="fp-muted">{stage}</span>
          {cos.map((c, k) => (
            <motion.span
              key={c}
              className={stage === 'Interviewing' ? 'fp-app accent' : 'fp-app'}
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={IN_VIEW}
              transition={{ delay: 0.2 + i * 0.12 + k * 0.06, duration: 0.35, ease: EASE }}
            >
              {c}
            </motion.span>
          ))}
          {!cos.length && <span className="fp-app empty">Soon</span>}
        </div>
      ))}
    </div>
  );
}

function StreakPreview() {
  // Twelve weeks of days, at least three worked days in every week
  const cells = useMemo(() => {
    const out: number[] = [];
    for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) out.push((w * 7 + d * 3 + w * d) % 5 < 3 ? ((w + d) % 3) + 1 : 0);
    return out;
  }, []);
  return (
    <div className="fp-streak">
      <div className="fp-heat">
        {cells.map((v, i) => (
          <motion.span
            key={i}
            className={`fp-cell l${v}`}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={IN_VIEW}
            transition={{ delay: 0.15 + Math.floor(i / 7) * 0.05, duration: 0.25 }}
          />
        ))}
      </div>
      <div className="fp-today-head">
        <span className="fp-strong num">12 weeks</span>
        <span className="fp-muted">Weekly streak</span>
      </div>
    </div>
  );
}

function KeysPreview() {
  const keys: [string, string][] = [
    ['T', 'Today'],
    ['P', 'Plan'],
    ['C', 'Courses'],
    ['K', 'Companies'],
    ['I', 'Prep'],
    ['S', 'Stats'],
    ['/', 'Search'],
  ];
  return (
    <div className="fp-keys">
      <div className="fp-keyrow">
        {keys.map(([k, label]) => (
          <span key={k} className="fp-keypair">
            <kbd className="fp-key">{k}</kbd>
            <span className="fp-muted">{label}</span>
          </span>
        ))}
      </div>
      <div className="fp-sync">
        <span className="fp-sync-dot" />
        <span>Saved to your account</span>
        <span className="fp-muted">· phone and laptop in step · JSON backup</span>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- footer */

const REPO = 'https://github.com/Jay-Naik2526/summit-city';
const PROFILE = 'https://github.com/Jay-Naik2526';
const LINKEDIN = 'https://www.linkedin.com/in/jay-naik-68a00231a/';

/** The name as a skyline at night: its windows light one by one as it comes into view */
export function Footer({ onStart }: { onStart: () => void }) {
  const reduce = useReducedMotion();
  const wins = 28;
  return (
    <footer className="lp-footer">
      <div className="lp-footer-top">
        <div className="lp-footer-made">
          <p className="lp-label">Designed and built by</p>
          <a className="lp-footer-name display" href={PROFILE} target="_blank" rel="noreferrer">
            Jay Naik
          </a>
          <p className="lp-footer-note">A student’s answer to a messy placement season: one plan, one place, and a reason to open it every day</p>
        </div>
        <nav className="lp-footer-links" aria-label="Footer">
          <div>
            <p className="lp-label">Product</p>
            <a href="#personal">How it’s personal</a>
            <a href="#features">Features</a>
            <a href="#roles">Roles</a>
            <button type="button" className="link-plain" onClick={onStart}>
              Sign up
            </button>
          </div>
          <div>
            <p className="lp-label">Jay</p>
            <a href={PROFILE} target="_blank" rel="noreferrer">
              GitHub
              <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
            <a href={LINKEDIN} target="_blank" rel="noreferrer">
              LinkedIn
              <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
            <a href={REPO} target="_blank" rel="noreferrer">
              Source code
              <ArrowUpRight size={16} strokeWidth={1.5} />
            </a>
          </div>
        </nav>
      </div>

      <div className="lp-footer-mark" aria-hidden>
        <div className="lp-footer-wins">
          {Array.from({ length: wins }, (_, i) => (
            <motion.span
              key={i}
              initial={{ opacity: reduce ? 1 : 0.12 }}
              whileInView={{ opacity: [0, 3, 7, 11, 19, 23].includes(i) ? 0.12 : 1 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ delay: 0.2 + ((i * 7) % wins) * 0.045, duration: 0.25 }}
            />
          ))}
        </div>
        <span className="lp-footer-word display">Summit City</span>
      </div>

      <div className="lp-footer-base small muted">
        <span>© {new Date().getFullYear()} Jay Naik</span>
        <span>Problems from NeetCode 150 · company lists from public LeetCode data · courses from Coursera</span>
      </div>
    </footer>
  );
}
