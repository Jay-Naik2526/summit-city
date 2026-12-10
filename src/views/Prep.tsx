import { ROLE_TOPICS } from '../data/roleTopics';
import { optionalFor, roleById, type RoleId } from '../data/roles';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Building2, Check, ChevronRight, ExternalLink, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../lib/store';
import {
  ALL_PREP_IDS,
  APTITUDE,
  BEHAVIORAL_LINKS,
  CORE,
  DESIGN,
  QUESTIONS,
  READY,
  SQL,
  SQL_PLAN,
  STAGES,
  STAR_FIELDS,
  type PrepGroup,
  type PrepItem,
  type Question,
  type Stage,
} from '../data/prep';
import { loadCompanies } from '../data/extras';
import { TEMPLATES } from '../data/stories';
import { ExtraCheck } from '../components/ExtraCheck';
import { Diff, toast, useMedia } from '../components/bits';
import { TopicPanel } from '../components/TopicPanel';
import { formatLong, relativeDay } from '../lib/dates';
import type { Application } from '../types';

type Section = 'role' | 'core' | 'sql' | 'aptitude' | 'design' | 'stories' | 'apps';
const SECTION_KEY = 'summit-city:prep-section';

const SQL_SLUGS = SQL.flatMap((t) => t.problems.map((p) => p.slug));

/** SQL topics as groups, so a problem opens in the same detail panel. Item ids are LeetCode slugs */
const SQL_GROUPS: PrepGroup[] = SQL.map((t) => ({
  id: `sql-${t.topic}`,
  title: `SQL: ${t.topic}`,
  blurb: '',
  links: [],
  items: t.problems.map((p) => ({ id: p.slug, title: p.title, url: `https://leetcode.com/problems/${p.slug}/`, difficulty: p.difficulty })),
}));

/** The role's own topics, then the projects that suit it, as checklists */
function roleGroupsFor(roles: RoleId[]): PrepGroup[] {
  return roles.flatMap((id) => {
    const role = roleById(id);
    if (!role) return [];
    const projects: PrepGroup = {
      id: `projects-${id}`,
      title: `Projects for a ${role.name.toLowerCase()}`,
      blurb: 'Build one or two of these and put them on your resume and GitHub',
      links: [],
      items: role.projects.map((t, i) => ({ id: `projects-${id}:${i}`, title: t })),
    };
    return [ROLE_TOPICS[id], projects];
  });
}

const TOPIC_GROUPS = [...CORE, ...APTITUDE, ...DESIGN, ...SQL_GROUPS];
const groupOf = (id: string) => TOPIC_GROUPS.find((g) => g.items.some((i) => i.id === id));

export function PrepView({ onOpenCompany }: { onOpenCompany: (name: string) => void }) {
  const { state, prep, priority, original, roles } = useStore();
  const roleGroups = useMemo(() => (original ? [] : roleGroupsFor(roles)), [original, roles]);
  const roleIds = roleGroups.flatMap((g) => g.items.map((i) => i.id));
  const [section, setSection] = useState<Section>(() => {
    const saved = localStorage.getItem(SECTION_KEY) as Section | null;
    if (saved && (saved !== 'role' || !original)) return saved;
    return original ? 'core' : prep[0];
  });
  useEffect(() => localStorage.setItem(SECTION_KEY, section), [section]);
  const [topic, setTopic] = useState<string | null>(null);
  const phone = useMedia('(max-width: 720px)');
  const closeTopic = useCallback(() => setTopic(null), []);
  const topicGroup = topic ? groupOf(topic) : undefined;

  const done = state.prep.done;
  const count = (ids: string[]) => ids.filter((id) => done[id]).length;
  const written = QUESTIONS.filter((q) => storyWritten(q, state.prep.stories[q.id])).length;
  const open = state.prep.apps.filter((a) => a.stage !== 'Offer' && a.stage !== 'Rejected').length;

  const sections: { id: Section; label: string; meta: string }[] = [
    ...(original ? [] : [{ id: 'role' as Section, label: 'For your role', meta: `${count(roleIds)}/${roleIds.length}` }]),
    { id: 'core', label: 'Core subjects', meta: `${count(ALL_PREP_IDS.core)}/${ALL_PREP_IDS.core.length}` },
    { id: 'sql', label: 'SQL', meta: `${SQL_SLUGS.filter((s) => state.extra[s]).length}/${SQL_SLUGS.length}` },
    { id: 'aptitude', label: 'Aptitude', meta: `${count(ALL_PREP_IDS.aptitude)}/${ALL_PREP_IDS.aptitude.length}` },
    { id: 'design', label: 'System design', meta: `${count(ALL_PREP_IDS.design)}/${ALL_PREP_IDS.design.length}` },
    { id: 'stories', label: 'Story bank', meta: `${written}/${QUESTIONS.length}` },
    { id: 'apps', label: 'Applications', meta: `${open} open` },
  ];
  // Other accounts see their role's priorities first
  if (!original) sections.sort((a, b) => prep.indexOf(a.id) - prep.indexOf(b.id));
  const main = sections.filter((s) => priority[s.id] !== 'optional');
  const extra = sections.filter((s) => priority[s.id] === 'optional');
  const [showExtra, setShowExtra] = useState(false);
  const extraOpen = showExtra || extra.some((s) => s.id === section);
  const rareFor = priority[section] === 'optional' ? optionalFor(roles, section).map((r) => r.name.toLowerCase()) : [];

  return (
    <div className="page view-prep">
      <header className="page-head">
        <div>
          <h1 className="display page-title">Interview prep</h1>
          <p className="page-sub">Everything the rounds test besides DSA: core subjects, SQL, aptitude, design, your stories and where you’ve applied</p>
        </div>
      </header>

      <nav className="prep-nav" aria-label="Prep sections">
        {(extraOpen ? [...main, ...extra] : main).map((s) => {
          const p = priority[s.id];
          return (
            <button
              key={s.id}
              className={['prep-tab', section === s.id && 'on', p === 'optional' && 'optional'].filter(Boolean).join(' ')}
              aria-current={section === s.id ? 'page' : undefined}
              onClick={() => setSection(s.id)}
            >
              <span>{s.label}</span>
              <span className="prep-tab-meta num">
                {p === 'key' && s.id !== 'role' && <span className="prep-key">Key · </span>}
                {p === 'optional' && <span>Optional · </span>}
                {s.meta}
              </span>
            </button>
          );
        })}
        {extra.length > 0 && !extraOpen && (
          <button className="prep-tab prep-more" onClick={() => setShowExtra(true)}>
            <span>+{extra.length} optional</span>
            <span className="prep-tab-meta">rarely asked for you</span>
          </button>
        )}
      </nav>

      {rareFor.length > 0 && (
        <p className="prep-rare">
          Rarely asked in {joinNames(rareFor)} interviews. Do your key sections first and come back here if you have time.
        </p>
      )}

      {section === 'role' && <Checklists groups={roleGroups} />}
      {section === 'core' && <Checklists groups={CORE} onOpen={setTopic} />}
      {section === 'sql' && <SqlSection onOpen={setTopic} />}
      {section === 'aptitude' && <Checklists groups={APTITUDE} onOpen={setTopic} />}
      {section === 'design' && <Checklists groups={DESIGN} onOpen={setTopic} />}
      {section === 'stories' && <Stories />}
      {section === 'apps' && <Applications onOpenCompany={onOpenCompany} />}

      <AnimatePresence>
        {topic && topicGroup && (
          <>
            {phone && (
              <motion.div key="scrim" className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeTopic} />
            )}
            <TopicPanel
              key="topic"
              group={topicGroup}
              id={topic}
              shared={SQL_GROUPS.includes(topicGroup)}
              sheet={phone}
              onClose={closeTopic}
              onPick={setTopic}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const joinNames = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]);

/* --------------------------------------------------------------- checklists */

function Checklists({ groups, onOpen }: { groups: PrepGroup[]; onOpen?: (id: string) => void }) {
  return (
    <div className="prep-groups">
      {groups.map((g) => (
        <GroupBlock key={g.id} g={g} onOpen={onOpen} />
      ))}
    </div>
  );
}

function GroupBlock({ g, onOpen }: { g: PrepGroup; onOpen?: (id: string) => void }) {
  const { state } = useStore();
  const done = g.items.filter((i) => state.prep.done[i.id]).length;
  return (
    <section className="prep-group">
      <div className="prep-group-head">
        <div>
          <h2 className="prep-group-title">{g.title}</h2>
          <p className="small muted">{g.blurb}</p>
        </div>
        <p className="prep-group-count num">
          {done}
          <span className="muted">/{g.items.length}</span>
        </p>
      </div>
      <div className="progress prep-progress" aria-hidden>
        <div className="progress-fill" style={{ transform: `scaleX(${done / g.items.length})` }} />
      </div>
      <Links links={g.links} />
      <ul className="modules">
        {g.items.map((item) => (
          <PrepRow key={item.id} item={item} onOpen={onOpen} />
        ))}
      </ul>
    </section>
  );
}

function Links({ links }: { links: { label: string; url: string }[] }) {
  return (
    <p className="prep-links">
      {links.map((l) => (
        <a key={l.url} className="prep-link" href={l.url} target="_blank" rel="noreferrer">
          {l.label}
          <ExternalLink size={12} strokeWidth={1.5} aria-hidden />
        </a>
      ))}
    </p>
  );
}

function PrepRow({ item, onOpen }: { item: PrepItem; onOpen?: (id: string) => void }) {
  const { state, dispatch, model } = useStore();
  const done = Boolean(state.prep.done[item.id]);
  return (
    <li className={done ? 'module prep-row done' : 'module prep-row'}>
      <button
        className="check"
        role="checkbox"
        aria-checked={done}
        aria-label={item.title}
        onClick={() => dispatch({ type: 'togglePrep', id: item.id, date: model.today })}
      >
        {done && <Check size={14} strokeWidth={2} />}
      </button>
      {onOpen ? (
        <button className="prep-row-text prep-open" onClick={() => onOpen(item.id)}>
          <span className="module-name">{item.title}</span>
          {item.detail && <span className="small muted prep-detail">{item.detail}</span>}
        </button>
      ) : (
        <span className="prep-row-text">
          <span className="module-name">{item.title}</span>
          {item.detail && <span className="small muted prep-detail">{item.detail}</span>}
        </span>
      )}
      {onOpen ? (
        <button className="icon-btn" onClick={() => onOpen(item.id)} aria-label={`Details: ${item.title}`} title="Details">
          <ChevronRight size={16} strokeWidth={1.5} />
        </button>
      ) : item.url ? (
        <a className="icon-btn" href={item.url} target="_blank" rel="noreferrer" aria-label={`Study ${item.title}`} title="Open">
          <ExternalLink size={16} strokeWidth={1.5} />
        </a>
      ) : (
        <span />
      )}
    </li>
  );
}

/* --------------------------------------------------------------------- SQL */

function SqlSection({ onOpen }: { onOpen: (slug: string) => void }) {
  const { state } = useStore();
  return (
    <div className="prep-groups">
      <section className="prep-group">
        <div className="prep-group-head">
          <div>
            <h2 className="prep-group-title">LeetCode SQL 50</h2>
            <p className="small muted">
              The free study plan. Covers what SQL rounds ask. Problems you tick here also show as done in the company lists
            </p>
          </div>
          <p className="prep-group-count num">
            {SQL_SLUGS.filter((s) => state.extra[s]).length}
            <span className="muted">/{SQL_SLUGS.length}</span>
          </p>
        </div>
        <Links
          links={[
            { label: 'Study plan on LeetCode', url: SQL_PLAN.url },
            { label: 'SQLBolt, interactive basics', url: SQL_PLAN.practice },
          ]}
        />
      </section>
      {SQL.map((t) => (
        <section key={t.topic} className="prep-group">
          <h3 className="prep-sub">
            {t.topic}
            <span className="small muted num">
              {t.problems.filter((p) => state.extra[p.slug]).length}/{t.problems.length}
            </span>
          </h3>
          <ol className="ask-list">
            {t.problems.map((p) => (
              <li key={p.slug} className="ask-row sql-row">
                <span className="ask-title">
                  <span className="ask-extra">
                    <ExtraCheck slug={p.slug} title={p.title} />
                    <button className="ask-link prep-open" onClick={() => onOpen(p.slug)}>
                      <span className="row-name">{p.title}</span>
                    </button>
                  </span>
                </span>
                <Diff d={p.difficulty} />
                <button className="icon-btn" onClick={() => onOpen(p.slug)} aria-label={`Details: ${p.title}`} title="Details">
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- story bank */

/** Template text left in [brackets] means the answer is still a draft */
const filled = (v: string | undefined) => Boolean(v?.trim()) && !/\[[^\]\n]+\]/.test(v!);

function storyWritten(q: Question, s: Record<string, string> | undefined) {
  if (!s) return false;
  return q.kind === 'free' ? filled(s.text) : STAR_FIELDS.every((f) => filled(s[f.key]));
}

function Stories() {
  const { state } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <div className="prep-groups">
      <section className="prep-group">
        <div className="prep-group-head">
          <div>
            <h2 className="prep-group-title">Story bank</h2>
            <p className="small muted">
              Write each answer once and practice it out loud. Use STAR for stories: Situation, Task, Action, Result. Most of the answer belongs in Action
            </p>
          </div>
        </div>
        <Links links={BEHAVIORAL_LINKS} />
      </section>
      <ol className="subcourses">
        {QUESTIONS.map((q) => {
          const s = state.prep.stories[q.id];
          const isOpen = openId === q.id;
          const ok = storyWritten(q, s);
          return (
            <li key={q.id} className={`subcourse${isOpen ? ' open' : ''}`}>
              <div className="subcourse-head">
                <button className="subcourse-toggle" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : q.id)}>
                  <ChevronRight size={16} strokeWidth={1.5} className="chev" aria-hidden />
                  <span className="subcourse-name">{q.title}</span>
                </button>
                <span className={ok ? 'story-state done' : 'story-state'}>{ok ? 'Written' : s && Object.values(s).some((v) => v.trim()) ? 'Draft' : 'Empty'}</span>
              </div>
              {isOpen && <StoryEditor q={q} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StoryEditor({ q }: { q: Question }) {
  const { state, dispatch } = useStore();
  const [showExample, setShowExample] = useState(false);
  const saved = state.prep.stories[q.id] ?? {};
  const template = TEMPLATES[q.id];
  const fields = q.kind === 'free' ? [{ key: 'text', label: 'Your answer' }] : STAR_FIELDS;
  const empty = fields.filter((f) => !saved[f.key]?.trim());

  function applyTemplate() {
    for (const f of empty) dispatch({ type: 'story', id: q.id, field: f.key, value: template.fields[f.key] ?? '' });
    toast(empty.length === fields.length ? 'Template added. Replace the parts in [brackets]' : 'Template added to the empty boxes');
  }

  return (
    <div className="subcourse-body story-body">
      <p className="small muted">{q.hint}</p>
      {template && (
        <>
          <ul className="story-tips">
            {template.tips.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <div className="story-actions">
            {empty.length > 0 && (
              <button className="btn btn-ghost btn-sm" onClick={applyTemplate}>
                <FileText size={14} strokeWidth={1.5} />
                {empty.length === fields.length ? 'Start from template' : 'Fill empty boxes from template'}
              </button>
            )}
            <button className="btn btn-ghost btn-sm" aria-expanded={showExample} onClick={() => setShowExample((v) => !v)}>
              {showExample ? 'Hide example' : 'See an example answer'}
            </button>
          </div>
          {showExample && (
            <blockquote className="story-example">
              <p>{template.example}</p>
              <footer className="small muted">Made-up example to show the shape. Use your own story</footer>
            </blockquote>
          )}
        </>
      )}
      {fields.map((f) => (
        <StoryField
          key={f.key}
          label={f.label}
          value={saved[f.key] ?? ''}
          placeholder={template?.fields[f.key]}
          rows={q.kind === 'free' ? 7 : 3}
          onSave={(value) => value !== (saved[f.key] ?? '') && dispatch({ type: 'story', id: q.id, field: f.key, value })}
        />
      ))}
    </div>
  );
}

function StoryField({ label, value, placeholder, rows, onSave }: { label: string; value: string; placeholder?: string; rows: number; onSave: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      <textarea className="textarea" rows={rows} value={text} placeholder={placeholder} maxLength={6000} onChange={(e) => setText(e.target.value)} onBlur={() => onSave(text)} />
    </label>
  );
}

/* ----------------------------------------------------------- applications */

const blankApp = (today: string): Application => ({
  id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
  company: '',
  role: '',
  stage: 'Applied',
  next: '',
  date: '',
  link: '',
  notes: '',
  createdAt: today,
});

const STAGE_ORDER: Record<Stage, number> = { Interviewing: 0, 'Online test': 1, Applied: 2, Wishlist: 3, Offer: 4, Rejected: 5 };

function Applications({ onOpenCompany }: { onOpenCompany: (name: string) => void }) {
  const { state, model } = useStore();
  const [editing, setEditing] = useState<Application | null>(null);
  const [filter, setFilter] = useState<Stage | 'all'>('all');
  const [companyNames, setCompanyNames] = useState<string[]>([]);
  useEffect(() => {
    loadCompanies().then((d) => setCompanyNames(d.companies.map((c) => c.name)), () => {});
  }, []);
  const known = useMemo(() => new Map(companyNames.map((n) => [n.toLowerCase(), n])), [companyNames]);

  const apps = [...state.prep.apps]
    .filter((a) => filter === 'all' || a.stage === filter)
    .sort((a, b) => {
      const sa = STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage];
      if (STAGE_ORDER[a.stage] >= 4 || STAGE_ORDER[b.stage] >= 4) return sa;
      if (a.date && b.date) return a.date.localeCompare(b.date);
      if (a.date || b.date) return a.date ? -1 : 1;
      return sa;
    });

  return (
    <div className="prep-groups">
      <section className="prep-group">
        <div className="prep-group-head">
          <div>
            <h2 className="prep-group-title">Applications</h2>
            <p className="small muted">Your next steps also show on Today. A company in the company lists links to its most asked problems</p>
          </div>
          {!editing && (
            <button className="btn btn-primary" onClick={() => setEditing(blankApp(model.today))}>
              <Plus size={16} strokeWidth={1.5} />
              Add application
            </button>
          )}
        </div>

        {state.prep.apps.length > 0 && (
          <ul className="chips stage-chips" aria-label="Filter by stage">
            {(['all', ...STAGES] as const).map((s) => {
              const n = s === 'all' ? state.prep.apps.length : state.prep.apps.filter((a) => a.stage === s).length;
              if (s !== 'all' && n === 0) return null;
              return (
                <li key={s}>
                  <button className={filter === s ? 'chip on' : 'chip'} aria-pressed={filter === s} onClick={() => setFilter(s)}>
                    {s === 'all' ? 'All' : s} <span className="muted num">{n}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {editing && !state.prep.apps.some((a) => a.id === editing.id) && (
          <AppForm app={editing} companyNames={companyNames} onDone={() => setEditing(null)} />
        )}

        {state.prep.apps.length === 0 && !editing ? (
          <p className="page-note muted">No applications yet. Add the first one when you apply, or add companies you plan to apply to as Wishlist</p>
        ) : (
          <ul className="apps">
            {apps.map((a) =>
              editing?.id === a.id ? (
                <li key={a.id}>
                  <AppForm app={editing} companyNames={companyNames} onDone={() => setEditing(null)} />
                </li>
              ) : (
                <AppRow key={a.id} a={a} known={known.get(a.company.trim().toLowerCase())} onEdit={() => setEditing(a)} onOpenCompany={onOpenCompany} />
              ),
            )}
          </ul>
        )}
      </section>
      <section className="prep-group">
        <div className="prep-group-head">
          <div>
            <h2 className="prep-group-title">Before you apply</h2>
            <p className="small muted">Get these ready once. They carry every application</p>
          </div>
          <p className="prep-group-count num">
            {READY.filter((r) => state.prep.done[r.id]).length}
            <span className="muted">/{READY.length}</span>
          </p>
        </div>
        <ul className="modules">
          {READY.map((item) => (
            <PrepRow key={item.id} item={item} />
          ))}
        </ul>
      </section>

    </div>
  );
}

function AppRow({ a, known, onEdit, onOpenCompany }: { a: Application; known?: string; onEdit: () => void; onOpenCompany: (name: string) => void }) {
  const { model } = useStore();
  const closed = a.stage === 'Offer' || a.stage === 'Rejected';
  const overdue = !closed && a.date && a.date < model.today;
  return (
    <li className={`app-row${closed ? ' closed' : ''}`}>
      <div className="app-main">
        <p className="app-title">
          <span className="app-company">{a.company || 'Untitled'}</span>
          {a.role && <span className="muted"> · {a.role}</span>}
        </p>
        <p className="small app-next">
          <span className={`stage stage-${a.stage.toLowerCase().replace(/\s/g, '-')}`}>{a.stage}</span>
          {a.next && <span>{a.next}</span>}
          {a.date && (
            <span className={overdue ? 'warn-inline num' : 'muted num'}>
              {relativeDay(a.date, model.today)}
              {Math.abs((new Date(a.date).getTime() - new Date(model.today).getTime()) / 864e5) <= 7 ? ` · ${formatLong(a.date)}` : ''}
            </span>
          )}
        </p>
        {a.notes && <p className="small muted app-notes">{a.notes}</p>}
      </div>
      <div className="app-tools">
        {known && (
          <button className="btn btn-ghost btn-sm" onClick={() => onOpenCompany(known)} title={`Most asked problems at ${known}`}>
            <Building2 size={14} strokeWidth={1.5} />
            Questions
          </button>
        )}
        {/^https?:\/\//.test(a.link) && (
          <a className="icon-btn" href={a.link} target="_blank" rel="noreferrer" aria-label={`Open the ${a.company} posting`} title="Open posting">
            <ExternalLink size={16} strokeWidth={1.5} />
          </a>
        )}
        <button className="icon-btn" aria-label={`Edit ${a.company}`} onClick={onEdit}>
          <Pencil size={16} strokeWidth={1.5} />
        </button>
      </div>
    </li>
  );
}

function AppForm({ app, companyNames, onDone }: { app: Application; companyNames: string[]; onDone: () => void }) {
  const { state, dispatch } = useStore();
  const [a, setA] = useState(app);
  const exists = state.prep.apps.some((x) => x.id === app.id);
  const set = <K extends keyof Application>(k: K, v: Application[K]) => setA((p) => ({ ...p, [k]: v }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!a.company.trim()) return;
    dispatch({ type: 'saveApp', app: { ...a, company: a.company.trim(), role: a.role.trim(), link: a.link.trim() } });
    toast(exists ? `${a.company.trim()} updated` : `${a.company.trim()} added`);
    onDone();
  }

  return (
    <form className="app-form" onSubmit={save}>
      <div className="app-form-grid">
        <label className="field">
          <span className="field-label">Company</span>
          <input value={a.company} onChange={(e) => set('company', e.target.value)} list="company-names" autoFocus required maxLength={120} />
          <datalist id="company-names">
            {companyNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
        </label>
        <label className="field">
          <span className="field-label">Role</span>
          <input value={a.role} onChange={(e) => set('role', e.target.value)} placeholder="SDE intern" maxLength={120} />
        </label>
        <label className="field">
          <span className="field-label">Stage</span>
          <span className="select">
            <select value={a.stage} onChange={(e) => set('stage', e.target.value as Stage)}>
              {STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </span>
        </label>
        <label className="field">
          <span className="field-label">Next step</span>
          <input value={a.next} onChange={(e) => set('next', e.target.value)} placeholder="Online test" maxLength={200} />
        </label>
        <label className="field">
          <span className="field-label">Date of next step</span>
          <input type="date" value={a.date} onChange={(e) => set('date', e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Posting link</span>
          <input value={a.link} onChange={(e) => set('link', e.target.value)} placeholder="https://" maxLength={500} />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Notes</span>
        <textarea className="textarea" rows={3} value={a.notes} onChange={(e) => set('notes', e.target.value)} maxLength={6000} placeholder="Recruiter, what the rounds covered, what to revise" />
      </label>
      <div className="app-form-actions">
        <button className="btn btn-primary" type="submit" disabled={!a.company.trim()}>
          {exists ? 'Save' : 'Add'}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onDone}>
          Cancel
        </button>
        {exists && (
          <button
            className="btn btn-ghost app-delete"
            type="button"
            onClick={() => {
              dispatch({ type: 'removeApp', id: app.id });
              toast(`${app.company} removed`);
              onDone();
            }}
          >
            <Trash2 size={16} strokeWidth={1.5} />
            Remove
          </button>
        )}
      </div>
    </form>
  );
}
