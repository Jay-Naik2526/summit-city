import type { Stage } from './data/prep';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
export type Result = 'alone' | 'hint' | 'failed';
export type Lang = 'cpp' | 'python';

export interface Problem {
  /** Number in the original 150, kept in every plan so videos, tags and attempts stay linked */
  id: number;
  name: string;
  link: string;
  difficulty: Difficulty;
  topic: string;
  week: number;
  day: Day;
  phase: 1 | 2;
}

export interface Week {
  week: number;
  /** ISO date (yyyy-mm-dd) of the Monday, as written in the plan */
  start: string;
  end: string;
  label: string;
  topics: string[];
  revision: boolean;
  phase: 1 | 2;
  /** Free-text tasks for revision weeks */
  tasks: string[];
  problemIds: number[];
}

export interface Plan {
  title: string;
  weeks: Week[];
  problems: Problem[];
  /** Topics in the order they first appear in the plan */
  topics: string[];
}

export interface Attempt {
  /** Local calendar date, yyyy-mm-dd */
  date: string;
  /** Epoch ms, for ordering attempts logged on the same day */
  at: number;
  result: Result;
  minutes: number | null;
  lang: Lang;
}

export interface Push {
  /** Plan week from which every later week moves by 7 days */
  fromWeek: number;
  at: string;
}

export interface Module {
  /** `<course slug>:<index>`, stable because modules come from Coursera's syllabus */
  id: string;
  name: string;
  done: boolean;
  doneAt: string | null;
}

export interface CourseState {
  /** Module id -> date it was ticked */
  done: Record<string, string>;
  certificateUrl: string;
}

export interface AppState {
  version: 1;
  attempts: Record<string, Attempt[]>;
  notes: Record<string, string>;
  pushes: Push[];
  courses: Record<string, CourseState>;
  /** LeetCode slug -> date marked done, for problems outside the plan (company lists) */
  extra: Record<string, string>;
  prep: PrepState;
  prefs: { lang: Lang };
}

export interface Application {
  id: string;
  company: string;
  role: string;
  stage: Stage;
  /** Next step, e.g. "Online test" or "Round 2: system design" */
  next: string;
  /** Date of the next step, yyyy-mm-dd or empty */
  date: string;
  link: string;
  notes: string;
  createdAt: string;
}

export interface PrepState {
  /** Checklist item id -> date ticked (core subjects, aptitude, design, ready list) */
  done: Record<string, string>;
  /** Question id -> answer fields (s, t, a, r for STAR answers, text for free ones) */
  stories: Record<string, Record<string, string>>;
  apps: Application[];
}
