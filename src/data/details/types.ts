export interface Detail {
  /** What it is, in two or three sentences */
  summary: string;
  /** Facts, formulas or steps to know cold */
  points: string[];
  /** What interviewers ask about it */
  questions?: string[];
  /** Specific pages for this topic. Every one was checked to load */
  links: [label: string, url: string][];
}

export const G = 'https://www.geeksforgeeks.org/';

export const d = (summary: string, points: string[], questions: string[] | undefined, links: [string, string][]): Detail => ({
  summary,
  points,
  questions,
  links,
});
