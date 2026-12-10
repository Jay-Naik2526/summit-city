import programs from './programs.json';

export interface ProgramCourse {
  slug: string;
  name: string;
  url: string;
  hours: number | null;
  modules: string[];
}

const PROGRAMS = programs as Record<string, { url: string; courses: ProgramCourse[] }>;

export type LandmarkKind = 'observatory' | 'lab' | 'cloud' | 'forge' | 'launch';

export interface Course {
  id: string;
  name: string;
  short: string;
  /** First and last day of the planned window */
  start: string;
  end: string;
  landmark: LandmarkKind;
  landmarkName: string;
  /** Program page on Coursera */
  url: string;
  /** Courses and their modules, as listed on Coursera */
  courses: ProgramCourse[];
}

/** In plan order. Courses and modules come from programs.json (read from coursera.org) */
const BASE: Omit<Course, 'url' | 'courses'>[] = [
  {
    id: 'ibm-rag-agentic',
    name: 'IBM RAG and Agentic AI Professional Certificate',
    short: 'IBM RAG & Agentic AI',
    start: '2026-12-01',
    end: '2027-03-31',
    landmark: 'observatory',
    landmarkName: 'Observatory',
  },
  {
    id: 'ml-specialization',
    name: 'Machine Learning Specialization',
    short: 'ML Specialization',
    start: '2027-04-01',
    end: '2027-06-30',
    landmark: 'lab',
    landmarkName: 'Lab',
  },
  {
    id: 'aws-solutions-architect',
    name: 'AWS Cloud Solutions Architect Professional Certificate',
    short: 'AWS Solutions Architect',
    start: '2027-07-01',
    end: '2027-08-31',
    landmark: 'cloud',
    landmarkName: 'Cloud station',
  },
  {
    id: 'pytorch-deep-learning',
    name: 'PyTorch for Deep Learning Professional Certificate',
    short: 'PyTorch for Deep Learning',
    start: '2027-09-01',
    end: '2027-12-31',
    landmark: 'forge',
    landmarkName: 'Forge',
  },
  {
    id: 'ml-in-production',
    name: 'Machine Learning in Production',
    short: 'ML in Production',
    start: '2028-01-01',
    end: '2028-01-31',
    landmark: 'launch',
    landmarkName: 'Launch pad',
  },
];

export const COURSES: Course[] = BASE.map((c) => {
  const p = PROGRAMS[c.id];
  if (!p) throw new Error(`No syllabus for ${c.id}`);
  return { ...c, url: p.url, courses: p.courses };
});
