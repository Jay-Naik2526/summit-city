import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, Cloud, ExternalLink, FlaskConical, Hammer, Rocket, Telescope, TriangleAlert } from 'lucide-react';
import { useStore } from '../lib/store';
import type { CourseView, SubCourseView } from '../lib/model';
import { formatMonthYear } from '../lib/dates';

const ICONS = { observatory: Telescope, lab: FlaskConical, cloud: Cloud, forge: Hammer, launch: Rocket };

const NUM: Record<number, string> = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six' };

export function CoursesView({ focus }: { focus: string | null }) {
  const { model } = useStore();
  const courses = model.courses.reduce((a, c) => a + c.courses.length, 0);
  const modules = model.courses.reduce((a, c) => a + c.total, 0);
  const done = model.courses.reduce((a, c) => a + c.done, 0);
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="display page-title">Courses</h1>
          <p className="page-sub">
            {model.courses.length === 0
              ? 'Your role needs no course, so all your time goes to DSA and interview prep'
              : `${NUM[model.courses.length] ?? model.courses.length} ${model.courses.length === 1 ? 'program' : 'programs'}, ${courses} courses, ${modules} modules, as listed on Coursera. Each module you tick adds a floor`}
          </p>
        </div>
        <p className="page-figure num">
          {done}
          <span className="muted">/{modules}</span>
        </p>
      </header>
      <ol className="courses">
        {model.courses.map((c, i) => (
          <ProgramBlock key={c.id} c={c} n={i + 1} focus={focus === c.id} />
        ))}
      </ol>
    </div>
  );
}

function ProgramBlock({ c, n, focus }: { c: CourseView; n: number; focus: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const Icon = ICONS[c.landmark];

  useEffect(() => {
    if (focus) ref.current?.scrollIntoView({ block: 'start' });
  }, [focus]);

  const status = c.state === 'upcoming' ? 'Upcoming' : c.state === 'active' ? 'In progress' : 'Window ended';
  // Open the course you are on: the first one not finished
  const firstOpen = c.courses.findIndex((sc) => sc.done < sc.total);

  return (
    <li ref={ref} id={`course-${c.id}`} className={`course${focus ? ' course-focus' : ''}`}>
      <div className="course-side">
        <span className="course-n num">{String(n).padStart(2, '0')}</span>
        <Icon size={18} strokeWidth={1.5} className="muted" aria-hidden />
        <span className="small muted">{c.landmarkName}</span>
      </div>
      <div className="course-main">
        <div className="course-head">
          <div>
            <h2 className="course-name">
              <a className="plain-link" href={c.url} target="_blank" rel="noreferrer">
                {c.name}
                <ExternalLink size={14} strokeWidth={1.5} className="muted" aria-hidden />
              </a>
            </h2>
            <p className="small muted">
              {formatMonthYear(c.start)} – {formatMonthYear(c.end)} · {status} · {c.courses.length}{' '}
              {c.courses.length === 1 ? 'course' : 'courses'} · about {c.hours} h
            </p>
          </div>
          <p className="course-figure num">
            {c.done}
            <span className="muted">/{c.total}</span>
          </p>
        </div>

        <div className="progress" aria-label={`${c.done} of ${c.total} modules done`}>
          <div className="progress-fill" style={{ transform: `scaleX(${c.progress})` }} />
          {c.state !== 'upcoming' && c.expected < 1 && (
            <span className="progress-expected" style={{ left: `${c.expected * 100}%` }} title="Where the schedule is today" />
          )}
        </div>

        {c.behind && (
          <p className="warn-line">
            <TriangleAlert size={16} strokeWidth={1.5} />
            Behind schedule: {Math.round(c.progress * 100)}% of modules done, {Math.round(c.expected * 100)}% of the window gone
          </p>
        )}

        <ol className="subcourses">
          {c.courses.map((sc, i) => (
            <SubCourse key={sc.slug} program={c.id} sc={sc} n={i + 1} defaultOpen={i === Math.max(firstOpen, 0) && c.state !== 'upcoming'} />
          ))}
        </ol>

        <CertificateField c={c} />
      </div>
    </li>
  );
}

function SubCourse({ program, sc, n, defaultOpen }: { program: string; sc: SubCourseView; n: number; defaultOpen: boolean }) {
  const { dispatch, model } = useStore();
  const [open, setOpen] = useState(defaultOpen);
  const complete = sc.done === sc.total;
  const id = `sc-${sc.slug}`;

  return (
    <li className={`subcourse${open ? ' open' : ''}${complete ? ' complete' : ''}`}>
      <div className="subcourse-head">
        <button className="subcourse-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <ChevronRight size={16} strokeWidth={1.5} className="chev" aria-hidden />
          <span className="subcourse-n num">{n}</span>
          <span className="subcourse-name">{sc.name}</span>
        </button>
        <span className="subcourse-meta num">
          {sc.hours != null && <span className="muted">{Math.round(sc.hours)} h</span>}
          <span className={complete ? 'subcourse-count done' : 'subcourse-count'}>
            {sc.done}/{sc.total}
          </span>
        </span>
      </div>
      {open && (
        <div id={id} className="subcourse-body">
          <ul className="modules">
            {sc.modules.map((m) => (
              <li key={m.id} className={m.done ? 'module done' : 'module'}>
                <button
                  className="check"
                  role="checkbox"
                  aria-checked={m.done}
                  aria-label={m.name}
                  onClick={() => dispatch({ type: 'toggleModule', course: program, moduleId: m.id, date: model.today })}
                >
                  {m.done && <Check size={14} strokeWidth={2} />}
                </button>
                <span className="module-name">{m.name}</span>
                {m.doneAt && <span className="small muted num">{m.doneAt.slice(5).replace('-', '/')}</span>}
              </li>
            ))}
          </ul>
          <div className="subcourse-actions">
            <a className="btn btn-ghost" href={sc.url} target="_blank" rel="noreferrer">
              Open on Coursera
              <ExternalLink size={14} strokeWidth={1.5} />
            </a>
            <button
              className="btn btn-ghost"
              onClick={() =>
                dispatch({ type: 'setModules', course: program, moduleIds: sc.modules.map((m) => m.id), done: !complete, date: model.today })
              }
            >
              {complete ? 'Untick all' : 'Mark course done'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function CertificateField({ c }: { c: CourseView }) {
  const { dispatch } = useStore();
  const [url, setUrl] = useState(c.certificateUrl);
  useEffect(() => setUrl(c.certificateUrl), [c.certificateUrl]);
  const valid = /^https?:\/\/\S+$/.test(c.certificateUrl);
  return (
    <div className="cert">
      <label className="field">
        <span className="field-label">Certificate link</span>
        <input
          value={url}
          placeholder="https://coursera.org/verify/…"
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => url !== c.certificateUrl && dispatch({ type: 'certificate', course: c.id, url: url.trim() })}
          onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
        />
      </label>
      {valid && (
        <a className="btn btn-ghost" href={c.certificateUrl} target="_blank" rel="noreferrer">
          Open
          <ExternalLink size={16} strokeWidth={1.5} />
        </a>
      )}
    </div>
  );
}
