/**
 * Roles a person can aim for. Each role fixes how much DSA its interviews need,
 * which programs to take, and which interview prep comes first. The questionnaire
 * asks only for a role; everything else follows from here.
 */

/** How much DSA: all 150, the Blind 75, a basic 40, or a light 20 */
export type Depth = 'full' | 'core' | 'basic' | 'light';

export type PrepSection = 'role' | 'core' | 'sql' | 'aptitude' | 'design' | 'stories' | 'apps';

export type RoleId =
  | 'sde-product'
  | 'sde-service'
  | 'backend'
  | 'ml-engineer'
  | 'ai-engineer'
  | 'data-engineer'
  | 'cloud-engineer'
  | 'frontend'
  | 'fullstack'
  | 'mobile'
  | 'data-analyst'
  | 'data-scientist'
  | 'devops'
  | 'security'
  | 'qa'
  | 'business-analyst'
  | 'product-manager'
  | 'embedded';

export interface Role {
  id: RoleId;
  name: string;
  /** One line on who this is for */
  blurb: string;
  depth: Depth;
  /** Program ids from programs.json, in the order to take them */
  programs: string[];
  /** Prep sections, most important first */
  prep: PrepSection[];
  /** What the interviews for this role test, in short */
  tests: string[];
  /** Portfolio projects that suit the role */
  projects: string[];
  /** false = listed but not ready yet */
  ready: boolean;
}

const ALL_PREP: PrepSection[] = ['core', 'design', 'sql', 'aptitude', 'stories', 'apps'];

export const ROLES: Role[] = [
  {
    id: 'sde-product',
    name: 'Software engineer, product companies',
    blurb: 'Google, Amazon, Microsoft, Flipkart and startups. Hard coding rounds',
    depth: 'full',
    programs: [],
    prep: ['core', 'design', 'stories', 'sql', 'aptitude', 'apps'],
    tests: ['Two or three DSA rounds, medium to hard', 'OOP, DBMS, OS and networks', 'Low-level design, some high-level design', 'Behavioural round'],
    projects: ['A full-stack app with auth and a real database', 'A clone of a known product with one hard feature done well', 'An open-source contribution'],
    ready: true,
  },
  {
    id: 'sde-service',
    name: 'Software engineer, service companies',
    blurb: 'TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini. Online test first',
    depth: 'basic',
    programs: [],
    prep: ['aptitude', 'core', 'stories', 'sql', 'apps', 'design'],
    tests: ['Online test: aptitude, logical, verbal', 'Easy coding questions', 'Core subjects and your projects', 'HR round'],
    projects: ['One project you can explain end to end', 'A small CRUD app with a database'],
    ready: true,
  },
  {
    id: 'backend',
    name: 'Backend developer',
    blurb: 'APIs, databases and servers behind web and mobile apps',
    depth: 'core',
    programs: ['meta-back-end'],
    prep: ['core', 'sql', 'design', 'stories', 'apps', 'aptitude'],
    tests: ['DSA, medium level', 'REST APIs, auth, caching', 'DBMS, SQL and indexing', 'System design basics'],
    projects: ['A REST API with auth, rate limiting and tests', 'A URL shortener with caching', 'A deployed app with a real database'],
    ready: true,
  },
  {
    id: 'ml-engineer',
    name: 'ML engineer',
    blurb: 'Train, evaluate and ship machine learning models',
    depth: 'core',
    programs: ['ml-specialization', 'deep-learning-specialization', 'ml-in-production'],
    prep: ['core', 'sql', 'stories', 'design', 'apps', 'aptitude'],
    tests: ['DSA, medium level', 'ML theory: bias-variance, metrics, regularization', 'Deep learning basics', 'ML system design and deployment'],
    projects: ['An end-to-end model with a clear metric and a deployed demo', 'A Kaggle-style project with honest evaluation', 'A model served behind an API with monitoring'],
    ready: true,
  },
  {
    id: 'ai-engineer',
    name: 'AI / LLM engineer',
    blurb: 'Build products on large language models: RAG, agents, evaluation',
    depth: 'core',
    programs: ['ibm-rag-agentic', 'pytorch-deep-learning', 'ml-in-production'],
    prep: ['core', 'design', 'stories', 'sql', 'apps', 'aptitude'],
    tests: ['DSA, medium level', 'Transformers, embeddings and RAG', 'ML basics and evaluation', 'Designing an LLM feature end to end'],
    projects: ['A RAG app over real documents with evaluation', 'An agent that uses tools for a real task', 'A fine-tuned small model with a before and after'],
    ready: true,
  },
  {
    id: 'data-engineer',
    name: 'Data engineer',
    blurb: 'Pipelines, warehouses and the data everyone else uses',
    depth: 'core',
    programs: ['ibm-data-engineering'],
    prep: ['sql', 'core', 'design', 'stories', 'apps', 'aptitude'],
    tests: ['SQL, heavy', 'DSA, medium level', 'ETL, data modelling and warehouses', 'Spark and pipeline design'],
    projects: ['An ETL pipeline from a public API into a warehouse', 'An Airflow DAG with tests and alerts', 'A dashboard on top of your own pipeline'],
    ready: true,
  },
  {
    id: 'cloud-engineer',
    name: 'Cloud engineer',
    blurb: 'Design and run systems on AWS',
    depth: 'basic',
    programs: ['aws-solutions-architect'],
    prep: ['design', 'core', 'stories', 'apps', 'sql', 'aptitude'],
    tests: ['AWS services and architecture', 'Networking and Linux', 'High-level design', 'Easy to medium coding'],
    projects: ['A three-tier app on AWS with infrastructure as code', 'A serverless API with monitoring', 'A cost-optimised static site with CDN'],
    ready: true,
  },
  {
    id: 'frontend',
    name: 'Frontend developer',
    blurb: 'Interfaces people use: JavaScript, React, CSS',
    depth: 'core',
    programs: ['meta-front-end'],
    prep: ['core', 'design', 'stories', 'apps', 'sql', 'aptitude'],
    tests: ['DSA, easy to medium', 'JavaScript: closures, the event loop, promises', 'React and CSS layout', 'Build a small UI live'],
    projects: ['A responsive app with a real API and loading states', 'A component library with accessible widgets', 'A fast landing page with a Lighthouse score to show'],
    ready: true,
  },
  {
    id: 'fullstack',
    name: 'Full-stack developer',
    blurb: 'Frontend, backend and deployment',
    depth: 'core',
    programs: ['ibm-full-stack'],
    prep: ['core', 'design', 'sql', 'stories', 'apps', 'aptitude'],
    tests: ['DSA, medium level', 'JavaScript and React', 'REST APIs, databases and auth', 'Deploying and debugging a web app'],
    projects: ['A deployed app with auth, a database and tests', 'A real-time feature such as chat or live updates', 'A side project people actually use'],
    ready: true,
  },
  {
    id: 'mobile',
    name: 'Android / mobile developer',
    blurb: 'Apps for Android in Kotlin',
    depth: 'core',
    programs: ['meta-android'],
    prep: ['core', 'design', 'stories', 'apps', 'sql', 'aptitude'],
    tests: ['DSA, medium level', 'Kotlin and coroutines', 'Activity lifecycle and app architecture', 'Build a screen live'],
    projects: ['An app on the Play Store, even a small one', 'An offline-first app with Room and sync', 'A Compose app with clean architecture'],
    ready: true,
  },
  {
    id: 'data-analyst',
    name: 'Data analyst',
    blurb: 'SQL, spreadsheets, dashboards and insight',
    depth: 'light',
    programs: ['google-data-analytics'],
    prep: ['sql', 'aptitude', 'stories', 'apps', 'core', 'design'],
    tests: ['SQL, heavy', 'Excel and statistics', 'A case: why did a metric drop', 'Explaining a chart to a non-technical person'],
    projects: ['A dashboard on a public dataset with three clear findings', 'A SQL analysis written up as a short report', 'An A/B test analysis'],
    ready: true,
  },
  {
    id: 'data-scientist',
    name: 'Data scientist',
    blurb: 'Statistics, ML and experiments',
    depth: 'basic',
    programs: ['ibm-data-science', 'ml-specialization'],
    prep: ['sql', 'core', 'stories', 'apps', 'aptitude', 'design'],
    tests: ['Statistics and probability', 'ML models and metrics', 'SQL and pandas', 'A product case study'],
    projects: ['An end-to-end model with honest evaluation', 'An experiment analysis with a recommendation', 'A notebook that tells a story with data'],
    ready: true,
  },
  {
    id: 'devops',
    name: 'DevOps / SRE',
    blurb: 'Linux, containers, CI/CD and reliability',
    depth: 'basic',
    programs: ['ibm-devops'],
    prep: ['design', 'core', 'stories', 'apps', 'sql', 'aptitude'],
    tests: ['Linux and shell scripting', 'Docker, Kubernetes and CI/CD', 'Networking and debugging an outage', 'Easy to medium coding'],
    projects: ['A CI/CD pipeline that tests and deploys an app', 'A Kubernetes deployment with monitoring', 'Infrastructure as code for a small stack'],
    ready: true,
  },
  {
    id: 'security',
    name: 'Cybersecurity analyst',
    blurb: 'Networks, threats and defence',
    depth: 'light',
    programs: ['google-cybersecurity'],
    prep: ['core', 'stories', 'apps', 'aptitude', 'sql', 'design'],
    tests: ['Networking and ports', 'OWASP Top 10 and common attacks', 'Linux and log analysis', 'Incident response scenarios'],
    projects: ['A home lab with a SIEM and alerts', 'Write-ups of CTF or TryHackMe rooms', 'A vulnerability scan report on your own app'],
    ready: true,
  },
  {
    id: 'qa',
    name: 'QA / test automation',
    blurb: 'Testing, automation and quality',
    depth: 'basic',
    programs: ['software-testing-automation'],
    prep: ['core', 'stories', 'apps', 'sql', 'aptitude', 'design'],
    tests: ['Testing types and test case design', 'Selenium or Playwright', 'API testing', 'Easy to medium coding'],
    projects: ['An automated test suite for a public site', 'API tests running in CI', 'A bug report portfolio from a real app'],
    ready: true,
  },
  {
    id: 'business-analyst',
    name: 'Business / product analyst',
    blurb: 'Metrics, SQL and business cases',
    depth: 'light',
    programs: ['google-business-intelligence', 'google-data-analytics'],
    prep: ['sql', 'aptitude', 'stories', 'apps', 'core', 'design'],
    tests: ['SQL and Excel', 'Product metrics and funnels', 'Guesstimates and cases', 'Communicating a recommendation'],
    projects: ['A metrics dashboard for a product you use', 'A funnel and cohort analysis', 'A business case with a clear recommendation'],
    ready: true,
  },
  {
    id: 'product-manager',
    name: 'Associate product manager',
    blurb: 'Product sense, metrics and cases',
    depth: 'light',
    programs: ['google-project-management'],
    prep: ['stories', 'sql', 'aptitude', 'apps', 'core', 'design'],
    tests: ['Product sense: design a product', 'Metrics and root cause', 'Guesstimates', 'Behavioural and leadership'],
    projects: ['A teardown of a product with three improvements', 'A PRD for a feature you would build', 'A small product you shipped and measured'],
    ready: true,
  },
  {
    id: 'embedded',
    name: 'Embedded / IoT engineer',
    blurb: 'C, microcontrollers and devices',
    depth: 'basic',
    programs: ['uci-iot'],
    prep: ['core', 'stories', 'apps', 'aptitude', 'sql', 'design'],
    tests: ['C: pointers, bits, memory', 'Microcontrollers and interrupts', 'UART, SPI and I2C', 'OS basics and an RTOS'],
    projects: ['An Arduino or ESP32 project that reads a sensor and reports it', 'A Raspberry Pi device on MQTT', 'A driver for a peripheral written from the datasheet'],
    ready: true,
  },
];

/** Roles by field, for pickers */
export const ROLE_GROUPS: { name: string; ids: RoleId[] }[] = [
  { name: 'Software engineering', ids: ['sde-product', 'sde-service', 'backend', 'frontend', 'fullstack', 'mobile', 'qa', 'embedded'] },
  { name: 'Data and AI', ids: ['ai-engineer', 'ml-engineer', 'data-scientist', 'data-engineer', 'data-analyst'] },
  { name: 'Cloud and security', ids: ['cloud-engineer', 'devops', 'security'] },
  { name: 'Business and product', ids: ['business-analyst', 'product-manager'] },
];

export const roleById = (id: string) => ROLES.find((r) => r.id === id);

const DEPTH_RANK: Record<Depth, number> = { light: 0, basic: 1, core: 2, full: 3 };

/** How much a prep section matters for a role: first in line, worth doing, or rarely asked */
export type Priority = 'key' | 'useful' | 'optional';

/** Shared sections a role's interviews rarely ask about. Stories and applications are never optional */
const OPTIONAL_PREP: Record<RoleId, PrepSection[]> = {
  'sde-product': ['aptitude'],
  'sde-service': ['design'],
  backend: ['aptitude'],
  'ml-engineer': ['aptitude'],
  'ai-engineer': ['aptitude'],
  'data-engineer': ['aptitude'],
  'cloud-engineer': ['sql', 'aptitude'],
  frontend: ['sql', 'aptitude'],
  fullstack: ['aptitude'],
  mobile: ['sql', 'aptitude'],
  'data-analyst': ['core', 'design'],
  'data-scientist': ['design'],
  devops: ['sql', 'aptitude'],
  security: ['sql', 'design'],
  qa: ['design'],
  'business-analyst': ['core', 'design'],
  'product-manager': ['core', 'design'],
  embedded: ['sql', 'design'],
};

/** The sections a role should do first: its top two that hold study material */
function keyPrep(role: Role): PrepSection[] {
  return role.prep.filter((s) => s !== 'apps' && !OPTIONAL_PREP[role.id].includes(s)).slice(0, 2);
}

/** Roles among these for which a section is rarely asked */
export function optionalFor(ids: RoleId[], section: PrepSection): Role[] {
  return ids.map(roleById).filter((r): r is Role => Boolean(r) && OPTIONAL_PREP[r!.id].includes(section));
}

/**
 * Two roles together: the deeper DSA, both sets of programs, and the prep of both.
 * A section ranks as high as either role puts it, counts as key if it is key for
 * either, and is optional only when it is optional for both. Optional ones go last.
 */
export function combineRoles(ids: string[]) {
  const roles = ids.map(roleById).filter((r): r is Role => Boolean(r));
  const depth = roles.reduce<Depth>((d, r) => (DEPTH_RANK[r.depth] > DEPTH_RANK[d] ? r.depth : d), 'light');
  const programs = [...new Set(roles.flatMap((r) => r.programs))];

  const priority = {} as Record<PrepSection, Priority>;
  for (const s of ALL_PREP) {
    if (roles.length === 0) priority[s] = 'useful';
    else if (roles.some((r) => keyPrep(r).includes(s))) priority[s] = 'key';
    else if (roles.every((r) => OPTIONAL_PREP[r.id].includes(s))) priority[s] = 'optional';
    else priority[s] = 'useful';
  }
  priority.role = 'key';

  // Best place either role gives it; ties go to the main role's order
  const rank = (s: PrepSection) => {
    if (roles.length === 0) return ALL_PREP.indexOf(s);
    const best = Math.min(...roles.map((r) => r.prep.indexOf(s)));
    return best * 10 + roles[0].prep.indexOf(s) / 10;
  };
  const weight = { key: 0, useful: 1, optional: 2 };
  const shared = [...ALL_PREP].sort((a, b) => weight[priority[a]] - weight[priority[b]] || rank(a) - rank(b));
  const prep: PrepSection[] = ['role', ...shared];
  return { roles, depth, programs, prep, priority };
}

export const DEPTH_LABEL: Record<Depth, string> = {
  full: 'All 150 problems',
  core: 'The core 75',
  basic: 'A basic 40',
  light: 'A light 20',
};
