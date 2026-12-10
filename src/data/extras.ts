import raw from './extras.json';

interface Extras {
  videos: Record<string, string>;
  companyCount: Record<string, number>;
  /** [company, frequency 0-100, asked in the last six months 0/1], most frequent first */
  companies: Record<string, [string, number, number][]>;
}

const extras = raw as unknown as Extras;

export const videoId = (id: number): string | null => extras.videos[String(id)] ?? null;
export const videoUrl = (id: number): string | null => {
  const v = videoId(id);
  return v ? `https://www.youtube.com/watch?v=${v}` : null;
};
export const companyCount = (id: number): number => extras.companyCount[String(id)] ?? 0;
export const companiesFor = (id: number) =>
  (extras.companies[String(id)] ?? []).map(([name, freq, recent]) => ({ name, freq, recent: recent === 1 }));

/** Lazily loaded company lists (public/data/companies.json) */
export type CompanyProblem = [slug: string, title: string, difficulty: string, freq: number, recent: number];
export interface CompanyData {
  source: string;
  mostAsked: { slug: string; title: string; difficulty: string; companies: number; recent: number }[];
  videos: Record<string, string>;
  companies: { name: string; count: number; problems: CompanyProblem[] }[];
}

let pending: Promise<CompanyData> | null = null;
export function loadCompanies(): Promise<CompanyData> {
  pending ??= fetch('/data/companies.json').then((r) => {
    if (!r.ok) throw new Error('Could not load company lists');
    return r.json();
  });
  pending.catch(() => (pending = null));
  return pending;
}
