/**
 * Interview prep content beyond DSA. Every link was checked to load (December 2026),
 * and every LeetCode problem here is free.
 */

export interface PrepLink {
  label: string;
  url: string;
}

export interface PrepItem {
  id: string;
  title: string;
  /** What you should be able to explain or do */
  detail?: string;
  url?: string;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
}

export interface PrepGroup {
  id: string;
  title: string;
  blurb: string;
  links: PrepLink[];
  items: PrepItem[];
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

function group(id: string, title: string, blurb: string, links: PrepLink[], items: [string, string?, string?][]): PrepGroup {
  return {
    id,
    title,
    blurb,
    links,
    items: items.map(([t, detail, url]) => ({ id: `${id}:${slug(t)}`, title: t, detail, url })),
  };
}

/* --------------------------------------------------------------- core subjects */

export const CORE: PrepGroup[] = [
  group(
    'oop',
    'Object-oriented programming',
    'Asked in almost every fresher interview, usually in the language you code in',
    [
      { label: 'OOP in C++ (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/' },
      { label: 'Python classes (official tutorial)', url: 'https://docs.python.org/3/tutorial/classes.html' },
      { label: 'LearnCpp', url: 'https://www.learncpp.com/' },
    ],
    [
      ['Classes and objects', 'What a class is, how an object is laid out in memory, this / self'],
      ['Encapsulation', 'Access specifiers, getters and setters, why hide state'],
      ['Abstraction', 'Abstract classes and pure virtual functions vs interfaces'],
      ['Inheritance', 'Single, multiple, multilevel, hierarchical; the diamond problem and virtual inheritance'],
      ['Polymorphism', 'Compile time (overloading) vs run time (overriding)'],
      ['Virtual functions and vtables', 'How dynamic dispatch works, virtual destructors'],
      ['Constructors and destructors', 'Default, parameterized, copy constructor, rule of three / five'],
      ['Shallow vs deep copy'],
      ['Static members and methods'],
      ['Operator overloading and friend functions'],
      ['Composition vs inheritance', 'When to prefer has-a over is-a'],
      ['Python specifics', 'Dunder methods, @classmethod vs @staticmethod, MRO'],
    ],
  ),
  group(
    'dbms',
    'Database management systems',
    'Theory plus SQL. Product companies and service companies both ask it',
    [
      { label: 'DBMS tutorial (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/dbms/dbms/' },
      { label: 'Common DBMS interview questions', url: 'https://www.geeksforgeeks.org/dbms/commonly-asked-dbms-interview-questions/' },
    ],
    [
      ['ER model', 'Entities, relationships, cardinality, converting ER to tables'],
      ['Keys', 'Primary, candidate, super, foreign, composite'],
      ['Normalization', '1NF, 2NF, 3NF, BCNF, and why denormalize'],
      ['ACID properties'],
      ['Transactions and isolation levels', 'Dirty read, non-repeatable read, phantom read'],
      ['Concurrency control', 'Locks, two-phase locking, deadlocks in databases'],
      ['Indexing', 'B and B+ trees, clustered vs non-clustered, when indexes hurt'],
      ['Joins', 'Inner, left, right, full, self, cross'],
      ['SQL vs NoSQL', 'Document, key-value, column, graph stores and when to use each'],
      ['Views, stored procedures and triggers'],
      ['Replication and sharding basics'],
    ],
  ),
  group(
    'os',
    'Operating systems',
    'Expect process, thread, synchronization and memory questions',
    [
      { label: 'OS tutorial (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/operating-systems/operating-systems/' },
      { label: 'OSTEP, free textbook', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
    ],
    [
      ['Process vs thread', 'What each owns, why threads are cheaper'],
      ['Process states and PCB'],
      ['CPU scheduling', 'FCFS, SJF, priority, round robin; waiting and turnaround time'],
      ['Context switching'],
      ['Synchronization', 'Race conditions, critical section, mutex vs semaphore'],
      ['Classic problems', 'Producer-consumer, readers-writers, dining philosophers'],
      ['Deadlock', 'Four conditions, prevention, avoidance (Banker’s), detection'],
      ['Memory management', 'Paging, segmentation, fragmentation'],
      ['Virtual memory', 'Page faults, page replacement (FIFO, LRU, optimal), thrashing'],
      ['Inter-process communication', 'Pipes, shared memory, message queues'],
      ['User mode vs kernel mode and system calls'],
    ],
  ),
  group(
    'cn',
    'Computer networks',
    'The URL question comes up a lot. Know the layers well enough to walk through it',
    [{ label: 'Networks tutorial (GeeksforGeeks)', url: 'https://www.geeksforgeeks.org/computer-networks/computer-network-tutorials/' }],
    [
      ['OSI vs TCP/IP model', 'What each layer does, with one protocol per layer'],
      ['TCP vs UDP', 'Reliability, ordering, when to use UDP'],
      ['TCP three-way handshake and teardown'],
      ['Flow control and congestion control'],
      ['IP addressing and subnetting', 'IPv4 vs IPv6, CIDR, private ranges'],
      ['DNS', 'Resolution steps, record types'],
      ['HTTP and HTTPS', 'Methods, status codes, headers, TLS handshake'],
      ['What happens when you type a URL', 'DNS, TCP, TLS, request, response, rendering'],
      ['ARP, DHCP and NAT'],
      ['REST vs WebSockets', 'Polling, long polling, server push'],
      ['Cookies, sessions and tokens'],
    ],
  ),
  group(
    'ml',
    'Machine learning fundamentals',
    'For ML and AI engineer roles. Builds on your Coursera programs',
    [
      { label: 'Google ML Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' },
      { label: 'Your ML Specialization', url: 'https://www.coursera.org/specializations/machine-learning-introduction' },
    ],
    [
      ['Bias-variance trade-off'],
      ['Overfitting and regularization', 'L1, L2, dropout, early stopping'],
      ['Train, validation, test and cross-validation'],
      ['Evaluation metrics', 'Precision, recall, F1, ROC-AUC, confusion matrix, RMSE'],
      ['Linear and logistic regression', 'Loss functions and what the weights mean'],
      ['Gradient descent', 'Batch, mini-batch, SGD, learning rate, Adam'],
      ['Decision trees, random forests and boosting'],
      ['Neural networks and backpropagation'],
      ['CNNs'],
      ['Transformers and attention', 'Self-attention, positional encoding, encoder vs decoder'],
      ['Embeddings and vector search'],
      ['RAG', 'Chunking, retrieval, reranking, evaluation'],
      ['Imbalanced data', 'Resampling, class weights, the right metric'],
      ['Models in production', 'Serving, data drift, monitoring'],
    ],
  ),
];

/* ------------------------------------------------------------------ SQL 50 */

export interface SqlProblem {
  slug: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const sql = (topic: string, rows: [string, string, SqlProblem['difficulty']][]) => ({
  topic,
  problems: rows.map(([s, title, difficulty]) => ({ slug: s, title, difficulty })),
});

/** LeetCode's free SQL 50 study plan */
export const SQL_PLAN = { url: 'https://leetcode.com/studyplan/top-sql-50/', practice: 'https://sqlbolt.com/' };

export const SQL: { topic: string; problems: SqlProblem[] }[] = [
  sql('Select', [
    ['recyclable-and-low-fat-products', 'Recyclable and Low Fat Products', 'Easy'],
    ['find-customer-referee', 'Find Customer Referee', 'Easy'],
    ['big-countries', 'Big Countries', 'Easy'],
    ['article-views-i', 'Article Views I', 'Easy'],
    ['invalid-tweets', 'Invalid Tweets', 'Easy'],
  ]),
  sql('Basic joins', [
    ['replace-employee-id-with-the-unique-identifier', 'Replace Employee ID With The Unique Identifier', 'Easy'],
    ['product-sales-analysis-i', 'Product Sales Analysis I', 'Easy'],
    ['customer-who-visited-but-did-not-make-any-transactions', 'Customer Who Visited but Did Not Make Any Transactions', 'Easy'],
    ['rising-temperature', 'Rising Temperature', 'Easy'],
    ['average-time-of-process-per-machine', 'Average Time of Process per Machine', 'Easy'],
    ['employee-bonus', 'Employee Bonus', 'Easy'],
    ['students-and-examinations', 'Students and Examinations', 'Easy'],
    ['managers-with-at-least-5-direct-reports', 'Managers with at Least 5 Direct Reports', 'Medium'],
    ['confirmation-rate', 'Confirmation Rate', 'Medium'],
  ]),
  sql('Aggregate functions', [
    ['not-boring-movies', 'Not Boring Movies', 'Easy'],
    ['average-selling-price', 'Average Selling Price', 'Easy'],
    ['project-employees-i', 'Project Employees I', 'Easy'],
    ['percentage-of-users-attended-a-contest', 'Percentage of Users Attended a Contest', 'Easy'],
    ['queries-quality-and-percentage', 'Queries Quality and Percentage', 'Easy'],
    ['monthly-transactions-i', 'Monthly Transactions I', 'Medium'],
    ['immediate-food-delivery-ii', 'Immediate Food Delivery II', 'Medium'],
    ['game-play-analysis-iv', 'Game Play Analysis IV', 'Medium'],
  ]),
  sql('Sorting and grouping', [
    ['number-of-unique-subjects-taught-by-each-teacher', 'Number of Unique Subjects Taught by Each Teacher', 'Easy'],
    ['user-activity-for-the-past-30-days-i', 'User Activity for the Past 30 Days I', 'Easy'],
    ['product-sales-analysis-iii', 'Product Sales Analysis III', 'Medium'],
    ['classes-with-at-least-5-students', 'Classes With at Least 5 Students', 'Easy'],
    ['find-followers-count', 'Find Followers Count', 'Easy'],
    ['biggest-single-number', 'Biggest Single Number', 'Easy'],
    ['customers-who-bought-all-products', 'Customers Who Bought All Products', 'Medium'],
  ]),
  sql('Advanced select and joins', [
    ['the-number-of-employees-which-report-to-each-employee', 'The Number of Employees Which Report to Each Employee', 'Easy'],
    ['primary-department-for-each-employee', 'Primary Department for Each Employee', 'Easy'],
    ['triangle-judgement', 'Triangle Judgement', 'Easy'],
    ['consecutive-numbers', 'Consecutive Numbers', 'Medium'],
    ['product-price-at-a-given-date', 'Product Price at a Given Date', 'Medium'],
    ['last-person-to-fit-in-the-bus', 'Last Person to Fit in the Bus', 'Medium'],
    ['count-salary-categories', 'Count Salary Categories', 'Medium'],
  ]),
  sql('Subqueries', [
    ['employees-whose-manager-left-the-company', 'Employees Whose Manager Left the Company', 'Easy'],
    ['exchange-seats', 'Exchange Seats', 'Medium'],
    ['movie-rating', 'Movie Rating', 'Medium'],
    ['restaurant-growth', 'Restaurant Growth', 'Medium'],
    ['friend-requests-ii-who-has-the-most-friends', 'Friend Requests II: Who Has the Most Friends', 'Medium'],
    ['investments-in-2016', 'Investments in 2016', 'Medium'],
    ['department-top-three-salaries', 'Department Top Three Salaries', 'Hard'],
  ]),
  sql('String functions, regex and clauses', [
    ['fix-names-in-a-table', 'Fix Names in a Table', 'Easy'],
    ['patients-with-a-condition', 'Patients With a Condition', 'Easy'],
    ['delete-duplicate-emails', 'Delete Duplicate Emails', 'Easy'],
    ['second-highest-salary', 'Second Highest Salary', 'Medium'],
    ['group-sold-products-by-the-date', 'Group Sold Products By The Date', 'Easy'],
    ['list-the-products-ordered-in-a-period', 'List the Products Ordered in a Period', 'Easy'],
    ['find-users-with-valid-e-mails', 'Find Users With Valid E-Mails', 'Easy'],
  ]),
];

/* ---------------------------------------------------------------- aptitude */

const bix = (path: string) => `https://www.indiabix.com/${path}/`;

export const APTITUDE: PrepGroup[] = [
  group(
    'quant',
    'Quantitative aptitude',
    'Speed matters more than difficulty. Time yourself: about a minute a question',
    [{ label: 'IndiaBix aptitude', url: bix('aptitude/questions-and-answers') }],
    [
      ['Number system', undefined, bix('aptitude/numbers')],
      ['HCF and LCM', undefined, bix('aptitude/problems-on-hcf-and-lcm')],
      ['Percentages', undefined, bix('aptitude/percentage')],
      ['Profit and loss', undefined, bix('aptitude/profit-and-loss')],
      ['Simple interest', undefined, bix('aptitude/simple-interest')],
      ['Compound interest', undefined, bix('aptitude/compound-interest')],
      ['Ratio and proportion', undefined, bix('aptitude/ratio-and-proportion')],
      ['Partnership', undefined, bix('aptitude/partnership')],
      ['Averages', undefined, bix('aptitude/average')],
      ['Mixtures and alligation', undefined, bix('aptitude/alligation-or-mixture')],
      ['Problems on ages', undefined, bix('aptitude/problems-on-ages')],
      ['Time and work', undefined, bix('aptitude/time-and-work')],
      ['Pipes and cisterns', undefined, bix('aptitude/pipes-and-cistern')],
      ['Time, speed and distance', undefined, bix('aptitude/time-and-distance')],
      ['Problems on trains', undefined, bix('aptitude/problems-on-trains')],
      ['Boats and streams', undefined, bix('aptitude/boats-and-streams')],
      ['Permutations and combinations', undefined, bix('aptitude/permutation-and-combination')],
      ['Probability', undefined, bix('aptitude/probability')],
      ['Clocks', undefined, bix('aptitude/clock')],
      ['Calendars', undefined, bix('aptitude/calendar')],
    ],
  ),
  group(
    'logical',
    'Logical reasoning',
    'Pattern spotting. Practice sets until the common patterns feel familiar',
    [
      { label: 'IndiaBix logical reasoning', url: bix('logical-reasoning/questions-and-answers') },
      { label: 'IndiaBix verbal reasoning', url: bix('verbal-reasoning/questions-and-answers') },
    ],
    [
      ['Number series', undefined, bix('logical-reasoning/number-series')],
      ['Letter and symbol series', undefined, bix('logical-reasoning/letter-and-symbol-series')],
      ['Analogies', undefined, bix('verbal-reasoning/analogy')],
      ['Blood relations', undefined, bix('verbal-reasoning/blood-relation-test')],
      ['Direction sense', undefined, bix('verbal-reasoning/direction-sense-test')],
      ['Seating arrangement', undefined, bix('verbal-reasoning/seating-arrangement')],
      ['Puzzles', undefined, bix('verbal-reasoning/character-puzzles')],
      ['Syllogisms', undefined, bix('verbal-reasoning/syllogism')],
      ['Logical deduction', undefined, bix('logical-reasoning/logical-deduction')],
      ['Statements and assumptions', undefined, bix('logical-reasoning/statement-and-assumption')],
      ['Data sufficiency', undefined, bix('data-sufficiency/questions-and-answers')],
      ['Data interpretation', undefined, bix('data-interpretation/questions-and-answers')],
    ],
  ),
  group(
    'verbal',
    'Verbal ability',
    'Grammar and reading speed. Reading a little English every day helps most',
    [{ label: 'IndiaBix verbal ability', url: bix('verbal-ability/questions-and-answers') }],
    [
      ['Synonyms', undefined, bix('verbal-ability/synonyms')],
      ['Antonyms', undefined, bix('verbal-ability/antonyms')],
      ['Spotting errors', undefined, bix('verbal-ability/spotting-errors')],
      ['Sentence correction', undefined, bix('verbal-ability/sentence-correction')],
      ['Sentence completion', undefined, bix('verbal-ability/completing-statements')],
      ['Fill in the blanks (cloze test)', undefined, bix('verbal-ability/closet-test')],
      ['Para jumbles', undefined, bix('verbal-ability/ordering-of-sentences')],
      ['Reading comprehension', undefined, bix('verbal-ability/comprehension')],
      ['Idioms and phrases', undefined, bix('verbal-ability/idioms-and-phrases')],
    ],
  ),
];

/* ----------------------------------------------------------- system design */

const lld = (name: string) => `https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/${name}.md`;
const hld = (name: string) => `https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/${name}/README.md`;

export const DESIGN: PrepGroup[] = [
  group(
    'lld-basics',
    'Low-level design: principles',
    'Freshers mostly get low-level design. Learn these before the practice problems',
    [
      { label: 'Awesome Low-Level Design', url: 'https://github.com/ashishps1/awesome-low-level-design' },
      { label: 'Design patterns (Refactoring Guru)', url: 'https://refactoring.guru/design-patterns/catalog' },
    ],
    [
      ['SOLID principles', 'One example of breaking and fixing each'],
      ['DRY, KISS and YAGNI'],
      ['UML class diagrams', 'Association, aggregation, composition, inheritance'],
      ['Singleton pattern', undefined, 'https://refactoring.guru/design-patterns/singleton'],
      ['Factory method pattern', undefined, 'https://refactoring.guru/design-patterns/factory-method'],
      ['Builder pattern', undefined, 'https://refactoring.guru/design-patterns/builder'],
      ['Adapter pattern', undefined, 'https://refactoring.guru/design-patterns/adapter'],
      ['Decorator pattern', undefined, 'https://refactoring.guru/design-patterns/decorator'],
      ['Strategy pattern', undefined, 'https://refactoring.guru/design-patterns/strategy'],
      ['Observer pattern', undefined, 'https://refactoring.guru/design-patterns/observer'],
      ['State pattern', undefined, 'https://refactoring.guru/design-patterns/state'],
    ],
  ),
  group(
    'lld-problems',
    'Low-level design: practice',
    'Draw the classes, write the core methods in C++ or Python, then explain your choices',
    [{ label: 'Problem list', url: 'https://github.com/ashishps1/awesome-low-level-design' }],
    [
      ['Parking lot', undefined, lld('parking-lot')],
      ['Tic-tac-toe', undefined, lld('tic-tac-toe')],
      ['Snake and ladder', undefined, lld('snake-and-ladder')],
      ['LRU cache', 'Also LeetCode 146 in your plan', lld('lru-cache')],
      ['Vending machine', undefined, lld('vending-machine')],
      ['ATM', undefined, lld('atm')],
      ['Library management system', undefined, lld('library-management-system')],
      ['Elevator system', undefined, lld('elevator-system')],
      ['Logging framework', undefined, lld('logging-framework')],
      ['Splitwise', undefined, lld('splitwise')],
      ['Movie ticket booking', undefined, lld('movie-ticket-booking-system')],
      ['Hotel management', undefined, lld('hotel-management-system')],
      ['Ride sharing (Uber)', undefined, lld('ride-sharing-service')],
      ['Online shopping', undefined, lld('online-shopping-service')],
      ['Chess', undefined, lld('chess-game')],
    ],
  ),
  group(
    'hld-basics',
    'High-level design: concepts',
    'For product companies and later rounds. Your AWS program covers many of these',
    [
      { label: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer' },
      { label: 'Awesome System Design', url: 'https://github.com/ashishps1/awesome-system-design-resources' },
    ],
    [
      ['Vertical vs horizontal scaling'],
      ['Load balancing'],
      ['Caching', 'Where to cache, eviction, cache invalidation'],
      ['CDNs'],
      ['Database replication and sharding'],
      ['SQL vs NoSQL choices'],
      ['CAP theorem and consistency models'],
      ['Consistent hashing'],
      ['Message queues and async processing'],
      ['Rate limiting'],
      ['API design', 'REST resources, pagination, idempotency, versioning'],
      ['Back-of-the-envelope estimates', 'Requests per second, storage, bandwidth'],
    ],
  ),
  group(
    'hld-problems',
    'High-level design: practice',
    'Clarify requirements, estimate, sketch the components, then go deep on one',
    [{ label: 'Worked solutions', url: 'https://github.com/donnemartin/system-design-primer#system-design-interview-questions-with-solutions' }],
    [
      ['URL shortener / Pastebin', undefined, hld('pastebin')],
      ['Twitter timeline and search', undefined, hld('twitter')],
      ['Web crawler', undefined, hld('web_crawler')],
      ['Social graph', undefined, hld('social_graph')],
      ['Search query cache', undefined, hld('query_cache')],
      ['Sales rank by category', undefined, hld('sales_rank')],
      ['Personal finance app (Mint)', undefined, hld('mint')],
      ['Scaling a web app to millions of users on AWS', undefined, hld('scaling_aws')],
    ],
  ),
];

/* -------------------------------------------------------------- behavioral */

export interface Question {
  id: string;
  title: string;
  hint: string;
  /** star answers use situation, task, action, result; free answers use one text */
  kind: 'star' | 'free';
}

export const QUESTIONS: Question[] = [
  { id: 'intro', kind: 'free', title: 'Tell me about yourself', hint: 'About 90 seconds: who you are, what you have built, what you want next and why this role fits' },
  { id: 'why-company', kind: 'free', title: 'Why this company and this role?', hint: 'Keep a general version here and adjust it per company in the applications tracker' },
  { id: 'proud-project', kind: 'star', title: 'A project you are proud of', hint: 'Pick the one you can go deepest on. Numbers help' },
  { id: 'hard-problem', kind: 'star', title: 'The hardest technical problem you solved', hint: 'What made it hard, the options you weighed, how you knew it worked' },
  { id: 'failure', kind: 'star', title: 'A time you failed or made a mistake', hint: 'Own it, then spend most of the answer on what you changed' },
  { id: 'conflict', kind: 'star', title: 'A disagreement with a teammate', hint: 'Show you listened, used facts, and kept the relationship' },
  { id: 'ownership', kind: 'star', title: 'A time you took ownership or led', hint: 'Something nobody asked you to do' },
  { id: 'deadline', kind: 'star', title: 'Working under a tight deadline', hint: 'How you cut scope and what you shipped' },
  { id: 'learn-fast', kind: 'star', title: 'Learning something new quickly', hint: 'Your courses and side projects are good material' },
  { id: 'feedback', kind: 'star', title: 'Feedback you received and acted on', hint: 'Specific feedback, specific change' },
  { id: 'beyond', kind: 'star', title: 'Going beyond what was asked', hint: 'Extra effort that changed the outcome' },
  { id: 'ambiguity', kind: 'star', title: 'Handling an unclear problem', hint: 'How you made progress before you had every answer' },
  { id: 'strengths', kind: 'free', title: 'Strengths and weaknesses', hint: 'One real strength with proof, one real weakness with what you are doing about it' },
  { id: 'future', kind: 'free', title: 'Where do you see yourself in five years?', hint: 'Growth in skill and responsibility, tied to the role' },
  { id: 'questions', kind: 'free', title: 'Questions to ask the interviewer', hint: 'Three or four about the team, the work and how success is measured' },
];

export const STAR_FIELDS = [
  { key: 's', label: 'Situation' },
  { key: 't', label: 'Task' },
  { key: 'a', label: 'Action' },
  { key: 'r', label: 'Result' },
] as const;

export const BEHAVIORAL_LINKS: PrepLink[] = [
  { label: 'Amazon Leadership Principles', url: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
];

/* ------------------------------------------------------------ applications */

export const STAGES = ['Wishlist', 'Applied', 'Online test', 'Interviewing', 'Offer', 'Rejected'] as const;
export type Stage = (typeof STAGES)[number];

export const READY: PrepItem[] = [
  { id: 'ready:resume', title: 'One-page resume', detail: 'Projects with numbers, skills you can defend, no typos' },
  { id: 'ready:github', title: 'GitHub cleaned up', detail: 'Pinned projects with READMEs, screenshots and how to run them' },
  { id: 'ready:linkedin', title: 'LinkedIn up to date', detail: 'Headline, projects, the certificates you finish' },
  { id: 'ready:projects', title: 'Two or three projects you can explain end to end', detail: 'Architecture, trade-offs, what you would change' },
  { id: 'ready:pitch', title: 'Intro pitch practiced out loud', detail: 'From the story bank' },
  { id: 'ready:mock', title: 'At least one mock interview', detail: 'With a friend or a free peer platform, explaining your thinking aloud' },
];

/** Every checkable prep item id, for progress counts */
export const ALL_PREP_IDS = {
  core: CORE.flatMap((g) => g.items.map((i) => i.id)),
  aptitude: APTITUDE.flatMap((g) => g.items.map((i) => i.id)),
  design: DESIGN.flatMap((g) => g.items.map((i) => i.id)),
  ready: READY.map((i) => i.id),
};
