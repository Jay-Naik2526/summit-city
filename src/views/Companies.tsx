import { useEffect, useMemo, useState } from 'react';
import { CirclePlay, ExternalLink, Search as SearchIcon } from 'lucide-react';
import { ExtraCheck } from '../components/ExtraCheck';
import { useStore } from '../lib/store';
import { loadCompanies, type CompanyData } from '../data/extras';
import { Diff, Segmented, WindowGlyph } from '../components/bits';
import type { Difficulty } from '../types';

type Tab = 'most' | 'company';

const slugOf = (link: string) => link.replace(/\/+$/, '').split('/').pop() ?? '';
const lcUrl = (slug: string) => `https://leetcode.com/problems/${slug}/`;
const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const asDiff = (d: string) => (d === 'Easy' || d === 'Medium' || d === 'Hard' ? d : 'Medium') as Difficulty;

export function CompaniesView({ onSelectProblem }: { onSelectProblem: (id: number) => void }) {
  const [data, setData] = useState<CompanyData | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<Tab>(() => (localStorage.getItem('summit-city:companies-tab') as Tab) || 'company');

  useEffect(() => {
    loadCompanies().then(setData, () => setError(true));
  }, []);
  useEffect(() => localStorage.setItem('summit-city:companies-tab', tab), [tab]);

  return (
    <div className="page view-companies">
      <header className="page-head">
        <div>
          <h1 className="display page-title">Companies</h1>
          <p className="page-sub">
            Free LeetCode problems companies ask most, from LeetCode company tags (updated October 2025). Premium-only problems are left out
          </p>
        </div>
        <Segmented
          label="List"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'company', label: 'By company' },
            { value: 'most', label: 'Most asked overall' },
          ]}
        />
      </header>

      {error ? (
        <p className="page-note">Couldn’t load the company lists. Check your connection and reload</p>
      ) : !data ? (
        <p className="page-note muted">Loading company lists…</p>
      ) : tab === 'company' ? (
        <ByCompany data={data} onSelectProblem={onSelectProblem} />
      ) : (
        <MostAsked data={data} />
      )}

      <p className="source-line small muted">
        Source:{' '}
        <a className="link" href="https://github.com/liquidslr/leetcode-company-wise-problems" target="_blank" rel="noreferrer">
          liquidslr/leetcode-company-wise-problems
        </a>
        . Videos by NeetCode where one exists
      </p>
    </div>
  );
}

function usePlanIndex() {
  const { model } = useStore();
  return useMemo(() => new Map(model.problems.map((p) => [slugOf(p.link), p])), [model.problems]);
}

function ByCompany({ data, onSelectProblem }: { data: CompanyData; onSelectProblem: (id: number) => void }) {
  const planIndex = usePlanIndex();
  const [query, setQuery] = useState('');
  const [name, setName] = useState(() => localStorage.getItem('summit-city:company') || 'Google');
  const [recentOnly, setRecentOnly] = useState(false);
  useEffect(() => localStorage.setItem('summit-city:company', name), [name]);

  const company = data.companies.find((c) => c.name === name) ?? data.companies[0];
  const q = query.trim().toLowerCase();
  const matches = q ? data.companies.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 24) : data.companies.slice(0, 16);
  const rows = company.problems.filter((p) => !recentOnly || p[4] === 1);
  const { state } = useStore();
  const inPlan = company.problems.filter((p) => planIndex.has(p[0]));
  const isDone = (slug: string) => {
    const p = planIndex.get(slug);
    return p ? p.status !== 'none' : Boolean(state.extra[slug]);
  };
  const doneCount = company.problems.filter((p) => isDone(p[0])).length;

  return (
    <div className="companies">
      <div className="company-picker">
        <label className="company-search">
          <SearchIcon size={16} strokeWidth={1.5} aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${data.companies.length} companies`}
            aria-label="Search companies"
          />
        </label>
        <ul className="chips" aria-label="Companies">
          {matches.map((c) => (
            <li key={c.name}>
              <button className={c.name === company.name ? 'chip on' : 'chip'} aria-pressed={c.name === company.name} onClick={() => setName(c.name)}>
                {c.name}
              </button>
            </li>
          ))}
          {q && matches.length === 0 && <li className="small muted">No company matches “{query}”</li>}
        </ul>
      </div>

      <div className="company-head">
        <div>
          <h2 className="company-name">{company.name}</h2>
          <p className="small muted">
            Top {company.problems.length} of {company.count} free problems tagged · {inPlan.length} in your plan · {doneCount} of {company.problems.length} done
          </p>
        </div>
        <label className="toggle small">
          <input type="checkbox" checked={recentOnly} onChange={(e) => setRecentOnly(e.target.checked)} />
          Asked in the last six months
        </label>
      </div>

      <ol className="ask-list">
        {rows.map(([slug, title, diff, freq, recent], i) => {
          const p = planIndex.get(slug);
          const video = data.videos[slug];
          return (
            <li key={slug} className="ask-row">
              <span className="ask-rank num">{i + 1}</span>
              <span className="ask-title">
                {p ? (
                  <button className="ask-plan" onClick={() => onSelectProblem(p.id)} title={`Open #${p.n} in your plan`}>
                    <WindowGlyph status={p.status} due={p.redoDue} />
                    <span className="row-name">{title}</span>
                    <span className="plan-tag num">#{p.n}</span>
                  </button>
                ) : (
                  <span className="ask-extra">
                    <ExtraCheck slug={slug} title={title} />
                    <a className="ask-link" href={lcUrl(slug)} target="_blank" rel="noreferrer">
                      <span className="row-name">{title}</span>
                    </a>
                  </span>
                )}
              </span>
              <Diff d={asDiff(diff)} />
              <span className="ask-freq" title={`Frequency ${freq}`}>
                <span className="asked-bar" aria-hidden>
                  <span style={{ transform: `scaleX(${freq / 100})` }} />
                </span>
              </span>
              <span className="ask-recent small">{recent ? 'recent' : ''}</span>
              <span className="ask-tools">
                {video && (
                  <a className="icon-btn" href={ytUrl(video)} target="_blank" rel="noreferrer" aria-label={`Watch a solution for ${title}`} title="Watch solution">
                    <CirclePlay size={16} strokeWidth={1.5} />
                  </a>
                )}
                <a className="icon-btn" href={lcUrl(slug)} target="_blank" rel="noreferrer" aria-label={`Open ${title} on LeetCode`} title="Open on LeetCode">
                  <ExternalLink size={16} strokeWidth={1.5} />
                </a>
              </span>
            </li>
          );
        })}
      </ol>
      {rows.length === 0 && <p className="page-note muted">Nothing tagged in the last six months for {company.name}</p>}
    </div>
  );
}

function MostAsked({ data }: { data: CompanyData }) {
  const { state } = useStore();
  const [diff, setDiff] = useState<'all' | Difficulty>('all');
  const doneCount = data.mostAsked.filter((p) => state.extra[p.slug]).length;
  const rows = data.mostAsked.filter((p) => diff === 'all' || p.difficulty === diff);
  return (
    <div className="companies">
      <div className="company-head">
        <div>
          <h2 className="company-name">Beyond your plan</h2>
          <p className="small muted">
            Free problems outside your plan, ranked by how many companies ask them · {doneCount} of {data.mostAsked.length} done
          </p>
        </div>
        <Segmented
          label="Difficulty"
          value={diff}
          onChange={setDiff}
          options={[
            { value: 'all', label: 'All' },
            { value: 'Easy', label: 'Easy' },
            { value: 'Medium', label: 'Medium' },
            { value: 'Hard', label: 'Hard' },
          ]}
        />
      </div>
      <ol className="ask-list">
        {rows.map((p, i) => {
          const video = data.videos[p.slug];
          return (
            <li key={p.slug} className="ask-row ask-row-most">
              <span className="ask-rank num">{i + 1}</span>
              <span className="ask-title">
                <span className="ask-extra">
                  <ExtraCheck slug={p.slug} title={p.title} />
                  <a className="ask-link" href={lcUrl(p.slug)} target="_blank" rel="noreferrer">
                    <span className="row-name">{p.title}</span>
                  </a>
                </span>
              </span>
              <Diff d={asDiff(p.difficulty)} />
              <span className="ask-count small num">{p.companies} companies</span>
              <span className="ask-recent small">{p.recent ? `${p.recent} recent` : ''}</span>
              <span className="ask-tools">
                {video && (
                  <a className="icon-btn" href={ytUrl(video)} target="_blank" rel="noreferrer" aria-label={`Watch a solution for ${p.title}`} title="Watch solution">
                    <CirclePlay size={16} strokeWidth={1.5} />
                  </a>
                )}
                <a className="icon-btn" href={lcUrl(p.slug)} target="_blank" rel="noreferrer" aria-label={`Open ${p.title} on LeetCode`} title="Open on LeetCode">
                  <ExternalLink size={16} strokeWidth={1.5} />
                </a>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
