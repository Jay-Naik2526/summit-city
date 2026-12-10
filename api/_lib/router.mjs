// server/router.ts
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import nodemailer from "nodemailer";

// server/db.ts
import { MongoClient, ObjectId } from "mongodb";
var g = globalThis;
function env(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}
async function connect() {
  const client = new MongoClient(env("MONGODB_URI"), { serverSelectionTimeoutMS: 1e4 });
  await client.connect();
  const db2 = client.db(process.env.MONGODB_DB || "summit_city");
  await db2.collection("users").createIndex({ email: 1 }, { unique: true });
  await db2.collection("users").createIndex({ resetHash: 1 }, { sparse: true });
  return db2;
}
async function db() {
  if (!g.__summitMongo) {
    g.__summitMongo = connect().catch((err) => {
      g.__summitMongo = void 0;
      throw err;
    });
  }
  return g.__summitMongo;
}
var users = async () => (await db()).collection("users");
var states = async () => (await db()).collection("states");

// server/session.ts
import { SignJWT, jwtVerify } from "jose";
var COOKIE = "sc_session";
var MAX_AGE = 60 * 60 * 24 * 30;
function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(s);
}
async function createSession(userId) {
  return new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(secret());
}
async function readSession(req) {
  const token = getCookie(req, COOKIE);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
function getCookie(req, name) {
  const header = req.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}
function secureFlag(req) {
  return new URL(req.url).protocol === "https:" ? "; Secure" : "";
}
function sessionCookie(req, token) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secureFlag(req)}`;
}
function clearCookie(req) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag(req)}`;
}

// src/data/prep.ts
var slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function group(id, title, blurb, links, items) {
  return {
    id,
    title,
    blurb,
    links,
    items: items.map(([t, detail, url]) => ({ id: `${id}:${slug(t)}`, title: t, detail, url }))
  };
}
var CORE = [
  group(
    "oop",
    "Object-oriented programming",
    "Asked in almost every fresher interview, usually in the language you code in",
    [
      { label: "OOP in C++ (GeeksforGeeks)", url: "https://www.geeksforgeeks.org/cpp/object-oriented-programming-in-cpp/" },
      { label: "Python classes (official tutorial)", url: "https://docs.python.org/3/tutorial/classes.html" },
      { label: "LearnCpp", url: "https://www.learncpp.com/" }
    ],
    [
      ["Classes and objects", "What a class is, how an object is laid out in memory, this / self"],
      ["Encapsulation", "Access specifiers, getters and setters, why hide state"],
      ["Abstraction", "Abstract classes and pure virtual functions vs interfaces"],
      ["Inheritance", "Single, multiple, multilevel, hierarchical; the diamond problem and virtual inheritance"],
      ["Polymorphism", "Compile time (overloading) vs run time (overriding)"],
      ["Virtual functions and vtables", "How dynamic dispatch works, virtual destructors"],
      ["Constructors and destructors", "Default, parameterized, copy constructor, rule of three / five"],
      ["Shallow vs deep copy"],
      ["Static members and methods"],
      ["Operator overloading and friend functions"],
      ["Composition vs inheritance", "When to prefer has-a over is-a"],
      ["Python specifics", "Dunder methods, @classmethod vs @staticmethod, MRO"]
    ]
  ),
  group(
    "dbms",
    "Database management systems",
    "Theory plus SQL. Product companies and service companies both ask it",
    [
      { label: "DBMS tutorial (GeeksforGeeks)", url: "https://www.geeksforgeeks.org/dbms/dbms/" },
      { label: "Common DBMS interview questions", url: "https://www.geeksforgeeks.org/dbms/commonly-asked-dbms-interview-questions/" }
    ],
    [
      ["ER model", "Entities, relationships, cardinality, converting ER to tables"],
      ["Keys", "Primary, candidate, super, foreign, composite"],
      ["Normalization", "1NF, 2NF, 3NF, BCNF, and why denormalize"],
      ["ACID properties"],
      ["Transactions and isolation levels", "Dirty read, non-repeatable read, phantom read"],
      ["Concurrency control", "Locks, two-phase locking, deadlocks in databases"],
      ["Indexing", "B and B+ trees, clustered vs non-clustered, when indexes hurt"],
      ["Joins", "Inner, left, right, full, self, cross"],
      ["SQL vs NoSQL", "Document, key-value, column, graph stores and when to use each"],
      ["Views, stored procedures and triggers"],
      ["Replication and sharding basics"]
    ]
  ),
  group(
    "os",
    "Operating systems",
    "Expect process, thread, synchronization and memory questions",
    [
      { label: "OS tutorial (GeeksforGeeks)", url: "https://www.geeksforgeeks.org/operating-systems/operating-systems/" },
      { label: "OSTEP, free textbook", url: "https://pages.cs.wisc.edu/~remzi/OSTEP/" }
    ],
    [
      ["Process vs thread", "What each owns, why threads are cheaper"],
      ["Process states and PCB"],
      ["CPU scheduling", "FCFS, SJF, priority, round robin; waiting and turnaround time"],
      ["Context switching"],
      ["Synchronization", "Race conditions, critical section, mutex vs semaphore"],
      ["Classic problems", "Producer-consumer, readers-writers, dining philosophers"],
      ["Deadlock", "Four conditions, prevention, avoidance (Banker\u2019s), detection"],
      ["Memory management", "Paging, segmentation, fragmentation"],
      ["Virtual memory", "Page faults, page replacement (FIFO, LRU, optimal), thrashing"],
      ["Inter-process communication", "Pipes, shared memory, message queues"],
      ["User mode vs kernel mode and system calls"]
    ]
  ),
  group(
    "cn",
    "Computer networks",
    "The URL question comes up a lot. Know the layers well enough to walk through it",
    [{ label: "Networks tutorial (GeeksforGeeks)", url: "https://www.geeksforgeeks.org/computer-networks/computer-network-tutorials/" }],
    [
      ["OSI vs TCP/IP model", "What each layer does, with one protocol per layer"],
      ["TCP vs UDP", "Reliability, ordering, when to use UDP"],
      ["TCP three-way handshake and teardown"],
      ["Flow control and congestion control"],
      ["IP addressing and subnetting", "IPv4 vs IPv6, CIDR, private ranges"],
      ["DNS", "Resolution steps, record types"],
      ["HTTP and HTTPS", "Methods, status codes, headers, TLS handshake"],
      ["What happens when you type a URL", "DNS, TCP, TLS, request, response, rendering"],
      ["ARP, DHCP and NAT"],
      ["REST vs WebSockets", "Polling, long polling, server push"],
      ["Cookies, sessions and tokens"]
    ]
  ),
  group(
    "ml",
    "Machine learning fundamentals",
    "For ML and AI engineer roles. Builds on your Coursera programs",
    [
      { label: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course" },
      { label: "Your ML Specialization", url: "https://www.coursera.org/specializations/machine-learning-introduction" }
    ],
    [
      ["Bias-variance trade-off"],
      ["Overfitting and regularization", "L1, L2, dropout, early stopping"],
      ["Train, validation, test and cross-validation"],
      ["Evaluation metrics", "Precision, recall, F1, ROC-AUC, confusion matrix, RMSE"],
      ["Linear and logistic regression", "Loss functions and what the weights mean"],
      ["Gradient descent", "Batch, mini-batch, SGD, learning rate, Adam"],
      ["Decision trees, random forests and boosting"],
      ["Neural networks and backpropagation"],
      ["CNNs"],
      ["Transformers and attention", "Self-attention, positional encoding, encoder vs decoder"],
      ["Embeddings and vector search"],
      ["RAG", "Chunking, retrieval, reranking, evaluation"],
      ["Imbalanced data", "Resampling, class weights, the right metric"],
      ["Models in production", "Serving, data drift, monitoring"]
    ]
  )
];
var sql = (topic, rows) => ({
  topic,
  problems: rows.map(([s, title, difficulty]) => ({ slug: s, title, difficulty }))
});
var SQL = [
  sql("Select", [
    ["recyclable-and-low-fat-products", "Recyclable and Low Fat Products", "Easy"],
    ["find-customer-referee", "Find Customer Referee", "Easy"],
    ["big-countries", "Big Countries", "Easy"],
    ["article-views-i", "Article Views I", "Easy"],
    ["invalid-tweets", "Invalid Tweets", "Easy"]
  ]),
  sql("Basic joins", [
    ["replace-employee-id-with-the-unique-identifier", "Replace Employee ID With The Unique Identifier", "Easy"],
    ["product-sales-analysis-i", "Product Sales Analysis I", "Easy"],
    ["customer-who-visited-but-did-not-make-any-transactions", "Customer Who Visited but Did Not Make Any Transactions", "Easy"],
    ["rising-temperature", "Rising Temperature", "Easy"],
    ["average-time-of-process-per-machine", "Average Time of Process per Machine", "Easy"],
    ["employee-bonus", "Employee Bonus", "Easy"],
    ["students-and-examinations", "Students and Examinations", "Easy"],
    ["managers-with-at-least-5-direct-reports", "Managers with at Least 5 Direct Reports", "Medium"],
    ["confirmation-rate", "Confirmation Rate", "Medium"]
  ]),
  sql("Aggregate functions", [
    ["not-boring-movies", "Not Boring Movies", "Easy"],
    ["average-selling-price", "Average Selling Price", "Easy"],
    ["project-employees-i", "Project Employees I", "Easy"],
    ["percentage-of-users-attended-a-contest", "Percentage of Users Attended a Contest", "Easy"],
    ["queries-quality-and-percentage", "Queries Quality and Percentage", "Easy"],
    ["monthly-transactions-i", "Monthly Transactions I", "Medium"],
    ["immediate-food-delivery-ii", "Immediate Food Delivery II", "Medium"],
    ["game-play-analysis-iv", "Game Play Analysis IV", "Medium"]
  ]),
  sql("Sorting and grouping", [
    ["number-of-unique-subjects-taught-by-each-teacher", "Number of Unique Subjects Taught by Each Teacher", "Easy"],
    ["user-activity-for-the-past-30-days-i", "User Activity for the Past 30 Days I", "Easy"],
    ["product-sales-analysis-iii", "Product Sales Analysis III", "Medium"],
    ["classes-with-at-least-5-students", "Classes With at Least 5 Students", "Easy"],
    ["find-followers-count", "Find Followers Count", "Easy"],
    ["biggest-single-number", "Biggest Single Number", "Easy"],
    ["customers-who-bought-all-products", "Customers Who Bought All Products", "Medium"]
  ]),
  sql("Advanced select and joins", [
    ["the-number-of-employees-which-report-to-each-employee", "The Number of Employees Which Report to Each Employee", "Easy"],
    ["primary-department-for-each-employee", "Primary Department for Each Employee", "Easy"],
    ["triangle-judgement", "Triangle Judgement", "Easy"],
    ["consecutive-numbers", "Consecutive Numbers", "Medium"],
    ["product-price-at-a-given-date", "Product Price at a Given Date", "Medium"],
    ["last-person-to-fit-in-the-bus", "Last Person to Fit in the Bus", "Medium"],
    ["count-salary-categories", "Count Salary Categories", "Medium"]
  ]),
  sql("Subqueries", [
    ["employees-whose-manager-left-the-company", "Employees Whose Manager Left the Company", "Easy"],
    ["exchange-seats", "Exchange Seats", "Medium"],
    ["movie-rating", "Movie Rating", "Medium"],
    ["restaurant-growth", "Restaurant Growth", "Medium"],
    ["friend-requests-ii-who-has-the-most-friends", "Friend Requests II: Who Has the Most Friends", "Medium"],
    ["investments-in-2016", "Investments in 2016", "Medium"],
    ["department-top-three-salaries", "Department Top Three Salaries", "Hard"]
  ]),
  sql("String functions, regex and clauses", [
    ["fix-names-in-a-table", "Fix Names in a Table", "Easy"],
    ["patients-with-a-condition", "Patients With a Condition", "Easy"],
    ["delete-duplicate-emails", "Delete Duplicate Emails", "Easy"],
    ["second-highest-salary", "Second Highest Salary", "Medium"],
    ["group-sold-products-by-the-date", "Group Sold Products By The Date", "Easy"],
    ["list-the-products-ordered-in-a-period", "List the Products Ordered in a Period", "Easy"],
    ["find-users-with-valid-e-mails", "Find Users With Valid E-Mails", "Easy"]
  ])
];
var bix = (path) => `https://www.indiabix.com/${path}/`;
var APTITUDE = [
  group(
    "quant",
    "Quantitative aptitude",
    "Speed matters more than difficulty. Time yourself: about a minute a question",
    [{ label: "IndiaBix aptitude", url: bix("aptitude/questions-and-answers") }],
    [
      ["Number system", void 0, bix("aptitude/numbers")],
      ["HCF and LCM", void 0, bix("aptitude/problems-on-hcf-and-lcm")],
      ["Percentages", void 0, bix("aptitude/percentage")],
      ["Profit and loss", void 0, bix("aptitude/profit-and-loss")],
      ["Simple interest", void 0, bix("aptitude/simple-interest")],
      ["Compound interest", void 0, bix("aptitude/compound-interest")],
      ["Ratio and proportion", void 0, bix("aptitude/ratio-and-proportion")],
      ["Partnership", void 0, bix("aptitude/partnership")],
      ["Averages", void 0, bix("aptitude/average")],
      ["Mixtures and alligation", void 0, bix("aptitude/alligation-or-mixture")],
      ["Problems on ages", void 0, bix("aptitude/problems-on-ages")],
      ["Time and work", void 0, bix("aptitude/time-and-work")],
      ["Pipes and cisterns", void 0, bix("aptitude/pipes-and-cistern")],
      ["Time, speed and distance", void 0, bix("aptitude/time-and-distance")],
      ["Problems on trains", void 0, bix("aptitude/problems-on-trains")],
      ["Boats and streams", void 0, bix("aptitude/boats-and-streams")],
      ["Permutations and combinations", void 0, bix("aptitude/permutation-and-combination")],
      ["Probability", void 0, bix("aptitude/probability")],
      ["Clocks", void 0, bix("aptitude/clock")],
      ["Calendars", void 0, bix("aptitude/calendar")]
    ]
  ),
  group(
    "logical",
    "Logical reasoning",
    "Pattern spotting. Practice sets until the common patterns feel familiar",
    [
      { label: "IndiaBix logical reasoning", url: bix("logical-reasoning/questions-and-answers") },
      { label: "IndiaBix verbal reasoning", url: bix("verbal-reasoning/questions-and-answers") }
    ],
    [
      ["Number series", void 0, bix("logical-reasoning/number-series")],
      ["Letter and symbol series", void 0, bix("logical-reasoning/letter-and-symbol-series")],
      ["Analogies", void 0, bix("verbal-reasoning/analogy")],
      ["Blood relations", void 0, bix("verbal-reasoning/blood-relation-test")],
      ["Direction sense", void 0, bix("verbal-reasoning/direction-sense-test")],
      ["Seating arrangement", void 0, bix("verbal-reasoning/seating-arrangement")],
      ["Puzzles", void 0, bix("verbal-reasoning/character-puzzles")],
      ["Syllogisms", void 0, bix("verbal-reasoning/syllogism")],
      ["Logical deduction", void 0, bix("logical-reasoning/logical-deduction")],
      ["Statements and assumptions", void 0, bix("logical-reasoning/statement-and-assumption")],
      ["Data sufficiency", void 0, bix("data-sufficiency/questions-and-answers")],
      ["Data interpretation", void 0, bix("data-interpretation/questions-and-answers")]
    ]
  ),
  group(
    "verbal",
    "Verbal ability",
    "Grammar and reading speed. Reading a little English every day helps most",
    [{ label: "IndiaBix verbal ability", url: bix("verbal-ability/questions-and-answers") }],
    [
      ["Synonyms", void 0, bix("verbal-ability/synonyms")],
      ["Antonyms", void 0, bix("verbal-ability/antonyms")],
      ["Spotting errors", void 0, bix("verbal-ability/spotting-errors")],
      ["Sentence correction", void 0, bix("verbal-ability/sentence-correction")],
      ["Sentence completion", void 0, bix("verbal-ability/completing-statements")],
      ["Fill in the blanks (cloze test)", void 0, bix("verbal-ability/closet-test")],
      ["Para jumbles", void 0, bix("verbal-ability/ordering-of-sentences")],
      ["Reading comprehension", void 0, bix("verbal-ability/comprehension")],
      ["Idioms and phrases", void 0, bix("verbal-ability/idioms-and-phrases")]
    ]
  )
];
var lld = (name) => `https://github.com/ashishps1/awesome-low-level-design/blob/main/problems/${name}.md`;
var hld = (name) => `https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/${name}/README.md`;
var DESIGN = [
  group(
    "lld-basics",
    "Low-level design: principles",
    "Freshers mostly get low-level design. Learn these before the practice problems",
    [
      { label: "Awesome Low-Level Design", url: "https://github.com/ashishps1/awesome-low-level-design" },
      { label: "Design patterns (Refactoring Guru)", url: "https://refactoring.guru/design-patterns/catalog" }
    ],
    [
      ["SOLID principles", "One example of breaking and fixing each"],
      ["DRY, KISS and YAGNI"],
      ["UML class diagrams", "Association, aggregation, composition, inheritance"],
      ["Singleton pattern", void 0, "https://refactoring.guru/design-patterns/singleton"],
      ["Factory method pattern", void 0, "https://refactoring.guru/design-patterns/factory-method"],
      ["Builder pattern", void 0, "https://refactoring.guru/design-patterns/builder"],
      ["Adapter pattern", void 0, "https://refactoring.guru/design-patterns/adapter"],
      ["Decorator pattern", void 0, "https://refactoring.guru/design-patterns/decorator"],
      ["Strategy pattern", void 0, "https://refactoring.guru/design-patterns/strategy"],
      ["Observer pattern", void 0, "https://refactoring.guru/design-patterns/observer"],
      ["State pattern", void 0, "https://refactoring.guru/design-patterns/state"]
    ]
  ),
  group(
    "lld-problems",
    "Low-level design: practice",
    "Draw the classes, write the core methods in C++ or Python, then explain your choices",
    [{ label: "Problem list", url: "https://github.com/ashishps1/awesome-low-level-design" }],
    [
      ["Parking lot", void 0, lld("parking-lot")],
      ["Tic-tac-toe", void 0, lld("tic-tac-toe")],
      ["Snake and ladder", void 0, lld("snake-and-ladder")],
      ["LRU cache", "Also LeetCode 146 in your plan", lld("lru-cache")],
      ["Vending machine", void 0, lld("vending-machine")],
      ["ATM", void 0, lld("atm")],
      ["Library management system", void 0, lld("library-management-system")],
      ["Elevator system", void 0, lld("elevator-system")],
      ["Logging framework", void 0, lld("logging-framework")],
      ["Splitwise", void 0, lld("splitwise")],
      ["Movie ticket booking", void 0, lld("movie-ticket-booking-system")],
      ["Hotel management", void 0, lld("hotel-management-system")],
      ["Ride sharing (Uber)", void 0, lld("ride-sharing-service")],
      ["Online shopping", void 0, lld("online-shopping-service")],
      ["Chess", void 0, lld("chess-game")]
    ]
  ),
  group(
    "hld-basics",
    "High-level design: concepts",
    "For product companies and later rounds. Your AWS program covers many of these",
    [
      { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
      { label: "Awesome System Design", url: "https://github.com/ashishps1/awesome-system-design-resources" }
    ],
    [
      ["Vertical vs horizontal scaling"],
      ["Load balancing"],
      ["Caching", "Where to cache, eviction, cache invalidation"],
      ["CDNs"],
      ["Database replication and sharding"],
      ["SQL vs NoSQL choices"],
      ["CAP theorem and consistency models"],
      ["Consistent hashing"],
      ["Message queues and async processing"],
      ["Rate limiting"],
      ["API design", "REST resources, pagination, idempotency, versioning"],
      ["Back-of-the-envelope estimates", "Requests per second, storage, bandwidth"]
    ]
  ),
  group(
    "hld-problems",
    "High-level design: practice",
    "Clarify requirements, estimate, sketch the components, then go deep on one",
    [{ label: "Worked solutions", url: "https://github.com/donnemartin/system-design-primer#system-design-interview-questions-with-solutions" }],
    [
      ["URL shortener / Pastebin", void 0, hld("pastebin")],
      ["Twitter timeline and search", void 0, hld("twitter")],
      ["Web crawler", void 0, hld("web_crawler")],
      ["Social graph", void 0, hld("social_graph")],
      ["Search query cache", void 0, hld("query_cache")],
      ["Sales rank by category", void 0, hld("sales_rank")],
      ["Personal finance app (Mint)", void 0, hld("mint")],
      ["Scaling a web app to millions of users on AWS", void 0, hld("scaling_aws")]
    ]
  )
];
var STAGES = ["Wishlist", "Applied", "Online test", "Interviewing", "Offer", "Rejected"];
var READY = [
  { id: "ready:resume", title: "One-page resume", detail: "Projects with numbers, skills you can defend, no typos" },
  { id: "ready:github", title: "GitHub cleaned up", detail: "Pinned projects with READMEs, screenshots and how to run them" },
  { id: "ready:linkedin", title: "LinkedIn up to date", detail: "Headline, projects, the certificates you finish" },
  { id: "ready:projects", title: "Two or three projects you can explain end to end", detail: "Architecture, trade-offs, what you would change" },
  { id: "ready:pitch", title: "Intro pitch practiced out loud", detail: "From the story bank" },
  { id: "ready:mock", title: "At least one mock interview", detail: "With a friend or a free peer platform, explaining your thinking aloud" }
];
var ALL_PREP_IDS = {
  core: CORE.flatMap((g2) => g2.items.map((i) => i.id)),
  aptitude: APTITUDE.flatMap((g2) => g2.items.map((i) => i.id)),
  design: DESIGN.flatMap((g2) => g2.items.map((i) => i.id)),
  ready: READY.map((i) => i.id)
};

// src/lib/storage.ts
function emptyState() {
  return { version: 1, attempts: {}, notes: {}, pushes: [], courses: {}, extra: {}, prep: { done: {}, stories: {}, apps: [] }, prefs: { lang: "python" } };
}
var RESULTS = ["alone", "hint", "failed"];
var LANGS = ["cpp", "python"];
var isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var isISO = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
function validateState(raw) {
  if (!isObj(raw)) throw new Error("Not a Summit City backup");
  if (raw.version !== 1) throw new Error(`Unsupported backup version: ${String(raw.version)}`);
  const out = emptyState();
  if (!isObj(raw.attempts)) throw new Error("Backup has no attempts");
  for (const [id, list] of Object.entries(raw.attempts)) {
    const n = Number(id);
    if (!Number.isInteger(n) || n < 1 || n > 150) throw new Error(`Unknown problem ${id}`);
    if (!Array.isArray(list)) throw new Error(`Attempts for ${id} are not a list`);
    out.attempts[id] = list.map((a) => {
      if (!isObj(a) || !isISO(a.date) || !RESULTS.includes(a.result)) {
        throw new Error(`Bad attempt on problem ${id}`);
      }
      return {
        date: a.date,
        at: typeof a.at === "number" ? a.at : 0,
        result: a.result,
        minutes: typeof a.minutes === "number" && a.minutes >= 0 ? a.minutes : null,
        lang: LANGS.includes(a.lang) ? a.lang : "python"
      };
    });
  }
  if (isObj(raw.notes)) {
    for (const [id, note] of Object.entries(raw.notes)) if (typeof note === "string") out.notes[id] = note;
  }
  if (Array.isArray(raw.pushes)) {
    out.pushes = raw.pushes.map((p) => {
      if (!isObj(p) || typeof p.fromWeek !== "number" || !isISO(p.at)) throw new Error("Bad push entry");
      return { fromWeek: p.fromWeek, at: p.at };
    });
  }
  if (isObj(raw.courses)) {
    for (const [id, c] of Object.entries(raw.courses)) {
      if (!isObj(c)) throw new Error(`Bad course ${id}`);
      const course = {
        certificateUrl: typeof c.certificateUrl === "string" ? c.certificateUrl : "",
        done: {}
      };
      if (isObj(c.done)) {
        for (const [mid, at] of Object.entries(c.done)) {
          if (typeof mid === "string" && isISO(at)) course.done[mid] = at;
        }
      }
      out.courses[id] = course;
    }
  }
  if (isObj(raw.extra)) {
    for (const [slug2, at] of Object.entries(raw.extra)) {
      if (/^[a-z0-9-]{1,120}$/.test(slug2) && isISO(at)) out.extra[slug2] = at;
    }
  }
  if (isObj(raw.prep)) {
    const p = raw.prep;
    const str = (v, max) => typeof v === "string" ? v.slice(0, max) : "";
    if (isObj(p.done)) {
      for (const [id, at] of Object.entries(p.done)) if (id.length <= 120 && isISO(at)) out.prep.done[id] = at;
    }
    if (isObj(p.stories)) {
      for (const [id, fields] of Object.entries(p.stories)) {
        if (id.length > 60 || !isObj(fields)) continue;
        const clean = {};
        for (const [k, v] of Object.entries(fields)) if (["s", "t", "a", "r", "text"].includes(k) && typeof v === "string") clean[k] = v.slice(0, 6e3);
        out.prep.stories[id] = clean;
      }
    }
    if (Array.isArray(p.apps)) {
      out.prep.apps = p.apps.slice(0, 500).filter(isObj).map(
        (a) => ({
          id: str(a.id, 40) || Math.random().toString(36).slice(2),
          company: str(a.company, 120),
          role: str(a.role, 120),
          stage: STAGES.includes(a.stage) ? a.stage : "Wishlist",
          next: str(a.next, 200),
          date: isISO(a.date) ? a.date : "",
          link: str(a.link, 500),
          notes: str(a.notes, 6e3),
          createdAt: isISO(a.createdAt) ? a.createdAt : "1970-01-01"
        })
      );
    }
  }
  if (isObj(raw.prefs) && LANGS.includes(raw.prefs.lang)) out.prefs.lang = raw.prefs.lang;
  return out;
}

// src/data/plan.json
var plan_default = {
  title: "Jay's DSA Plan (NeetCode 150, Python)",
  weeks: [
    {
      week: 1,
      start: "2026-12-14",
      end: "2026-12-20",
      label: "Arrays & Hashing",
      topics: [
        "Arrays & Hashing"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        1,
        2,
        3
      ]
    },
    {
      week: 2,
      start: "2026-12-21",
      end: "2026-12-27",
      label: "Arrays & Hashing",
      topics: [
        "Arrays & Hashing"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        4,
        5,
        6
      ]
    },
    {
      week: 3,
      start: "2026-12-28",
      end: "2027-01-03",
      label: "Arrays & Hashing + Two Pointers",
      topics: [
        "Arrays & Hashing",
        "Two Pointers"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        7,
        8,
        9
      ]
    },
    {
      week: 4,
      start: "2027-01-04",
      end: "2027-01-10",
      label: "Two Pointers",
      topics: [
        "Two Pointers"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        10,
        11,
        12
      ]
    },
    {
      week: 5,
      start: "2027-01-11",
      end: "2027-01-17",
      label: "Sliding Window",
      topics: [
        "Sliding Window"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        13,
        14,
        15
      ]
    },
    {
      week: 6,
      start: "2027-01-18",
      end: "2027-01-24",
      label: "Sliding Window + Stack",
      topics: [
        "Sliding Window",
        "Stack"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        16,
        17,
        18
      ]
    },
    {
      week: 7,
      start: "2027-01-25",
      end: "2027-01-31",
      label: "Stack + Binary Search",
      topics: [
        "Stack",
        "Binary Search"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        19,
        20,
        21
      ]
    },
    {
      week: 8,
      start: "2027-02-01",
      end: "2027-02-07",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 1,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 9,
      start: "2027-02-08",
      end: "2027-02-14",
      label: "Binary Search",
      topics: [
        "Binary Search"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        22,
        23,
        24
      ]
    },
    {
      week: 10,
      start: "2027-02-15",
      end: "2027-02-21",
      label: "Binary Search + Linked List",
      topics: [
        "Binary Search",
        "Linked List"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        25,
        26,
        27
      ]
    },
    {
      week: 11,
      start: "2027-02-22",
      end: "2027-02-28",
      label: "Linked List",
      topics: [
        "Linked List"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        28,
        29,
        30
      ]
    },
    {
      week: 12,
      start: "2027-03-01",
      end: "2027-03-07",
      label: "Linked List + Trees",
      topics: [
        "Linked List",
        "Trees"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        31,
        32,
        33
      ]
    },
    {
      week: 13,
      start: "2027-03-08",
      end: "2027-03-14",
      label: "Trees",
      topics: [
        "Trees"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        34,
        35,
        36
      ]
    },
    {
      week: 14,
      start: "2027-03-15",
      end: "2027-03-21",
      label: "Trees",
      topics: [
        "Trees"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        37,
        38,
        39
      ]
    },
    {
      week: 15,
      start: "2027-03-22",
      end: "2027-03-28",
      label: "Trees",
      topics: [
        "Trees"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        40,
        41,
        42
      ]
    },
    {
      week: 16,
      start: "2027-03-29",
      end: "2027-04-04",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 1,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 17,
      start: "2027-04-05",
      end: "2027-04-11",
      label: "Trees + Heap / Priority Queue",
      topics: [
        "Trees",
        "Heap / Priority Queue"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        43,
        44,
        45
      ]
    },
    {
      week: 18,
      start: "2027-04-12",
      end: "2027-04-18",
      label: "Heap / Priority Queue",
      topics: [
        "Heap / Priority Queue"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        46,
        47,
        48
      ]
    },
    {
      week: 19,
      start: "2027-04-19",
      end: "2027-04-25",
      label: "Backtracking",
      topics: [
        "Backtracking"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        49,
        50,
        51
      ]
    },
    {
      week: 20,
      start: "2027-04-26",
      end: "2027-05-02",
      label: "Backtracking + Tries + Graphs",
      topics: [
        "Backtracking",
        "Tries",
        "Graphs"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        52,
        53,
        54
      ]
    },
    {
      week: 21,
      start: "2027-05-03",
      end: "2027-05-09",
      label: "Graphs",
      topics: [
        "Graphs"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        55,
        56,
        57
      ]
    },
    {
      week: 22,
      start: "2027-05-10",
      end: "2027-05-16",
      label: "Graphs",
      topics: [
        "Graphs"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        58,
        59,
        60
      ]
    },
    {
      week: 23,
      start: "2027-05-17",
      end: "2027-05-23",
      label: "1-D DP",
      topics: [
        "1-D DP"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        61,
        62,
        63
      ]
    },
    {
      week: 24,
      start: "2027-05-24",
      end: "2027-05-30",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 1,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 25,
      start: "2027-05-31",
      end: "2027-06-06",
      label: "1-D DP",
      topics: [
        "1-D DP"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        64,
        65,
        66
      ]
    },
    {
      week: 26,
      start: "2027-06-07",
      end: "2027-06-13",
      label: "1-D DP + 2-D DP",
      topics: [
        "1-D DP",
        "2-D DP"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        67,
        68,
        69
      ]
    },
    {
      week: 27,
      start: "2027-06-14",
      end: "2027-06-20",
      label: "Greedy + Intervals",
      topics: [
        "Greedy",
        "Intervals"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        70,
        71,
        72
      ]
    },
    {
      week: 28,
      start: "2027-06-21",
      end: "2027-06-27",
      label: "Intervals",
      topics: [
        "Intervals"
      ],
      revision: false,
      phase: 1,
      tasks: [],
      problemIds: [
        73,
        74
      ]
    },
    {
      week: 29,
      start: "2027-06-28",
      end: "2027-07-04",
      label: "Arrays & Hashing + Two Pointers + Sliding Window",
      topics: [
        "Arrays & Hashing",
        "Two Pointers",
        "Sliding Window"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        75,
        76,
        77
      ]
    },
    {
      week: 30,
      start: "2027-07-05",
      end: "2027-07-11",
      label: "Sliding Window + Stack",
      topics: [
        "Sliding Window",
        "Stack"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        78,
        79,
        80
      ]
    },
    {
      week: 31,
      start: "2027-07-12",
      end: "2027-07-18",
      label: "Stack + Binary Search",
      topics: [
        "Stack",
        "Binary Search"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        81,
        82,
        83
      ]
    },
    {
      week: 32,
      start: "2027-07-19",
      end: "2027-07-25",
      label: "Linked List",
      topics: [
        "Linked List"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        84,
        85,
        86
      ]
    },
    {
      week: 33,
      start: "2027-07-26",
      end: "2027-08-01",
      label: "Linked List + Trees",
      topics: [
        "Linked List",
        "Trees"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        87,
        88,
        89
      ]
    },
    {
      week: 34,
      start: "2027-08-02",
      end: "2027-08-08",
      label: "Trees + Heap / Priority Queue",
      topics: [
        "Trees",
        "Heap / Priority Queue"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        90,
        91,
        92
      ]
    },
    {
      week: 35,
      start: "2027-08-09",
      end: "2027-08-15",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 2,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 36,
      start: "2027-08-16",
      end: "2027-08-22",
      label: "Heap / Priority Queue + Backtracking",
      topics: [
        "Heap / Priority Queue",
        "Backtracking"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        93,
        94,
        95
      ]
    },
    {
      week: 37,
      start: "2027-08-23",
      end: "2027-08-29",
      label: "Backtracking",
      topics: [
        "Backtracking"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        96,
        97,
        98
      ]
    },
    {
      week: 38,
      start: "2027-08-30",
      end: "2027-09-05",
      label: "Tries + Graphs",
      topics: [
        "Tries",
        "Graphs"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        99,
        100,
        101
      ]
    },
    {
      week: 39,
      start: "2027-09-06",
      end: "2027-09-12",
      label: "Graphs",
      topics: [
        "Graphs"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        102,
        103,
        104
      ]
    },
    {
      week: 40,
      start: "2027-09-13",
      end: "2027-09-19",
      label: "Graphs + Advanced Graphs",
      topics: [
        "Graphs",
        "Advanced Graphs"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        105,
        106,
        107
      ]
    },
    {
      week: 41,
      start: "2027-09-20",
      end: "2027-09-26",
      label: "Advanced Graphs",
      topics: [
        "Advanced Graphs"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        108,
        109,
        110
      ]
    },
    {
      week: 42,
      start: "2027-09-27",
      end: "2027-10-03",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 2,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 43,
      start: "2027-10-04",
      end: "2027-10-10",
      label: "Advanced Graphs + 1-D DP",
      topics: [
        "Advanced Graphs",
        "1-D DP"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        111,
        112,
        113
      ]
    },
    {
      week: 44,
      start: "2027-10-11",
      end: "2027-10-17",
      label: "1-D DP",
      topics: [
        "1-D DP"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        114,
        115,
        116
      ]
    },
    {
      week: 45,
      start: "2027-10-18",
      end: "2027-10-24",
      label: "1-D DP + 2-D DP",
      topics: [
        "1-D DP",
        "2-D DP"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        117,
        118,
        119
      ]
    },
    {
      week: 46,
      start: "2027-10-25",
      end: "2027-10-31",
      label: "2-D DP",
      topics: [
        "2-D DP"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        120,
        121,
        122
      ]
    },
    {
      week: 47,
      start: "2027-11-01",
      end: "2027-11-07",
      label: "2-D DP",
      topics: [
        "2-D DP"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        123,
        124,
        125
      ]
    },
    {
      week: 48,
      start: "2027-11-08",
      end: "2027-11-14",
      label: "2-D DP + Greedy",
      topics: [
        "2-D DP",
        "Greedy"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        126,
        127,
        128
      ]
    },
    {
      week: 49,
      start: "2027-11-15",
      end: "2027-11-21",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 2,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 50,
      start: "2027-11-22",
      end: "2027-11-28",
      label: "Greedy",
      topics: [
        "Greedy"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        129,
        130,
        131
      ]
    },
    {
      week: 51,
      start: "2027-11-29",
      end: "2027-12-05",
      label: "Greedy + Intervals",
      topics: [
        "Greedy",
        "Intervals"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        132,
        133,
        134
      ]
    },
    {
      week: 52,
      start: "2027-12-06",
      end: "2027-12-12",
      label: "Intervals + Math & Geometry",
      topics: [
        "Intervals",
        "Math & Geometry"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        135,
        136,
        137
      ]
    },
    {
      week: 53,
      start: "2027-12-13",
      end: "2027-12-19",
      label: "Math & Geometry",
      topics: [
        "Math & Geometry"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        138,
        139,
        140
      ]
    },
    {
      week: 54,
      start: "2027-12-20",
      end: "2027-12-26",
      label: "Math & Geometry",
      topics: [
        "Math & Geometry"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        141,
        142,
        143
      ]
    },
    {
      week: 55,
      start: "2027-12-27",
      end: "2028-01-02",
      label: "Bit Manipulation",
      topics: [
        "Bit Manipulation"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        144,
        145,
        146
      ]
    },
    {
      week: 56,
      start: "2028-01-03",
      end: "2028-01-09",
      label: "Revision (no new problems)",
      topics: [],
      revision: true,
      phase: 2,
      tasks: [
        "Redo every problem marked failed or hinted",
        "Re-solve 3 random solved problems, 25 min timer"
      ],
      problemIds: []
    },
    {
      week: 57,
      start: "2028-01-10",
      end: "2028-01-16",
      label: "Bit Manipulation",
      topics: [
        "Bit Manipulation"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        147,
        148,
        149
      ]
    },
    {
      week: 58,
      start: "2028-01-17",
      end: "2028-01-23",
      label: "Bit Manipulation",
      topics: [
        "Bit Manipulation"
      ],
      revision: false,
      phase: 2,
      tasks: [],
      problemIds: [
        150
      ]
    }
  ],
  problems: [
    {
      id: 1,
      name: "Contains Duplicate",
      link: "https://leetcode.com/problems/contains-duplicate/",
      difficulty: "Easy",
      topic: "Arrays & Hashing",
      week: 1,
      day: "Mon",
      phase: 1
    },
    {
      id: 2,
      name: "Valid Anagram",
      link: "https://leetcode.com/problems/valid-anagram/",
      difficulty: "Easy",
      topic: "Arrays & Hashing",
      week: 1,
      day: "Wed",
      phase: 1
    },
    {
      id: 3,
      name: "Two Sum",
      link: "https://leetcode.com/problems/two-sum/",
      difficulty: "Easy",
      topic: "Arrays & Hashing",
      week: 1,
      day: "Fri",
      phase: 1
    },
    {
      id: 4,
      name: "Group Anagrams",
      link: "https://leetcode.com/problems/group-anagrams/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 2,
      day: "Mon",
      phase: 1
    },
    {
      id: 5,
      name: "Top K Frequent Elements",
      link: "https://leetcode.com/problems/top-k-frequent-elements/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 2,
      day: "Wed",
      phase: 1
    },
    {
      id: 6,
      name: "Product of Array Except Self",
      link: "https://leetcode.com/problems/product-of-array-except-self/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 2,
      day: "Fri",
      phase: 1
    },
    {
      id: 7,
      name: "Valid Sudoku",
      link: "https://leetcode.com/problems/valid-sudoku/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 3,
      day: "Mon",
      phase: 1
    },
    {
      id: 8,
      name: "Longest Consecutive Sequence",
      link: "https://leetcode.com/problems/longest-consecutive-sequence/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 3,
      day: "Wed",
      phase: 1
    },
    {
      id: 9,
      name: "Valid Palindrome",
      link: "https://leetcode.com/problems/valid-palindrome/",
      difficulty: "Easy",
      topic: "Two Pointers",
      week: 3,
      day: "Fri",
      phase: 1
    },
    {
      id: 10,
      name: "Two Sum II - Input Array Is Sorted",
      link: "https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/",
      difficulty: "Medium",
      topic: "Two Pointers",
      week: 4,
      day: "Mon",
      phase: 1
    },
    {
      id: 11,
      name: "3Sum",
      link: "https://leetcode.com/problems/3sum/",
      difficulty: "Medium",
      topic: "Two Pointers",
      week: 4,
      day: "Wed",
      phase: 1
    },
    {
      id: 12,
      name: "Container With Most Water",
      link: "https://leetcode.com/problems/container-with-most-water/",
      difficulty: "Medium",
      topic: "Two Pointers",
      week: 4,
      day: "Fri",
      phase: 1
    },
    {
      id: 13,
      name: "Best Time to Buy and Sell Stock",
      link: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
      difficulty: "Easy",
      topic: "Sliding Window",
      week: 5,
      day: "Mon",
      phase: 1
    },
    {
      id: 14,
      name: "Longest Substring Without Repeating Characters",
      link: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
      difficulty: "Medium",
      topic: "Sliding Window",
      week: 5,
      day: "Wed",
      phase: 1
    },
    {
      id: 15,
      name: "Longest Repeating Character Replacement",
      link: "https://leetcode.com/problems/longest-repeating-character-replacement/",
      difficulty: "Medium",
      topic: "Sliding Window",
      week: 5,
      day: "Fri",
      phase: 1
    },
    {
      id: 16,
      name: "Permutation in String",
      link: "https://leetcode.com/problems/permutation-in-string/",
      difficulty: "Medium",
      topic: "Sliding Window",
      week: 6,
      day: "Mon",
      phase: 1
    },
    {
      id: 17,
      name: "Valid Parentheses",
      link: "https://leetcode.com/problems/valid-parentheses/",
      difficulty: "Easy",
      topic: "Stack",
      week: 6,
      day: "Wed",
      phase: 1
    },
    {
      id: 18,
      name: "Min Stack",
      link: "https://leetcode.com/problems/min-stack/",
      difficulty: "Medium",
      topic: "Stack",
      week: 6,
      day: "Fri",
      phase: 1
    },
    {
      id: 19,
      name: "Evaluate Reverse Polish Notation",
      link: "https://leetcode.com/problems/evaluate-reverse-polish-notation/",
      difficulty: "Medium",
      topic: "Stack",
      week: 7,
      day: "Mon",
      phase: 1
    },
    {
      id: 20,
      name: "Daily Temperatures",
      link: "https://leetcode.com/problems/daily-temperatures/",
      difficulty: "Medium",
      topic: "Stack",
      week: 7,
      day: "Wed",
      phase: 1
    },
    {
      id: 21,
      name: "Binary Search",
      link: "https://leetcode.com/problems/binary-search/",
      difficulty: "Easy",
      topic: "Binary Search",
      week: 7,
      day: "Fri",
      phase: 1
    },
    {
      id: 22,
      name: "Search a 2D Matrix",
      link: "https://leetcode.com/problems/search-a-2d-matrix/",
      difficulty: "Medium",
      topic: "Binary Search",
      week: 9,
      day: "Mon",
      phase: 1
    },
    {
      id: 23,
      name: "Koko Eating Bananas",
      link: "https://leetcode.com/problems/koko-eating-bananas/",
      difficulty: "Medium",
      topic: "Binary Search",
      week: 9,
      day: "Wed",
      phase: 1
    },
    {
      id: 24,
      name: "Find Minimum in Rotated Sorted Array",
      link: "https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/",
      difficulty: "Medium",
      topic: "Binary Search",
      week: 9,
      day: "Fri",
      phase: 1
    },
    {
      id: 25,
      name: "Search in Rotated Sorted Array",
      link: "https://leetcode.com/problems/search-in-rotated-sorted-array/",
      difficulty: "Medium",
      topic: "Binary Search",
      week: 10,
      day: "Mon",
      phase: 1
    },
    {
      id: 26,
      name: "Reverse Linked List",
      link: "https://leetcode.com/problems/reverse-linked-list/",
      difficulty: "Easy",
      topic: "Linked List",
      week: 10,
      day: "Wed",
      phase: 1
    },
    {
      id: 27,
      name: "Merge Two Sorted Lists",
      link: "https://leetcode.com/problems/merge-two-sorted-lists/",
      difficulty: "Easy",
      topic: "Linked List",
      week: 10,
      day: "Fri",
      phase: 1
    },
    {
      id: 28,
      name: "Linked List Cycle",
      link: "https://leetcode.com/problems/linked-list-cycle/",
      difficulty: "Easy",
      topic: "Linked List",
      week: 11,
      day: "Mon",
      phase: 1
    },
    {
      id: 29,
      name: "Reorder List",
      link: "https://leetcode.com/problems/reorder-list/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 11,
      day: "Wed",
      phase: 1
    },
    {
      id: 30,
      name: "Remove Nth Node From End of List",
      link: "https://leetcode.com/problems/remove-nth-node-from-end-of-list/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 11,
      day: "Fri",
      phase: 1
    },
    {
      id: 31,
      name: "Add Two Numbers",
      link: "https://leetcode.com/problems/add-two-numbers/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 12,
      day: "Mon",
      phase: 1
    },
    {
      id: 32,
      name: "LRU Cache",
      link: "https://leetcode.com/problems/lru-cache/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 12,
      day: "Wed",
      phase: 1
    },
    {
      id: 33,
      name: "Invert Binary Tree",
      link: "https://leetcode.com/problems/invert-binary-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 12,
      day: "Fri",
      phase: 1
    },
    {
      id: 34,
      name: "Maximum Depth of Binary Tree",
      link: "https://leetcode.com/problems/maximum-depth-of-binary-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 13,
      day: "Mon",
      phase: 1
    },
    {
      id: 35,
      name: "Diameter of Binary Tree",
      link: "https://leetcode.com/problems/diameter-of-binary-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 13,
      day: "Wed",
      phase: 1
    },
    {
      id: 36,
      name: "Balanced Binary Tree",
      link: "https://leetcode.com/problems/balanced-binary-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 13,
      day: "Fri",
      phase: 1
    },
    {
      id: 37,
      name: "Same Tree",
      link: "https://leetcode.com/problems/same-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 14,
      day: "Mon",
      phase: 1
    },
    {
      id: 38,
      name: "Subtree of Another Tree",
      link: "https://leetcode.com/problems/subtree-of-another-tree/",
      difficulty: "Easy",
      topic: "Trees",
      week: 14,
      day: "Wed",
      phase: 1
    },
    {
      id: 39,
      name: "Lowest Common Ancestor of a Binary Search Tree",
      link: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/",
      difficulty: "Medium",
      topic: "Trees",
      week: 14,
      day: "Fri",
      phase: 1
    },
    {
      id: 40,
      name: "Binary Tree Level Order Traversal",
      link: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
      difficulty: "Medium",
      topic: "Trees",
      week: 15,
      day: "Mon",
      phase: 1
    },
    {
      id: 41,
      name: "Binary Tree Right Side View",
      link: "https://leetcode.com/problems/binary-tree-right-side-view/",
      difficulty: "Medium",
      topic: "Trees",
      week: 15,
      day: "Wed",
      phase: 1
    },
    {
      id: 42,
      name: "Count Good Nodes in Binary Tree",
      link: "https://leetcode.com/problems/count-good-nodes-in-binary-tree/",
      difficulty: "Medium",
      topic: "Trees",
      week: 15,
      day: "Fri",
      phase: 1
    },
    {
      id: 43,
      name: "Validate Binary Search Tree",
      link: "https://leetcode.com/problems/validate-binary-search-tree/",
      difficulty: "Medium",
      topic: "Trees",
      week: 17,
      day: "Mon",
      phase: 1
    },
    {
      id: 44,
      name: "Kth Smallest Element in a BST",
      link: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/",
      difficulty: "Medium",
      topic: "Trees",
      week: 17,
      day: "Wed",
      phase: 1
    },
    {
      id: 45,
      name: "Kth Largest Element in a Stream",
      link: "https://leetcode.com/problems/kth-largest-element-in-a-stream/",
      difficulty: "Easy",
      topic: "Heap / Priority Queue",
      week: 17,
      day: "Fri",
      phase: 1
    },
    {
      id: 46,
      name: "Last Stone Weight",
      link: "https://leetcode.com/problems/last-stone-weight/",
      difficulty: "Easy",
      topic: "Heap / Priority Queue",
      week: 18,
      day: "Mon",
      phase: 1
    },
    {
      id: 47,
      name: "K Closest Points to Origin",
      link: "https://leetcode.com/problems/k-closest-points-to-origin/",
      difficulty: "Medium",
      topic: "Heap / Priority Queue",
      week: 18,
      day: "Wed",
      phase: 1
    },
    {
      id: 48,
      name: "Kth Largest Element in an Array",
      link: "https://leetcode.com/problems/kth-largest-element-in-an-array/",
      difficulty: "Medium",
      topic: "Heap / Priority Queue",
      week: 18,
      day: "Fri",
      phase: 1
    },
    {
      id: 49,
      name: "Subsets",
      link: "https://leetcode.com/problems/subsets/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 19,
      day: "Mon",
      phase: 1
    },
    {
      id: 50,
      name: "Combination Sum",
      link: "https://leetcode.com/problems/combination-sum/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 19,
      day: "Wed",
      phase: 1
    },
    {
      id: 51,
      name: "Permutations",
      link: "https://leetcode.com/problems/permutations/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 19,
      day: "Fri",
      phase: 1
    },
    {
      id: 52,
      name: "Word Search",
      link: "https://leetcode.com/problems/word-search/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 20,
      day: "Mon",
      phase: 1
    },
    {
      id: 53,
      name: "Implement Trie (Prefix Tree)",
      link: "https://leetcode.com/problems/implement-trie-prefix-tree/",
      difficulty: "Medium",
      topic: "Tries",
      week: 20,
      day: "Wed",
      phase: 1
    },
    {
      id: 54,
      name: "Number of Islands",
      link: "https://leetcode.com/problems/number-of-islands/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 20,
      day: "Fri",
      phase: 1
    },
    {
      id: 55,
      name: "Max Area of Island",
      link: "https://leetcode.com/problems/max-area-of-island/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 21,
      day: "Mon",
      phase: 1
    },
    {
      id: 56,
      name: "Clone Graph",
      link: "https://leetcode.com/problems/clone-graph/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 21,
      day: "Wed",
      phase: 1
    },
    {
      id: 57,
      name: "Rotting Oranges",
      link: "https://leetcode.com/problems/rotting-oranges/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 21,
      day: "Fri",
      phase: 1
    },
    {
      id: 58,
      name: "Pacific Atlantic Water Flow",
      link: "https://leetcode.com/problems/pacific-atlantic-water-flow/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 22,
      day: "Mon",
      phase: 1
    },
    {
      id: 59,
      name: "Course Schedule",
      link: "https://leetcode.com/problems/course-schedule/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 22,
      day: "Wed",
      phase: 1
    },
    {
      id: 60,
      name: "Course Schedule II",
      link: "https://leetcode.com/problems/course-schedule-ii/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 22,
      day: "Fri",
      phase: 1
    },
    {
      id: 61,
      name: "Climbing Stairs",
      link: "https://leetcode.com/problems/climbing-stairs/",
      difficulty: "Easy",
      topic: "1-D DP",
      week: 23,
      day: "Mon",
      phase: 1
    },
    {
      id: 62,
      name: "Min Cost Climbing Stairs",
      link: "https://leetcode.com/problems/min-cost-climbing-stairs/",
      difficulty: "Easy",
      topic: "1-D DP",
      week: 23,
      day: "Wed",
      phase: 1
    },
    {
      id: 63,
      name: "House Robber",
      link: "https://leetcode.com/problems/house-robber/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 23,
      day: "Fri",
      phase: 1
    },
    {
      id: 64,
      name: "House Robber II",
      link: "https://leetcode.com/problems/house-robber-ii/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 25,
      day: "Mon",
      phase: 1
    },
    {
      id: 65,
      name: "Coin Change",
      link: "https://leetcode.com/problems/coin-change/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 25,
      day: "Wed",
      phase: 1
    },
    {
      id: 66,
      name: "Word Break",
      link: "https://leetcode.com/problems/word-break/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 25,
      day: "Fri",
      phase: 1
    },
    {
      id: 67,
      name: "Longest Increasing Subsequence",
      link: "https://leetcode.com/problems/longest-increasing-subsequence/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 26,
      day: "Mon",
      phase: 1
    },
    {
      id: 68,
      name: "Unique Paths",
      link: "https://leetcode.com/problems/unique-paths/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 26,
      day: "Wed",
      phase: 1
    },
    {
      id: 69,
      name: "Longest Common Subsequence",
      link: "https://leetcode.com/problems/longest-common-subsequence/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 26,
      day: "Fri",
      phase: 1
    },
    {
      id: 70,
      name: "Maximum Subarray",
      link: "https://leetcode.com/problems/maximum-subarray/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 27,
      day: "Mon",
      phase: 1
    },
    {
      id: 71,
      name: "Jump Game",
      link: "https://leetcode.com/problems/jump-game/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 27,
      day: "Wed",
      phase: 1
    },
    {
      id: 72,
      name: "Insert Interval",
      link: "https://leetcode.com/problems/insert-interval/",
      difficulty: "Medium",
      topic: "Intervals",
      week: 27,
      day: "Fri",
      phase: 1
    },
    {
      id: 73,
      name: "Merge Intervals",
      link: "https://leetcode.com/problems/merge-intervals/",
      difficulty: "Medium",
      topic: "Intervals",
      week: 28,
      day: "Mon",
      phase: 1
    },
    {
      id: 74,
      name: "Non-overlapping Intervals",
      link: "https://leetcode.com/problems/non-overlapping-intervals/",
      difficulty: "Medium",
      topic: "Intervals",
      week: 28,
      day: "Wed",
      phase: 1
    },
    {
      id: 75,
      name: "Encode and Decode TinyURL",
      link: "https://leetcode.com/problems/encode-and-decode-tinyurl/",
      difficulty: "Medium",
      topic: "Arrays & Hashing",
      week: 29,
      day: "Mon",
      phase: 2
    },
    {
      id: 76,
      name: "Trapping Rain Water",
      link: "https://leetcode.com/problems/trapping-rain-water/",
      difficulty: "Hard",
      topic: "Two Pointers",
      week: 29,
      day: "Wed",
      phase: 2
    },
    {
      id: 77,
      name: "Minimum Window Substring",
      link: "https://leetcode.com/problems/minimum-window-substring/",
      difficulty: "Hard",
      topic: "Sliding Window",
      week: 29,
      day: "Fri",
      phase: 2
    },
    {
      id: 78,
      name: "Sliding Window Maximum",
      link: "https://leetcode.com/problems/sliding-window-maximum/",
      difficulty: "Hard",
      topic: "Sliding Window",
      week: 30,
      day: "Mon",
      phase: 2
    },
    {
      id: 79,
      name: "Generate Parentheses",
      link: "https://leetcode.com/problems/generate-parentheses/",
      difficulty: "Medium",
      topic: "Stack",
      week: 30,
      day: "Wed",
      phase: 2
    },
    {
      id: 80,
      name: "Car Fleet",
      link: "https://leetcode.com/problems/car-fleet/",
      difficulty: "Medium",
      topic: "Stack",
      week: 30,
      day: "Fri",
      phase: 2
    },
    {
      id: 81,
      name: "Largest Rectangle in Histogram",
      link: "https://leetcode.com/problems/largest-rectangle-in-histogram/",
      difficulty: "Hard",
      topic: "Stack",
      week: 31,
      day: "Mon",
      phase: 2
    },
    {
      id: 82,
      name: "Time Based Key-Value Store",
      link: "https://leetcode.com/problems/time-based-key-value-store/",
      difficulty: "Medium",
      topic: "Binary Search",
      week: 31,
      day: "Wed",
      phase: 2
    },
    {
      id: 83,
      name: "Median of Two Sorted Arrays",
      link: "https://leetcode.com/problems/median-of-two-sorted-arrays/",
      difficulty: "Hard",
      topic: "Binary Search",
      week: 31,
      day: "Fri",
      phase: 2
    },
    {
      id: 84,
      name: "Copy List with Random Pointer",
      link: "https://leetcode.com/problems/copy-list-with-random-pointer/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 32,
      day: "Mon",
      phase: 2
    },
    {
      id: 85,
      name: "Find the Duplicate Number",
      link: "https://leetcode.com/problems/find-the-duplicate-number/",
      difficulty: "Medium",
      topic: "Linked List",
      week: 32,
      day: "Wed",
      phase: 2
    },
    {
      id: 86,
      name: "Merge k Sorted Lists",
      link: "https://leetcode.com/problems/merge-k-sorted-lists/",
      difficulty: "Hard",
      topic: "Linked List",
      week: 32,
      day: "Fri",
      phase: 2
    },
    {
      id: 87,
      name: "Reverse Nodes in k-Group",
      link: "https://leetcode.com/problems/reverse-nodes-in-k-group/",
      difficulty: "Hard",
      topic: "Linked List",
      week: 33,
      day: "Mon",
      phase: 2
    },
    {
      id: 88,
      name: "Construct Binary Tree from Preorder and Inorder Traversal",
      link: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
      difficulty: "Medium",
      topic: "Trees",
      week: 33,
      day: "Wed",
      phase: 2
    },
    {
      id: 89,
      name: "Binary Tree Maximum Path Sum",
      link: "https://leetcode.com/problems/binary-tree-maximum-path-sum/",
      difficulty: "Hard",
      topic: "Trees",
      week: 33,
      day: "Fri",
      phase: 2
    },
    {
      id: 90,
      name: "Serialize and Deserialize Binary Tree",
      link: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/",
      difficulty: "Hard",
      topic: "Trees",
      week: 34,
      day: "Mon",
      phase: 2
    },
    {
      id: 91,
      name: "Task Scheduler",
      link: "https://leetcode.com/problems/task-scheduler/",
      difficulty: "Medium",
      topic: "Heap / Priority Queue",
      week: 34,
      day: "Wed",
      phase: 2
    },
    {
      id: 92,
      name: "Design Twitter",
      link: "https://leetcode.com/problems/design-twitter/",
      difficulty: "Medium",
      topic: "Heap / Priority Queue",
      week: 34,
      day: "Fri",
      phase: 2
    },
    {
      id: 93,
      name: "Find Median from Data Stream",
      link: "https://leetcode.com/problems/find-median-from-data-stream/",
      difficulty: "Hard",
      topic: "Heap / Priority Queue",
      week: 36,
      day: "Mon",
      phase: 2
    },
    {
      id: 94,
      name: "Subsets II",
      link: "https://leetcode.com/problems/subsets-ii/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 36,
      day: "Wed",
      phase: 2
    },
    {
      id: 95,
      name: "Combination Sum II",
      link: "https://leetcode.com/problems/combination-sum-ii/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 36,
      day: "Fri",
      phase: 2
    },
    {
      id: 96,
      name: "Palindrome Partitioning",
      link: "https://leetcode.com/problems/palindrome-partitioning/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 37,
      day: "Mon",
      phase: 2
    },
    {
      id: 97,
      name: "Letter Combinations of a Phone Number",
      link: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
      difficulty: "Medium",
      topic: "Backtracking",
      week: 37,
      day: "Wed",
      phase: 2
    },
    {
      id: 98,
      name: "N-Queens",
      link: "https://leetcode.com/problems/n-queens/",
      difficulty: "Hard",
      topic: "Backtracking",
      week: 37,
      day: "Fri",
      phase: 2
    },
    {
      id: 99,
      name: "Design Add and Search Words Data Structure",
      link: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
      difficulty: "Medium",
      topic: "Tries",
      week: 38,
      day: "Mon",
      phase: 2
    },
    {
      id: 100,
      name: "Word Search II",
      link: "https://leetcode.com/problems/word-search-ii/",
      difficulty: "Hard",
      topic: "Tries",
      week: 38,
      day: "Wed",
      phase: 2
    },
    {
      id: 101,
      name: "01 Matrix",
      link: "https://leetcode.com/problems/01-matrix/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 38,
      day: "Fri",
      phase: 2
    },
    {
      id: 102,
      name: "Surrounded Regions",
      link: "https://leetcode.com/problems/surrounded-regions/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 39,
      day: "Mon",
      phase: 2
    },
    {
      id: 103,
      name: "Find if Path Exists in Graph",
      link: "https://leetcode.com/problems/find-if-path-exists-in-graph/",
      difficulty: "Easy",
      topic: "Graphs",
      week: 39,
      day: "Wed",
      phase: 2
    },
    {
      id: 104,
      name: "Number of Provinces",
      link: "https://leetcode.com/problems/number-of-provinces/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 39,
      day: "Fri",
      phase: 2
    },
    {
      id: 105,
      name: "Redundant Connection",
      link: "https://leetcode.com/problems/redundant-connection/",
      difficulty: "Medium",
      topic: "Graphs",
      week: 40,
      day: "Mon",
      phase: 2
    },
    {
      id: 106,
      name: "Word Ladder",
      link: "https://leetcode.com/problems/word-ladder/",
      difficulty: "Hard",
      topic: "Advanced Graphs",
      week: 40,
      day: "Wed",
      phase: 2
    },
    {
      id: 107,
      name: "Reconstruct Itinerary",
      link: "https://leetcode.com/problems/reconstruct-itinerary/",
      difficulty: "Hard",
      topic: "Advanced Graphs",
      week: 40,
      day: "Fri",
      phase: 2
    },
    {
      id: 108,
      name: "Min Cost to Connect All Points",
      link: "https://leetcode.com/problems/min-cost-to-connect-all-points/",
      difficulty: "Medium",
      topic: "Advanced Graphs",
      week: 41,
      day: "Mon",
      phase: 2
    },
    {
      id: 109,
      name: "Network Delay Time",
      link: "https://leetcode.com/problems/network-delay-time/",
      difficulty: "Medium",
      topic: "Advanced Graphs",
      week: 41,
      day: "Wed",
      phase: 2
    },
    {
      id: 110,
      name: "Swim in Rising Water",
      link: "https://leetcode.com/problems/swim-in-rising-water/",
      difficulty: "Hard",
      topic: "Advanced Graphs",
      week: 41,
      day: "Fri",
      phase: 2
    },
    {
      id: 111,
      name: "Find All Possible Recipes from Given Supplies",
      link: "https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/",
      difficulty: "Medium",
      topic: "Advanced Graphs",
      week: 43,
      day: "Mon",
      phase: 2
    },
    {
      id: 112,
      name: "Cheapest Flights Within K Stops",
      link: "https://leetcode.com/problems/cheapest-flights-within-k-stops/",
      difficulty: "Medium",
      topic: "Advanced Graphs",
      week: 43,
      day: "Wed",
      phase: 2
    },
    {
      id: 113,
      name: "Longest Palindromic Substring",
      link: "https://leetcode.com/problems/longest-palindromic-substring/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 43,
      day: "Fri",
      phase: 2
    },
    {
      id: 114,
      name: "Palindromic Substrings",
      link: "https://leetcode.com/problems/palindromic-substrings/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 44,
      day: "Mon",
      phase: 2
    },
    {
      id: 115,
      name: "Decode Ways",
      link: "https://leetcode.com/problems/decode-ways/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 44,
      day: "Wed",
      phase: 2
    },
    {
      id: 116,
      name: "Maximum Product Subarray",
      link: "https://leetcode.com/problems/maximum-product-subarray/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 44,
      day: "Fri",
      phase: 2
    },
    {
      id: 117,
      name: "Partition Equal Subset Sum",
      link: "https://leetcode.com/problems/partition-equal-subset-sum/",
      difficulty: "Medium",
      topic: "1-D DP",
      week: 45,
      day: "Mon",
      phase: 2
    },
    {
      id: 118,
      name: "Best Time to Buy and Sell Stock with Cooldown",
      link: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 45,
      day: "Wed",
      phase: 2
    },
    {
      id: 119,
      name: "Coin Change II",
      link: "https://leetcode.com/problems/coin-change-ii/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 45,
      day: "Fri",
      phase: 2
    },
    {
      id: 120,
      name: "Target Sum",
      link: "https://leetcode.com/problems/target-sum/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 46,
      day: "Mon",
      phase: 2
    },
    {
      id: 121,
      name: "Interleaving String",
      link: "https://leetcode.com/problems/interleaving-string/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 46,
      day: "Wed",
      phase: 2
    },
    {
      id: 122,
      name: "Longest Increasing Path in a Matrix",
      link: "https://leetcode.com/problems/longest-increasing-path-in-a-matrix/",
      difficulty: "Hard",
      topic: "2-D DP",
      week: 46,
      day: "Fri",
      phase: 2
    },
    {
      id: 123,
      name: "Distinct Subsequences",
      link: "https://leetcode.com/problems/distinct-subsequences/",
      difficulty: "Hard",
      topic: "2-D DP",
      week: 47,
      day: "Mon",
      phase: 2
    },
    {
      id: 124,
      name: "Edit Distance",
      link: "https://leetcode.com/problems/edit-distance/",
      difficulty: "Medium",
      topic: "2-D DP",
      week: 47,
      day: "Wed",
      phase: 2
    },
    {
      id: 125,
      name: "Burst Balloons",
      link: "https://leetcode.com/problems/burst-balloons/",
      difficulty: "Hard",
      topic: "2-D DP",
      week: 47,
      day: "Fri",
      phase: 2
    },
    {
      id: 126,
      name: "Regular Expression Matching",
      link: "https://leetcode.com/problems/regular-expression-matching/",
      difficulty: "Hard",
      topic: "2-D DP",
      week: 48,
      day: "Mon",
      phase: 2
    },
    {
      id: 127,
      name: "Jump Game II",
      link: "https://leetcode.com/problems/jump-game-ii/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 48,
      day: "Wed",
      phase: 2
    },
    {
      id: 128,
      name: "Gas Station",
      link: "https://leetcode.com/problems/gas-station/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 48,
      day: "Fri",
      phase: 2
    },
    {
      id: 129,
      name: "Hand of Straights",
      link: "https://leetcode.com/problems/hand-of-straights/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 50,
      day: "Mon",
      phase: 2
    },
    {
      id: 130,
      name: "Merge Triplets to Form Target Triplet",
      link: "https://leetcode.com/problems/merge-triplets-to-form-target-triplet/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 50,
      day: "Wed",
      phase: 2
    },
    {
      id: 131,
      name: "Partition Labels",
      link: "https://leetcode.com/problems/partition-labels/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 50,
      day: "Fri",
      phase: 2
    },
    {
      id: 132,
      name: "Valid Parenthesis String",
      link: "https://leetcode.com/problems/valid-parenthesis-string/",
      difficulty: "Medium",
      topic: "Greedy",
      week: 51,
      day: "Mon",
      phase: 2
    },
    {
      id: 133,
      name: "Determine if Two Events Have Conflict",
      link: "https://leetcode.com/problems/determine-if-two-events-have-conflict/",
      difficulty: "Easy",
      topic: "Intervals",
      week: 51,
      day: "Wed",
      phase: 2
    },
    {
      id: 134,
      name: "Divide Intervals Into Minimum Number of Groups",
      link: "https://leetcode.com/problems/divide-intervals-into-minimum-number-of-groups/",
      difficulty: "Medium",
      topic: "Intervals",
      week: 51,
      day: "Fri",
      phase: 2
    },
    {
      id: 135,
      name: "Minimum Interval to Include Each Query",
      link: "https://leetcode.com/problems/minimum-interval-to-include-each-query/",
      difficulty: "Hard",
      topic: "Intervals",
      week: 52,
      day: "Mon",
      phase: 2
    },
    {
      id: 136,
      name: "Rotate Image",
      link: "https://leetcode.com/problems/rotate-image/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 52,
      day: "Wed",
      phase: 2
    },
    {
      id: 137,
      name: "Spiral Matrix",
      link: "https://leetcode.com/problems/spiral-matrix/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 52,
      day: "Fri",
      phase: 2
    },
    {
      id: 138,
      name: "Set Matrix Zeroes",
      link: "https://leetcode.com/problems/set-matrix-zeroes/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 53,
      day: "Mon",
      phase: 2
    },
    {
      id: 139,
      name: "Happy Number",
      link: "https://leetcode.com/problems/happy-number/",
      difficulty: "Easy",
      topic: "Math & Geometry",
      week: 53,
      day: "Wed",
      phase: 2
    },
    {
      id: 140,
      name: "Plus One",
      link: "https://leetcode.com/problems/plus-one/",
      difficulty: "Easy",
      topic: "Math & Geometry",
      week: 53,
      day: "Fri",
      phase: 2
    },
    {
      id: 141,
      name: "Pow(x n)",
      link: "https://leetcode.com/problems/powx-n/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 54,
      day: "Mon",
      phase: 2
    },
    {
      id: 142,
      name: "Multiply Strings",
      link: "https://leetcode.com/problems/multiply-strings/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 54,
      day: "Wed",
      phase: 2
    },
    {
      id: 143,
      name: "Detect Squares",
      link: "https://leetcode.com/problems/detect-squares/",
      difficulty: "Medium",
      topic: "Math & Geometry",
      week: 54,
      day: "Fri",
      phase: 2
    },
    {
      id: 144,
      name: "Single Number",
      link: "https://leetcode.com/problems/single-number/",
      difficulty: "Easy",
      topic: "Bit Manipulation",
      week: 55,
      day: "Mon",
      phase: 2
    },
    {
      id: 145,
      name: "Number of 1 Bits",
      link: "https://leetcode.com/problems/number-of-1-bits/",
      difficulty: "Easy",
      topic: "Bit Manipulation",
      week: 55,
      day: "Wed",
      phase: 2
    },
    {
      id: 146,
      name: "Counting Bits",
      link: "https://leetcode.com/problems/counting-bits/",
      difficulty: "Easy",
      topic: "Bit Manipulation",
      week: 55,
      day: "Fri",
      phase: 2
    },
    {
      id: 147,
      name: "Reverse Bits",
      link: "https://leetcode.com/problems/reverse-bits/",
      difficulty: "Easy",
      topic: "Bit Manipulation",
      week: 57,
      day: "Mon",
      phase: 2
    },
    {
      id: 148,
      name: "Missing Number",
      link: "https://leetcode.com/problems/missing-number/",
      difficulty: "Easy",
      topic: "Bit Manipulation",
      week: 57,
      day: "Wed",
      phase: 2
    },
    {
      id: 149,
      name: "Sum of Two Integers",
      link: "https://leetcode.com/problems/sum-of-two-integers/",
      difficulty: "Medium",
      topic: "Bit Manipulation",
      week: 57,
      day: "Fri",
      phase: 2
    },
    {
      id: 150,
      name: "Reverse Integer",
      link: "https://leetcode.com/problems/reverse-integer/",
      difficulty: "Medium",
      topic: "Bit Manipulation",
      week: 58,
      day: "Mon",
      phase: 2
    }
  ],
  topics: [
    "Arrays & Hashing",
    "Two Pointers",
    "Sliding Window",
    "Stack",
    "Binary Search",
    "Linked List",
    "Trees",
    "Heap / Priority Queue",
    "Backtracking",
    "Tries",
    "Graphs",
    "1-D DP",
    "2-D DP",
    "Greedy",
    "Intervals",
    "Advanced Graphs",
    "Math & Geometry",
    "Bit Manipulation"
  ]
};

// src/data/tiers.json
var tiers_default = { blind75: [1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13, 14, 15, 17, 24, 25, 26, 27, 28, 29, 30, 33, 34, 37, 38, 39, 40, 43, 44, 50, 52, 53, 54, 56, 58, 59, 61, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 77, 86, 88, 89, 90, 93, 99, 100, 113, 114, 115, 116, 136, 137, 138, 145, 146, 147, 148, 149] };

// src/data/extras.json
var extras_default = { source: { companies: "github.com/liquidslr/leetcode-company-wise-problems", videos: "NeetCode (youtube.com/@NeetCode) where available" }, videos: { "1": "3OamzN90kPg", "2": "9UtInBqnCgA", "3": "KLlXCFG5TnA", "4": "vzdNOK2oB2E", "5": "YPTqKIgVk-k", "6": "bNvIQI2wAjk", "7": "TjFXEUCMqI8", "8": "P6RZZMu_maU", "9": "jJXJ16kPFWg", "10": "cQ1Oz4ckceM", "11": "jzZsG8n2R9A", "12": "UuiTKBwPgAo", "13": "1pkOgXD63yU", "14": "wiGpQwVHdE0", "15": "gqXU1UyA8pk", "16": "UbyhOgBN834", "17": "WTzjTskDFMg", "18": "qkLl7nAwDPo", "19": "iu0082c4HDE", "20": "cTBiBSnjO3c", "21": "s4DPM8ct1pI", "22": "Ber2pi2C0j0", "23": "U2SozAs9RzA", "24": "nIVW4P8b1VA", "25": "U8XENwh8Oy8", "26": "G0_I-ZF0S38", "27": "XIdigk956u0", "28": "gBTe7lFR3vc", "29": "S5bfdUTrKLM", "30": "XVuQxVej6y8", "31": "wgFPrzTjm7s", "32": "7ABFKPK2hD4", "33": "OnSn2XEQ4MY", "34": "hTM3phVI6YQ", "35": "bkxqA8Rfv04", "36": "QfJsau0ItOY", "37": "vRbbcKXCxOw", "38": "E36O5SWp-LE", "39": "gs2LMfuOR9k", "40": "6ZnyEApgFYg", "41": "d4zLyf32e3I", "42": "7cp5imvDzl4", "43": "s6ATEkipzow", "44": "5LUXSvjmGCw", "45": "hOjcdrqMoQ8", "46": "B-QCq79-Vfw", "47": "rI2EBUEMfTk", "48": "XEmy13g1Qxc", "49": "REOH22Xwdkk", "50": "GBKI9VSKdGg", "51": "s7AvT7cGdSo", "52": "pfiQ_PS1g8E", "53": "oobqoCJlHA0", "54": "pV2kpPD66nE", "55": "iJGr1OtmH0c", "56": "mQeF6bN8hMk", "57": "y704fEOx0s0", "58": "s-VkcjHqkGI", "59": "EgI5nU9etnU", "60": "Akt3glAwyfY", "61": "Y0lT9Fck7qI", "62": "ktmzAZWkEZ0", "63": "73r3KWiEvyk", "64": "rWAJCfYYOvM", "65": "H9bfqozjoqs", "66": "Sx9NNgInc3A", "67": "cjWnW0hdF1Y", "68": "IlEsdxuD4lY", "69": "Ua0GhsJSlWM", "70": "5WZl3MMT0Eg", "71": "Yan0cv2cLy8", "72": "A8NUOmlwOlM", "73": "44H3cEC2fFM", "74": "nONCGxWoUfM", "75": "VyBOaboQLGc", "76": "ZI2z5pq0TqA", "77": "jSto0O4AJbM", "78": "DfljaUwZsOk", "79": "s9fokUqJ76A", "80": "Pr6T-3yB9RM", "81": "zx5Sw9130L0", "82": "fu2cD_6E8Hw", "83": "q6IEA26hvXc", "84": "5Y2EiZST97Y", "85": "wjYnzkAhcNk", "86": "q5a5OiGbT6Q", "87": "1UOPsfP85V4", "88": "ihj4IQGZ2zc", "89": "Hr5cWUld4vU", "90": "u4JAi2JJhI8", "91": "s8p8ukTyA2I", "92": "pNichitDD2E", "93": "itmhHWaHupI", "94": "Vn2v6ajA7U0", "95": "rSA3t6BDDwg", "96": "3jvWodd7ht0", "97": "0snEunUacZY", "98": "Ph95IHmRp5M", "99": "BTf05gs_8iU", "100": "asbcE9mZz_U", "101": "2c7veIUvWNE", "102": "9z2BunfoZ5Y", "103": "I4RegQ75Evw", "104": "UgBcBFRatDU", "105": "FXWRE67PLL0", "106": "h9iTnkgv05E", "107": "ZyB_gQ8vqGA", "108": "f7JOBJIC-NA", "109": "EaphyqKU4PQ", "110": "amvrKlMLuGY", "111": "I5vB2_SIQBc", "112": "5eIK3zUdYmE", "113": "XYQecbcd6_c", "114": "4RACzI5-du8", "115": "6aEyTjOwlJU", "116": "lXVy6YWFcRM", "117": "IsvocB5BJhw", "118": "I7j0F7AHpb8", "119": "Mjy4hd2xgrs", "120": "g0npyaQtAQM", "121": "3Rw3p9LrgvE", "122": "wCc_nd-GiEc", "123": "-RDzMJ33nx8", "124": "XYi2-LPrwm4", "125": "VFskby7lUbw", "126": "HAA8mgxlov8", "127": "dJ7sWiOoK7g", "128": "lJwbPZGo05A", "129": "amnrMCVd2YI", "130": "kShkQLQZ9K4", "131": "B7m8UmZE-vw", "132": "QhPdNS143Qg", "133": "53pBLRbMFHo", "134": "craWXx17gf0", "135": "5hQ5WWW5awQ", "136": "fMSJSS7eO1w", "137": "BJnMZNwUk1M", "138": "T41rL0L3Pnw", "139": "ljz85bxOYJ0", "140": "jIaA8boiG1s", "141": "g9YQyYi4IQQ", "142": "1vZswirL8Y8", "143": "bahebearrDc", "144": "qMPX1AOa83k", "145": "5Km3utixwZs", "146": "RyBM56RIWrM", "147": "UcoN6UjAI64", "148": "WnPLSRLSANE", "149": "gVUrDV4tZfY", "150": "HAgLH58IgJQ" }, companyCount: { "1": 19, "2": 34, "3": 113, "4": 75, "5": 49, "6": 30, "7": 23, "8": 38, "9": 39, "10": 13, "11": 48, "12": 47, "13": 81, "14": 95, "15": 18, "16": 16, "17": 90, "18": 36, "19": 19, "20": 25, "21": 11, "22": 17, "23": 40, "24": 14, "25": 45, "26": 33, "27": 32, "28": 23, "29": 13, "30": 16, "31": 33, "32": 103, "33": 9, "34": 18, "35": 19, "36": 9, "37": 9, "38": 7, "39": 10, "40": 15, "41": 14, "42": 5, "43": 19, "44": 10, "45": 9, "46": 12, "47": 16, "48": 37, "49": 19, "50": 26, "51": 24, "52": 32, "53": 20, "54": 81, "55": 18, "56": 18, "57": 47, "58": 12, "59": 43, "60": 36, "61": 33, "62": 7, "63": 35, "64": 16, "65": 35, "66": 26, "67": 25, "68": 18, "69": 19, "70": 56, "71": 31, "72": 15, "73": 100, "74": 17, "75": 9, "76": 70, "77": 32, "78": 48, "79": 35, "80": 11, "81": 28, "82": 32, "83": 41, "84": 19, "85": 18, "86": 46, "87": 24, "88": 10, "89": 24, "90": 23, "91": 23, "92": 12, "93": 41, "94": 8, "95": 15, "96": 10, "97": 32, "98": 16, "99": 12, "100": 19, "101": 8, "102": 12, "103": 5, "104": 9, "105": 7, "106": 34, "107": 22, "108": 10, "109": 10, "110": 8, "111": 7, "112": 17, "113": 65, "114": 24, "115": 20, "116": 22, "117": 14, "118": 9, "119": 12, "120": 9, "121": 8, "122": 19, "123": 11, "124": 22, "125": 16, "126": 24, "127": 28, "128": 27, "129": 6, "130": 1, "131": 8, "132": 16, "133": 2, "134": 3, "135": 3, "136": 32, "137": 42, "138": 19, "139": 25, "140": 10, "141": 21, "142": 19, "143": 5, "144": 17, "145": 11, "146": 8, "147": 10, "148": 16, "149": 8, "150": 14 }, companies: { "1": [["Yahoo", 96.9, 0], ["Netflix", 69.4, 0], ["Capgemini", 68.1, 0], ["Airbnb", 66.3, 0], ["tcs", 65.3, 0], ["ZScaler", 63.2, 0], ["SAP", 62, 0], ["Bloomberg", 61.4, 1], ["Amazon", 57.8, 1], ["Microsoft", 56.7, 1], ["Google", 54.8, 1], ["Accenture", 53.6, 0]], "2": [["Nokia", 100, 0], ["Amadeus", 100, 0], ["Yelp", 94.2, 0], ["American Express", 78.5, 0], ["tcs", 77.5, 1], ["Bloomberg", 73.9, 1], ["Wipro", 72.7, 0], ["EPAM Systems", 72.3, 0], ["Ozon", 70.1, 0], ["Cognizant", 68.8, 0], ["IBM", 68.7, 1], ["Capgemini", 68.1, 0]], "3": [["Google", 100, 1], ["Amazon", 100, 1], ["Microsoft", 100, 1], ["Bloomberg", 100, 1], ["tcs", 100, 1], ["Infosys", 100, 1], ["Accenture", 100, 1], ["Capgemini", 100, 1], ["Wipro", 100, 1], ["HCL", 100, 1], ["Adobe", 100, 0], ["EPAM Systems", 100, 0]], "4": [["Smartsheet", 100, 1], ["Avito", 100, 0], ["blinkit", 100, 0], ["Adobe", 96, 0], ["Yelp", 94.2, 0], ["Workday", 92.1, 0], ["Zoho", 90.1, 0], ["HashedIn", 89.6, 1], ["Okta", 89.1, 0], ["Nike", 88.6, 0], ["Wissen Technology", 88, 0], ["Disney", 87.9, 0]], "5": [["Roku", 100, 0], ["Pocket Gems", 100, 0], ["Disney", 100, 0], ["Yelp", 94.2, 0], ["SoFi", 91.5, 0], ["Chewy", 89.2, 0], ["Yahoo", 84.6, 0], ["Meta", 82.3, 1], ["eBay", 81.7, 0], ["Workday", 81, 0], ["Snap", 79.5, 0], ["Oracle", 77.6, 0]], "6": [["ZS Associates", 100, 0], ["ThousandEyes", 100, 0], ["Asana", 95.1, 1], ["FreshWorks", 80.7, 0], ["PayPal", 74.1, 0], ["Avito", 73.6, 0], ["Uber", 72.3, 0], ["Okta", 70.6, 0], ["Amazon", 67.6, 1], ["Apple", 67.1, 0], ["Zoho", 65.4, 0], ["Microsoft", 63.5, 1]], "7": [["Wissen Technology", 100, 0], ["Confluent", 100, 0], ["Samsara", 100, 0], ["EarnIn", 83.7, 0], ["Snap", 79.5, 0], ["Verkada", 75.6, 0], ["Apple", 74.5, 1], ["Riot Games", 67.8, 0], ["Upstart", 66.5, 0], ["Zoho", 65.4, 0], ["Uber", 63.2, 0], ["Amazon", 58.9, 1]], "8": [["Wissen Technology", 100, 0], ["Paytm", 84.6, 0], ["Okta", 81.4, 0], ["Walmart Labs", 71.1, 0], ["Amazon", 70.9, 1], ["Google", 70.8, 1], ["Bloomberg", 70.6, 1], ["BitGo", 67.5, 0], ["TikTok", 66.5, 0], ["Myntra", 63.5, 0], ["Microsoft", 63.2, 1], ["Arcesium", 61.4, 0]], "9": [["Zenefits", 100, 0], ["Cadence", 100, 0], ["Meta", 83.8, 1], ["Comcast", 83.3, 0], ["LTI", 80.5, 0], ["HCL", 76.1, 0], ["Pwc", 73.4, 0], ["Yandex", 70.8, 0], ["Apple", 69.9, 1], ["tcs", 68.6, 1], ["Altimetrik", 68.6, 1], ["VK", 68, 0]], "10": [["tcs", 56.5, 1], ["Amazon", 55.6, 1], ["EPAM Systems", 50.7, 0], ["Google", 49.9, 1], ["Microsoft", 49.2, 1], ["Bloomberg", 48.7, 0], ["Meta", 48.4, 1], ["Zoho", 42, 0], ["Apple", 39.6, 0], ["Snowflake", 38.6, 0], ["Oracle", 34.7, 0], ["Infosys", 29.8, 0]], "11": [["Wissen Technology", 100, 0], ["Works Applications", 100, 0], ["Visa", 90.5, 0], ["Wix", 87.4, 0], ["Roku", 86.9, 0], ["Adobe", 85.7, 0], ["Bloomberg", 79.5, 1], ["Cloudflare", 79.3, 0], ["Amazon", 78.6, 1], ["Walmart Labs", 78.6, 1], ["Qualcomm", 75.7, 0], ["Microsoft", 74.9, 1]], "12": [["PubMatic", 100, 0], ["Workday", 92.1, 0], ["Wix", 90.5, 0], ["SAP", 87.1, 0], ["PornHub", 86.5, 0], ["Flipkart", 84.6, 1], ["tcs", 82.1, 1], ["FreshWorks", 80.7, 0], ["Zoho", 80.6, 0], ["ServiceNow", 79, 0], ["Walmart Labs", 78.6, 0], ["Amazon", 76.2, 1]], "13": [["Morgan Stanley", 100, 0], ["Sigmoid", 100, 0], ["Millennium", 100, 0], ["Zoox", 100, 0], ["Trexquant", 100, 0], ["RBC", 100, 0], ["Tech Mahindra", 100, 0], ["Akamai", 94, 0], ["Mastercard", 93.9, 0], ["Tesla", 92.6, 1], ["Bank of America", 92.5, 0], ["Citigroup", 92.3, 0]], "14": [["Zoho", 100, 1], ["Walmart Labs", 100, 0], ["Turing", 100, 0], ["DP world", 100, 0], ["Wissen Technology", 100, 0], ["FreshWorks", 100, 0], ["Splunk", 100, 0], ["Netskope", 100, 0], ["Freecharge", 100, 0], ["Adobe", 98.1, 0], ["Visa", 95.7, 1], ["Yelp", 94.2, 0]], "15": [["Pocket Gems", 100, 0], ["CRED", 100, 0], ["ServiceNow", 73.1, 0], ["Publicis Sapient", 67.6, 0], ["UiPath", 64.4, 0], ["Bloomberg", 62.3, 1], ["InMobi", 62.2, 0], ["Amazon", 59.9, 1], ["DE Shaw", 58.3, 1], ["Microsoft", 55.8, 1], ["Infosys", 54.1, 1], ["Google", 53.9, 1]], "16": [["Yandex", 68.5, 1], ["VK", 68, 0], ["Walmart Labs", 66.3, 0], ["Databricks", 53.9, 0], ["Microsoft", 49.8, 1], ["Media.net", 47.8, 0], ["Amazon", 46.1, 1], ["Adobe", 44.1, 0], ["Bloomberg", 41.5, 1], ["tcs", 41.5, 1], ["Meta", 39.7, 1], ["Google", 38.8, 1]], "17": [["Intuit", 100, 1], ["Tripadvisor", 100, 1], ["Zenefits", 100, 0], ["FreshWorks", 100, 0], ["Chewy", 100, 0], ["Odoo", 100, 0], ["Walmart Labs", 95.2, 1], ["X", 93.7, 0], ["Bank of America", 92.5, 0], ["Zoho", 92.1, 0], ["HP", 90.9, 0], ["BlackRock", 90.5, 1]], "18": [["Paytm", 100, 0], ["Zenefits", 100, 0], ["Odoo", 89.2, 0], ["Sigmoid", 87.3, 0], ["Snap", 79.5, 0], ["Tinkoff", 75.4, 0], ["Bloomberg", 70.6, 1], ["Vimeo", 70.6, 0], ["Ozon", 70.1, 0], ["Lucid", 68.9, 0], ["AMD", 68.5, 0], ["Intel", 65.6, 0]], "19": [["Apollo.io", 100, 0], ["Citigroup", 81.4, 0], ["Canonical", 79.8, 0], ["Citadel", 77.8, 1], ["Grammarly", 66.8, 0], ["Anduril", 55, 0], ["Tesla", 51.8, 0], ["LinkedIn", 51, 0], ["Bloomberg", 47.8, 1], ["Amazon", 47, 1], ["tcs", 41.5, 1], ["Microsoft", 37.5, 0]], "20": [["Disney", 87.9, 0], ["Agoda", 86.6, 0], ["Zoho", 85.8, 0], ["Grab", 75.7, 0], ["Anduril", 73.8, 1], ["Chime", 72.5, 1], ["Swiggy", 69.3, 0], ["Morgan Stanley", 64.3, 0], ["Tekion", 63.3, 0], ["TikTok", 62.8, 0], ["josh technology", 58.4, 0], ["Amazon", 57.8, 1]], "21": [["SAP", 62, 0], ["Pure Storage", 58.8, 0], ["Bloomberg", 55.8, 1], ["Google", 52.3, 1], ["Microsoft", 47.1, 1], ["Amazon", 46.5, 1], ["Meta", 45.7, 1], ["Infosys", 45, 0], ["tcs", 27.1, 0], ["Oracle", 26.6, 0], ["Apple", 22.3, 0]], "22": [["Wissen Technology", 88, 0], ["SAP", 73.1, 0], ["Nutanix", 71.3, 0], ["Adobe", 63.1, 0], ["Paytm", 60.7, 0], ["Amazon", 58, 1], ["Microsoft", 52.8, 1], ["Bloomberg", 50.4, 0], ["DE Shaw", 46.9, 0], ["Goldman Sachs", 42.2, 1], ["Google", 41.9, 1], ["Meta", 41.2, 1]], "23": [["oyo", 100, 0], ["Trexquant", 100, 0], ["Nokia", 87.4, 0], ["Ripple", 82.4, 0], ["Turing", 80.3, 0], ["DoorDash", 75.5, 0], ["Amazon", 74.9, 1], ["Adobe", 74.4, 0], ["Accenture", 70.9, 0], ["Okta", 70.6, 0], ["Swiggy", 69.3, 0], ["Expedia", 64.9, 0]], "24": [["Goldman Sachs", 54.3, 0], ["Microsoft", 50.5, 1], ["Amazon", 48.2, 1], ["Walmart Labs", 42.5, 0], ["TikTok", 40.7, 0], ["Google", 40, 1], ["Bloomberg", 38.8, 1], ["Infosys", 38.6, 0], ["Meta", 38, 1], ["Yandex", 36, 0], ["tcs", 35.5, 0], ["Oracle", 34.7, 0]], "25": [["Cohesity", 100, 0], ["Delhivery", 100, 0], ["Tinkoff", 94, 0], ["Grammarly", 90, 0], ["Autodesk", 82.4, 0], ["Walmart Labs", 81.7, 0], ["FreshWorks", 80.7, 0], ["Arista Networks", 78.4, 0], ["Criteo", 78.3, 0], ["Nvidia", 73.5, 0], ["TikTok", 72.5, 1], ["Amazon", 72, 1]], "26": [["Yahoo", 100, 0], ["Zenefits", 100, 0], ["Zynga", 100, 0], ["Luxoft", 100, 0], ["Yelp", 94.2, 0], ["X", 93.7, 0], ["Qualcomm", 90.5, 0], ["Nokia", 87.4, 1], ["Adobe", 85.7, 0], ["Snap", 79.5, 0], ["Apple", 77.1, 1], ["SAP", 73.1, 0]], "27": [["Wix", 87.4, 0], ["Bloomberg", 72.7, 1], ["Qualcomm", 68.1, 0], ["Hubspot", 66.6, 0], ["Amazon", 66.3, 1], ["ServiceNow", 65.5, 0], ["Microsoft", 65, 1], ["Siemens", 65, 0], ["Docusign", 63.9, 0], ["Rippling", 63.4, 0], ["Squarespace", 63.4, 0], ["Yandex", 62.9, 0]], "28": [["Yahoo", 96.9, 0], ["Qualcomm", 68.1, 0], ["Nagarro", 67, 0], ["Huawei", 66.5, 0], ["Intel", 65.6, 0], ["SAP", 62, 0], ["Autodesk", 59.1, 0], ["Palo Alto Networks", 58.7, 0], ["Infosys", 57.6, 1], ["Cisco", 55.7, 0], ["Microsoft", 54.8, 1], ["Nvidia", 54.6, 1]], "29": [["Arista Networks", 78.4, 0], ["Bloomberg", 55.8, 1], ["Snap", 54.8, 0], ["Amazon", 54.5, 1], ["Morgan Stanley", 53.9, 0], ["TikTok", 52.9, 0], ["Microsoft", 47.1, 1], ["Meta", 44.6, 1], ["tcs", 41.5, 1], ["Google", 40.4, 1], ["Apple", 35.3, 1], ["Infosys", 29.8, 0]], "30": [["Tinkoff", 75.4, 0], ["Qualcomm", 68.1, 0], ["Meta", 65.2, 1], ["Morgan Stanley", 64.3, 0], ["Accenture", 60.7, 0], ["Amazon", 53, 1], ["Microsoft", 52.8, 1], ["Bloomberg", 50.4, 1], ["Google", 49.9, 1], ["josh technology", 49.7, 0], ["tcs", 46.3, 0], ["Apple", 43.2, 0]], "31": [["EarnIn", 100, 0], ["Adobe", 91.3, 0], ["Wix", 87.4, 0], ["Bloomberg", 85.2, 1], ["Microsoft", 81.6, 1], ["LTI", 80.5, 0], ["Amazon", 79.7, 1], ["Google", 78.6, 1], ["Meta", 75.3, 1], ["Jane Street", 67.8, 0], ["Airbnb", 66.3, 0], ["AQR Capital Management", 65.6, 0]], "32": [["TikTok", 100, 1], ["Apple", 100, 1], ["Nutanix", 100, 1], ["ByteDance", 100, 1], ["Palo Alto Networks", 100, 1], ["Oracle", 100, 0], ["Snap", 100, 0], ["ServiceNow", 100, 0], ["eBay", 100, 0], ["Yahoo", 100, 0], ["Okta", 100, 0], ["Zenefits", 100, 0]], "33": [["Palo Alto Networks", 49.7, 0], ["josh technology", 49.7, 0], ["Amazon", 41.5, 1], ["Google", 40.4, 1], ["Microsoft", 33.2, 1], ["Meta", 30.5, 1], ["LinkedIn", 27.3, 0], ["Oracle", 26.6, 0], ["Bloomberg", 24.7, 0]], "34": [["Yahoo", 100, 0], ["Arista Networks", 78.4, 0], ["Avito", 73.6, 0], ["LinkedIn", 66.3, 1], ["Qualcomm", 57.5, 0], ["Microsoft", 51.1, 1], ["Spotify", 50.7, 0], ["Uber", 49.9, 0], ["Apple", 48.9, 0], ["Bloomberg", 48.7, 1], ["Amazon", 45.2, 1], ["Accenture", 43.5, 0]], "35": [["Meta", 87.9, 1], ["Wix", 87.4, 0], ["Nutanix", 71.3, 0], ["Roblox", 62.1, 1], ["Verkada", 60.3, 0], ["Oracle", 52.4, 0], ["Amazon", 51.5, 1], ["Palo Alto Networks", 49.7, 0], ["Google", 44.1, 1], ["Bloomberg", 43.9, 1], ["Microsoft", 42.9, 1], ["Walmart Labs", 42.5, 0]], "36": [["Bloomberg", 53.3, 1], ["Amazon", 49.7, 1], ["Anduril", 49.2, 1], ["Visa", 48.2, 0], ["Microsoft", 44.7, 1], ["Meta", 36.2, 1], ["Google", 36, 1], ["tcs", 35.5, 1], ["Apple", 22.3, 0]], "37": [["Bloomberg", 51.9, 0], ["Amazon", 47, 1], ["Google", 45.6, 1], ["Microsoft", 44.7, 1], ["Meta", 38.9, 1], ["tcs", 35.5, 1], ["LinkedIn", 32.4, 0], ["Apple", 29.7, 0], ["Oracle", 26.6, 0]], "38": [["eBay", 89.3, 0], ["Meta", 33, 0], ["Bloomberg", 27.5, 1], ["tcs", 27.1, 0], ["Amazon", 26.6, 0], ["Microsoft", 22.8, 1], ["Google", 21, 1]], "39": [["X", 93.7, 0], ["BlackRock", 67.8, 1], ["LinkedIn", 64.7, 0], ["Meta", 51.1, 0], ["Amazon", 45.2, 1], ["Bloomberg", 42.7, 1], ["Microsoft", 41.9, 1], ["Atlassian", 34.3, 0], ["Yandex", 28.4, 0], ["Google", 28.3, 1]], "40": [["Palo Alto Networks", 58.7, 0], ["Bloomberg", 56.9, 1], ["Apple", 55.2, 0], ["Amazon", 54.8, 1], ["Microsoft", 53.8, 0], ["Meta", 49.8, 1], ["josh technology", 49.7, 0], ["LinkedIn", 49.2, 0], ["Oracle", 45.3, 0], ["Adobe", 44.1, 0], ["Google", 43.5, 1], ["Visa", 38.6, 0]], "41": [["Wix", 87.4, 0], ["Meta", 86.2, 1], ["Oracle", 59.9, 0], ["TikTok", 58.4, 1], ["Yandex", 57.3, 1], ["Amazon", 57.1, 1], ["ServiceNow", 54.8, 0], ["Uber", 49.9, 0], ["ByteDance", 49.5, 0], ["Accenture", 43.5, 0], ["Bloomberg", 37.3, 0], ["Microsoft", 36.2, 0]], "42": [["josh technology", 58.4, 1], ["Microsoft", 34.7, 0], ["Meta", 17.8, 0], ["Amazon", 15.8, 0], ["Google", 10.6, 0]], "43": [["Wix", 87.4, 0], ["Millennium", 76.1, 0], ["Bloomberg", 63.9, 1], ["Asana", 60.8, 0], ["Yahoo", 60.6, 0], ["Microsoft", 54.8, 1], ["Amazon", 54.5, 1], ["Expedia", 54.1, 0], ["Lyft", 51.1, 1], ["Meta", 46.8, 1], ["Citadel", 46.8, 0], ["Oracle", 45.3, 0]], "44": [["Uber", 83.6, 1], ["Expedia", 54.1, 0], ["tcs", 50.3, 1], ["Bloomberg", 49.5, 1], ["Oracle", 49.2, 0], ["Amazon", 44.2, 1], ["Microsoft", 42.9, 1], ["Google", 40.8, 1], ["Meta", 35.2, 0], ["TikTok", 26.1, 0]], "45": [["Tinder", 91.4, 0], ["Adobe", 82.4, 0], ["Wells Fargo", 65.1, 0], ["Amazon", 40.9, 1], ["Meta", 37.1, 0], ["Google", 32.6, 1], ["Goldman Sachs", 27.7, 0], ["Microsoft", 25.4, 1], ["Bloomberg", 17.9, 0]], "46": [["Nvidia", 75.9, 0], ["PayPal", 63.1, 0], ["IBM", 43.6, 0], ["Visa", 38.6, 0], ["Salesforce", 35.3, 1], ["Amazon", 30.3, 1], ["Bloomberg", 24.7, 0], ["Microsoft", 22.8, 0], ["Apple", 22.3, 1], ["Uber", 21.7, 0], ["Google", 21, 1], ["Meta", 15, 0]], "47": [["Asana", 100, 0], ["Wix", 87.4, 0], ["Meta", 76.6, 0], ["Whatnot", 62.9, 0], ["Swiggy", 59.1, 0], ["Axon", 51.2, 0], ["Amazon", 47.8, 1], ["Airbnb", 37.6, 1], ["Salesforce", 35.3, 0], ["Apple", 29.7, 0], ["Google", 27.4, 0], ["LinkedIn", 27.3, 0]], "48": [["Pocket Gems", 100, 0], ["Avito", 95.6, 0], ["Meta", 93.9, 1], ["Texas Instruments", 88.4, 0], ["Spotify", 83.2, 1], ["Apple", 68.1, 0], ["Alibaba", 67.7, 0], ["BNY Mellon", 64.5, 0], ["Morgan Stanley", 64.3, 0], ["TikTok", 62.8, 0], ["Amazon", 62.5, 1], ["SAP", 62, 0]], "49": [["Coupang", 97.2, 0], ["PornHub", 86.5, 0], ["Wix", 69.6, 0], ["Bloomberg", 69.5, 1], ["Amazon", 64.5, 1], ["Meta", 63.8, 1], ["Microsoft", 58.8, 1], ["Agoda", 57.4, 1], ["Uber", 52.4, 0], ["Google", 52.2, 1], ["PayPal", 51.2, 0], ["TikTok", 49.5, 0]], "50": [["HPE", 100, 0], ["Juniper Networks", 100, 0], ["Snap", 82.5, 0], ["Confluent", 71.8, 0], ["Yahoo", 71.2, 0], ["NetApp", 68.3, 0], ["ByteDance", 65.7, 0], ["Zomato", 62.4, 0], ["Walmart Labs", 60.4, 0], ["Airbnb", 60.3, 0], ["ServiceNow", 54.8, 0], ["Bloomberg", 53.9, 1]], "51": [["Workday", 92.1, 1], ["Arista Networks", 70.8, 0], ["Booking.com", 69.5, 0], ["Microstrategy", 69.3, 0], ["Zomato", 62.4, 0], ["Qualcomm", 57.5, 0], ["Amazon", 57.1, 1], ["LinkedIn", 56.8, 0], ["Microsoft", 55.3, 1], ["Infosys", 54.1, 1], ["American Express", 52.8, 0], ["Samsung", 52.5, 0]], "52": [["Faire", 100, 1], ["Karat", 84.6, 0], ["Uber", 79.4, 1], ["Bloomberg", 77.4, 1], ["Mastercard", 74.9, 0], ["PayPal", 74.1, 0], ["Netflix", 73.4, 0], ["Okta", 70.6, 0], ["TikTok", 69.7, 0], ["Shopee", 68.5, 0], ["Grammarly", 66.8, 1], ["Amazon", 64.7, 1]], "53": [["MongoDB", 100, 0], ["X", 93.7, 0], ["Docusign", 92.5, 0], ["General Motors", 65.4, 0], ["Grammarly", 60.2, 0], ["Nutanix", 59.5, 0], ["Apple", 53.3, 0], ["Oracle", 52.4, 0], ["Roblox", 50.9, 0], ["Uber", 49.9, 0], ["Citadel", 46.8, 0], ["Microsoft", 45.5, 1]], "54": [["Anduril", 100, 1], ["Snap", 100, 0], ["Wix", 100, 0], ["Zenefits", 100, 0], ["Moloco", 100, 0], ["Rivian", 100, 0], ["Splunk", 100, 0], ["Hive", 100, 0], ["OKX", 100, 0], ["CrowdStrike", 97.2, 0], ["Walmart Labs", 96.9, 1], ["Siemens", 96.6, 0]], "55": [["Grubhub", 100, 0], ["Roku", 86.9, 0], ["Intuit", 72.9, 0], ["Snowflake", 66.8, 0], ["TikTok", 55.8, 0], ["Expedia", 54.1, 0], ["Zoho", 52.2, 0], ["Meta", 46.8, 0], ["Oracle", 45.3, 0], ["DoorDash", 44.9, 0], ["Adobe", 44.1, 0], ["LinkedIn", 39.8, 0]], "56": [["Pocket Gems", 100, 0], ["Flexport", 98.2, 0], ["Wix", 87.4, 0], ["Meta", 71.2, 1], ["Siemens", 65, 0], ["CrowdStrike", 64.9, 0], ["MongoDB", 60.7, 0], ["Nutanix", 59.5, 0], ["eBay", 52.9, 0], ["Uber", 49.9, 0], ["ByteDance", 49.5, 0], ["Amazon", 40.2, 1]], "57": [["Lyft", 100, 0], ["Rakuten", 88, 0], ["Wix", 87.4, 0], ["Sigmoid", 87.3, 0], ["OpenAI", 81.4, 1], ["Moloco", 80.7, 0], ["Flipkart", 80.3, 1], ["Tekion", 74, 0], ["Amazon", 73.3, 1], ["Commvault", 71.2, 0], ["Zoho", 70.1, 0], ["Dream11", 67.6, 0]], "58": [["Urban Company", 100, 0], ["Nutanix", 59.5, 0], ["ServiceNow", 54.8, 0], ["Flipkart", 52, 0], ["TikTok", 49.5, 0], ["Amazon", 45.6, 1], ["Adobe", 44.1, 0], ["Google", 42.2, 1], ["Microsoft", 25.4, 0], ["Meta", 22.3, 0], ["Apple", 22.3, 0], ["Bloomberg", 13.5, 0]], "59": [["Zenefits", 100, 0], ["Nordstrom", 100, 0], ["Yelp", 94.2, 0], ["Coupang", 86.6, 0], ["TikTok", 82.7, 1], ["Swiggy", 76.7, 0], ["ByteDance", 75.3, 0], ["Amazon", 74.5, 1], ["Snowflake", 72.5, 1], ["Cruise", 72, 0], ["Apple", 71.6, 1], ["Anduril", 71.6, 1]], "60": [["Zenefits", 100, 0], ["instabase", 100, 0], ["Snowflake", 96.7, 0], ["Netflix", 88.7, 0], ["Anduril", 83.4, 1], ["Snap", 82.5, 0], ["Roblox", 82.2, 0], ["Moloco", 80.7, 0], ["Arista Networks", 78.4, 0], ["MongoDB", 77.6, 1], ["Aurora", 76.8, 0], ["Apple", 73.8, 1]], "61": [["HPE", 100, 0], ["HSBC", 92.3, 0], ["Adobe", 88.6, 0], ["Rakuten", 88, 0], ["Grammarly", 87.8, 0], ["Zoho", 83.3, 0], ["Accenture", 74.8, 0], ["AMD", 68.5, 0], ["Qualcomm", 68.1, 0], ["Bloomberg", 68, 1], ["Infosys", 67.9, 1], ["Amazon", 66.7, 1]], "62": [["Squarepoint Capital", 65.9, 0], ["Amazon", 42, 1], ["Google", 33.2, 1], ["Meta", 33, 1], ["Bloomberg", 29.9, 1], ["tcs", 27.1, 0], ["Microsoft", 19.8, 0]], "63": [["CARS24", 100, 0], ["Freecharge", 100, 0], ["Cisco", 85.2, 0], ["Databricks", 79.8, 0], ["Grab", 75.7, 0], ["Datadog", 72.3, 0], ["Hotstar", 71, 0], ["Infosys", 69.8, 1], ["TikTok", 68.2, 0], ["Amazon", 67.1, 1], ["Walmart Labs", 66.3, 0], ["Airbnb", 66.3, 0]], "64": [["Databricks", 76.8, 0], ["MakeMyTrip", 64.7, 0], ["Docusign", 63.9, 0], ["Datadog", 61.7, 0], ["Nutanix", 59.5, 0], ["ServiceNow", 54.8, 0], ["Infosys", 45, 1], ["Microsoft", 43.8, 0], ["Amazon", 42, 1], ["Bloomberg", 41.5, 1], ["TikTok", 40.7, 0], ["DE Shaw", 37.9, 0]], "65": [["Datadog", 92.1, 0], ["Geico", 88.4, 0], ["Mastercard", 86, 0], ["Pinterest", 75.8, 0], ["PayPal", 74.1, 0], ["Walmart Labs", 71.1, 0], ["Intuit", 70, 0], ["TikTok", 69.7, 0], ["carwale", 66.1, 0], ["Grab", 65.7, 1], ["ServiceNow", 65.5, 0], ["Accolite", 63.8, 0]], "66": [["Pocket Gems", 100, 0], ["Coupang", 97.2, 0], ["Yahoo", 96.9, 0], ["MongoDB", 91.3, 0], ["Walmart Labs", 81.7, 1], ["Millennium", 76.1, 0], ["Compass", 74.4, 0], ["Intuit", 70, 0], ["Grammarly", 66.8, 1], ["Zeta", 63.9, 0], ["Uber", 61.8, 0], ["Arista Networks", 60.1, 0]], "67": [["Samsung", 100, 0], ["PayPal", 91.9, 1], ["TikTok", 85.7, 0], ["Revolut", 84, 1], ["Squarepoint Capital", 76.9, 0], ["Huawei", 76.3, 0], ["ByteDance", 59, 0], ["Infosys", 57.6, 1], ["Microsoft", 56.2, 1], ["Morgan Stanley", 53.9, 0], ["Walmart Labs", 52.9, 0], ["Google", 52.2, 1]], "68": [["razorpay", 64.5, 0], ["Akamai", 64.1, 0], ["Amazon", 60.5, 1], ["Flipkart", 58.7, 0], ["Qualcomm", 57.5, 0], ["Bloomberg", 51.9, 1], ["Meta", 51.5, 1], ["Grammarly", 51, 0], ["EPAM Systems", 50.7, 0], ["Microsoft", 49.8, 1], ["ByteDance", 49.5, 0], ["Google", 49, 1]], "69": [["Optum", 68, 0], ["Arista Networks", 60.1, 0], ["ByteDance", 59, 0], ["ServiceNow", 54.8, 0], ["Salesforce", 54.5, 0], ["Morgan Stanley", 53.9, 0], ["Microsoft", 46.3, 1], ["Apple", 46.2, 1], ["DoorDash", 44.9, 0], ["Walmart Labs", 42.5, 0], ["Google", 38.8, 1], ["Visa", 38.6, 1]], "70": [["Upstart", 100, 1], ["Squarepoint Capital", 90.8, 0], ["Target", 88.3, 0], ["Wix", 87.4, 0], ["tcs", 84.5, 1], ["Tekion", 81.6, 0], ["LinkedIn", 80.6, 1], ["Infosys", 76.4, 1], ["Mastercard", 74.9, 0], ["Microsoft", 74.8, 1], ["Accenture", 74.8, 0], ["Nvidia", 73.5, 0]], "71": [["Nike", 88.6, 0], ["Nielsen", 88.4, 0], ["HashedIn", 79.3, 0], ["Navi", 78.6, 0], ["Mastercard", 74.9, 0], ["Adobe", 69.3, 0], ["Shopee", 68.5, 0], ["Amazon", 65.7, 1], ["Zoho", 65.4, 0], ["Bloomberg", 60.5, 1], ["Infosys", 57.6, 1], ["Microsoft", 57.1, 1]], "72": [["Tesco", 76, 0], ["PhonePe", 63.9, 0], ["LinkedIn", 49.2, 0], ["Google", 44.7, 1], ["Walmart Labs", 42.5, 0], ["PayPal", 41.8, 0], ["Uber", 40, 0], ["Microsoft", 39.8, 0], ["Apple", 39.6, 0], ["Amazon", 38.9, 1], ["Meta", 36.2, 0], ["Bloomberg", 29.9, 0]], "73": [["Tesla", 100, 1], ["Grammarly", 100, 0], ["Ripple", 100, 0], ["Darwinbox", 100, 0], ["Grubhub", 100, 0], ["Tesco", 100, 0], ["X", 97, 0], ["Ozon", 96.3, 1], ["SAP", 96.3, 0], ["Nutanix", 96.1, 0], ["Zoho", 95.5, 0], ["IBM", 94.9, 1]], "74": [["Grammarly", 90, 1], ["Verkada", 84.6, 0], ["Zoho", 52.2, 0], ["IBM", 50.2, 0], ["Amazon", 44.2, 1], ["PayPal", 41.8, 0], ["Bloomberg", 38.8, 0], ["Visa", 38.6, 0], ["Roblox", 37.1, 0], ["tcs", 35.5, 0], ["TikTok", 34.5, 0], ["Google", 33.8, 1]], "75": [["Shopify", 64.3, 0], ["Uber", 49.9, 0], ["Apple", 29.7, 0], ["Salesforce", 27.6, 0], ["Amazon", 23.6, 0], ["Meta", 22.3, 0], ["Google", 21, 0], ["Microsoft", 12.3, 0], ["Bloomberg", 8.3, 0]], "76": [["Goldman Sachs", 100, 1], ["Rakuten", 100, 1], ["Zenefits", 100, 0], ["ThousandEyes", 100, 0], ["X", 97, 0], ["Zoho", 93.9, 0], ["Walmart Labs", 93.4, 0], ["Samsung", 92.3, 0], ["Urban Company", 89.2, 0], ["ServiceNow", 88, 0], ["Amazon", 87.9, 1], ["Tekion", 87.5, 0]], "77": [["Wissen Technology", 100, 0], ["Lyft", 94.1, 1], ["Snowflake", 91.9, 0], ["Snap", 91.8, 0], ["Harness", 88.8, 0], ["DP world", 87.7, 0], ["SoFi", 85.9, 0], ["Moloco", 80.7, 0], ["Adobe", 78.7, 0], ["Zeta", 74.4, 0], ["Meta", 73.4, 1], ["TikTok", 72.5, 0]], "78": [["Citadel", 100, 0], ["Zenefits", 100, 0], ["Cohesity", 100, 0], ["blinkit", 100, 0], ["LINE", 100, 0], ["Nutanix", 96.1, 1], ["Zepto", 87.1, 0], ["Verily", 82.5, 1], ["Expedia", 78.7, 1], ["Aurora", 76.8, 0], ["Oracle", 76.7, 0], ["ServiceNow", 73.1, 0]], "79": [["Zenefits", 100, 0], ["Walmart Labs", 93.4, 0], ["Grammarly", 82.7, 0], ["Zoho", 80.6, 0], ["ServiceNow", 79, 0], ["Avito", 73.6, 0], ["Amazon", 69.8, 1], ["Bloomberg", 67.4, 1], ["Huawei", 66.5, 0], ["Microsoft", 64.7, 1], ["Myntra", 63.5, 0], ["Samsung", 63.1, 0]], "80": [["Nutanix", 100, 0], ["Ripple", 82.4, 0], ["BNY Mellon", 74.9, 0], ["PhonePe", 63.9, 0], ["Waymo", 57.6, 0], ["Google", 32.6, 1], ["Amazon", 31.4, 1], ["Microsoft", 25.4, 1], ["Bloomberg", 21.6, 0], ["Goldman Sachs", 21.1, 0], ["Meta", 11.9, 0]], "81": [["thoughtspot", 76.6, 0], ["Coupang", 76, 0], ["Myntra", 73.3, 0], ["Visa", 72.1, 0], ["Flipkart", 68.2, 0], ["BitGo", 67.5, 0], ["Capital One", 64.2, 0], ["Amazon", 60.7, 1], ["Waymo", 57.6, 0], ["Microsoft", 57.1, 1], ["Google", 56.8, 1], ["tcs", 56.5, 1]], "82": [["Compass", 100, 1], ["Axon", 100, 0], ["Confluent", 93.4, 0], ["Flexport", 91.5, 0], ["Coinbase", 90.7, 0], ["Netflix", 88.7, 1], ["Lyft", 86.6, 1], ["Citadel", 84.1, 1], ["Gusto", 83.1, 0], ["Verkada", 80.6, 0], ["OpenAI", 79.2, 0], ["Databricks", 77.8, 0]], "83": [["Rippling", 100, 1], ["Zenefits", 100, 0], ["Yahoo", 96.9, 0], ["Dropbox", 92.1, 0], ["Adobe", 85.7, 0], ["Goldman Sachs", 80, 1], ["Bloomberg", 79, 1], ["Amazon", 76.8, 1], ["Microsoft", 75.2, 1], ["Google", 74.3, 1], ["Okta", 70.6, 0], ["GE Healthcare", 70.1, 0]], "84": [["CVENT", 100, 0], ["oyo", 87.9, 0], ["Wix", 87.4, 0], ["Arista Networks", 78.4, 0], ["Meta", 77.7, 0], ["Morgan Stanley", 77.4, 0], ["Intel", 75.6, 0], ["Amazon", 68.9, 1], ["Nvidia", 64, 1], ["Snowflake", 59.2, 0], ["Microsoft", 56.2, 1], ["Bloomberg", 54.6, 1]], "85": [["Nike", 88.6, 0], ["DP world", 87.7, 0], ["Citadel", 63.9, 0], ["Nvidia", 59.8, 0], ["Amazon", 56.8, 1], ["Walmart Labs", 52.9, 0], ["Bloomberg", 49.5, 1], ["Anduril", 49.2, 0], ["Microsoft", 47.8, 1], ["Google", 45.8, 1], ["Flipkart", 42.5, 0], ["Zoho", 42, 0]], "86": [["Deloitte", 100, 1], ["Netskope", 100, 0], ["Cohesity", 100, 0], ["X", 93.7, 0], ["FreshWorks", 92, 1], ["IXL", 90.2, 0], ["Disney", 87.9, 0], ["oyo", 87.9, 0], ["Nvidia", 82.1, 1], ["Rivian", 81.4, 0], ["Moloco", 80.7, 0], ["Oracle", 75.7, 1]], "87": [["Qualcomm", 100, 1], ["Cadence", 100, 0], ["Sigmoid", 87.3, 0], ["Arista Networks", 78.4, 0], ["ZScaler", 63.2, 0], ["Microsoft", 61.3, 1], ["Autodesk", 59.1, 0], ["TikTok", 58.4, 1], ["josh technology", 58.4, 0], ["Zopsmart", 56.7, 1], ["MathWorks", 56, 0], ["Amazon", 54.5, 1]], "88": [["TikTok", 60.7, 0], ["Adobe", 55.2, 0], ["Bloomberg", 51.9, 1], ["Media.net", 47.8, 1], ["Amazon", 45.6, 1], ["Microsoft", 40.9, 1], ["Snowflake", 38.6, 0], ["Google", 37.9, 1], ["Meta", 29.1, 0], ["Salesforce", 27.6, 0]], "89": [["Baidu", 100, 0], ["DoorDash", 88.5, 0], ["Wix", 87.4, 0], ["Nutanix", 71.3, 0], ["Adobe", 69.3, 0], ["Citadel", 63.9, 0], ["Amazon", 60.1, 1], ["TikTok", 55.8, 1], ["Datadog", 53.3, 0], ["Salesforce", 51.9, 0], ["Meta", 51.5, 1], ["Yandex", 49.4, 0]], "90": [["Yahoo", 100, 0], ["Hive", 87.4, 0], ["Quora", 77.5, 0], ["Nutanix", 71.3, 0], ["LinkedIn", 63.9, 0], ["Uber", 60.2, 0], ["Microsoft", 58.8, 1], ["Citadel", 56.7, 0], ["Amazon", 55.8, 1], ["TikTok", 55.8, 0], ["PhonePe", 52.8, 1], ["General Motors", 52.1, 0]], "91": [["Roblox", 80, 0], ["Docusign", 74.4, 0], ["Zeta", 74.4, 0], ["Nutanix", 71.3, 0], ["Okta", 70.6, 0], ["MathWorks", 65.9, 0], ["Amazon", 62.4, 1], ["tcs", 61.3, 0], ["Snowflake", 59.2, 0], ["Coupang", 57.9, 0], ["Oracle", 52.4, 0], ["Rubrik", 49.9, 0]], "92": [["X", 97, 0], ["Meesho", 67.2, 0], ["Swiggy", 59.1, 0], ["Coupang", 57.9, 0], ["Palo Alto Networks", 49.7, 1], ["Adobe", 44.1, 0], ["Salesforce", 40.9, 0], ["Amazon", 39.6, 1], ["Google", 23.4, 1], ["Apple", 22.3, 0], ["Microsoft", 19.8, 0], ["Bloomberg", 13.5, 0]], "93": [["Splunk", 100, 0], ["Cohesity", 100, 0], ["Tinder", 100, 0], ["IXL", 94.7, 1], ["Citadel", 89.1, 0], ["Okta", 89.1, 0], ["StackAdapt", 83.2, 0], ["WorldQuant", 82.8, 0], ["SIG", 81.1, 0], ["Adobe", 69.3, 1], ["Spotify", 69.2, 1], ["KLA", 68.5, 0]], "94": [["UiPath", 64.4, 0], ["Walmart Labs", 52.9, 0], ["Bloomberg", 49.5, 1], ["Microsoft", 45.5, 1], ["Google", 44.4, 1], ["Amazon", 43.7, 1], ["Meta", 42.6, 1], ["tcs", 41.5, 0]], "95": [["Rakuten", 100, 0], ["Snap", 79.5, 0], ["Morgan Stanley", 53.9, 0], ["Adobe", 44.1, 0], ["Walmart Labs", 42.5, 0], ["Zoho", 42, 0], ["Meta", 39.7, 0], ["Microsoft", 37.5, 1], ["Bloomberg", 37.3, 1], ["LinkedIn", 36.5, 0], ["Oracle", 34.7, 0], ["TikTok", 34.5, 0]], "96": [["Coupang", 68.4, 0], ["Bloomberg", 59, 1], ["Amazon", 50.4, 1], ["Infosys", 50, 1], ["Visa", 48.2, 0], ["Meta", 47.4, 1], ["Google", 46.1, 1], ["Microsoft", 45.5, 1], ["DE Shaw", 37.9, 0], ["Salesforce", 27.6, 1]], "97": [["Dropbox", 92.1, 0], ["Epic Systems", 80.4, 0], ["Flexport", 77.1, 0], ["LinkedIn", 75, 1], ["Tesla", 73.7, 0], ["DE Shaw", 71.4, 0], ["Accenture", 66.3, 0], ["Amazon", 65.7, 1], ["Zoho", 65.4, 0], ["Tekion", 63.3, 0], ["Uber", 63.2, 1], ["Microsoft", 59.1, 1]], "98": [["Mastercard", 93.9, 0], ["TikTok", 74.9, 0], ["Huawei", 66.5, 0], ["Zoho", 65.4, 0], ["Amazon", 60.9, 1], ["Microsoft", 59.9, 1], ["Google", 58.5, 1], ["Bloomberg", 56.4, 1], ["Adobe", 55.2, 0], ["Meta", 48.9, 1], ["Accenture", 43.5, 0], ["Oracle", 40.7, 0]], "99": [["Datadog", 86.7, 0], ["Snowflake", 59.2, 0], ["TikTok", 55.8, 0], ["Snap", 44.8, 0], ["Apple", 35.3, 0], ["Amazon", 35.1, 1], ["Atlassian", 34.3, 0], ["Microsoft", 29.7, 0], ["Oracle", 26.6, 0], ["Meta", 24.3, 0], ["Google", 22.3, 0], ["Bloomberg", 17.9, 0]], "100": [["Snowflake", 89.6, 0], ["Cisco", 84.2, 0], ["Two Sigma", 83.6, 0], ["Zoom", 78.4, 0], ["Uber", 70.4, 1], ["Airbnb", 66.3, 0], ["Aurora", 62.2, 0], ["TikTok", 58.4, 0], ["Snap", 54.8, 0], ["Wix", 51.8, 0], ["Amazon", 51.5, 1], ["Microsoft", 41.9, 0]], "101": [["PhonePe", 52.8, 0], ["DoorDash", 50.9, 0], ["Amazon", 40.2, 1], ["Google", 37, 1], ["Microsoft", 27.7, 0], ["Meta", 27.7, 0], ["Bloomberg", 27.5, 1], ["LinkedIn", 27.3, 0]], "102": [["PornHub", 86.5, 0], ["Nutanix", 59.5, 0], ["Anduril", 49.2, 0], ["Amazon", 46.1, 1], ["Adobe", 44.1, 0], ["Bloomberg", 43.9, 1], ["Google", 40.4, 1], ["Microsoft", 34.7, 1], ["Oracle", 34.7, 0], ["Meta", 33, 1], ["TikTok", 26.1, 0], ["Uber", 21.7, 0]], "103": [["Bloomberg", 35.7, 0], ["Microsoft", 33.2, 0], ["Amazon", 32.4, 1], ["Google", 24.5, 0], ["Meta", 17.8, 1]], "104": [["Two Sigma", 93.2, 0], ["Bloomberg", 54.6, 1], ["Amazon", 50.1, 1], ["Adobe", 44.1, 0], ["Uber", 43.8, 1], ["Microsoft", 40.9, 0], ["Google", 40.4, 1], ["Pinterest", 36.3, 0], ["Meta", 33, 0]], "105": [["Box", 77.1, 1], ["Google", 35.5, 1], ["Bloomberg", 29.9, 0], ["Amazon", 26.6, 1], ["Oracle", 26.6, 0], ["Meta", 26, 0], ["Microsoft", 16.4, 1]], "106": [["Navan", 100, 0], ["Yelp", 94.2, 0], ["Snap", 93.6, 0], ["Reddit", 89.7, 0], ["The Trade Desk", 78.3, 0], ["LinkedIn", 77.6, 0], ["Box", 71.1, 0], ["Okta", 70.6, 0], ["Amazon", 67.1, 1], ["ByteDance", 65.7, 0], ["Apple", 65, 1], ["Citadel", 63.9, 0]], "107": [["Pinterest", 100, 1], ["Netflix", 84.7, 0], ["Compass", 74.4, 0], ["Booking.com", 64.8, 0], ["PhonePe", 63.9, 1], ["Citadel", 63.9, 0], ["eBay", 63.5, 0], ["Yandex", 55, 0], ["Flipkart", 52, 0], ["Palo Alto Networks", 49.7, 0], ["Adobe", 44.1, 0], ["Uber", 43.8, 0]], "108": [["Directi", 100, 0], ["PayPay", 67.5, 0], ["Nutanix", 59.5, 0], ["TikTok", 40.7, 0], ["Uber", 40, 0], ["IBM", 34.6, 0], ["Amazon", 29.1, 0], ["Google", 22.3, 1], ["Microsoft", 12.3, 0], ["Meta", 11.9, 0]], "109": [["Akuna Capital", 97, 0], ["Netflix", 69.4, 0], ["Nvidia", 47.9, 1], ["Salesforce", 40.9, 0], ["Google", 37.5, 1], ["Cisco", 37.1, 0], ["Amazon", 27.9, 1], ["Bloomberg", 21.6, 0], ["Microsoft", 19.8, 0], ["Meta", 15, 0]], "110": [["WeRide", 77.6, 0], ["Google", 40.8, 1], ["Meta", 40.5, 1], ["DoorDash", 28.9, 0], ["Amazon", 27.9, 0], ["Salesforce", 27.6, 0], ["Microsoft", 12.3, 0], ["Bloomberg", 8.3, 0]], "111": [["StackAdapt", 83.2, 1], ["Zeta", 63.9, 0], ["Tesla", 61.5, 1], ["Uber", 35.4, 0], ["TikTok", 34.5, 0], ["Google", 32.6, 0], ["Amazon", 25.2, 1]], "112": [["Stripe", 86, 0], ["Airbnb", 66.3, 0], ["Flipkart", 63.9, 1], ["Expedia", 54.1, 0], ["TikTok", 49.5, 1], ["Snowflake", 47.6, 0], ["Snap", 44.8, 0], ["Amazon", 44.7, 1], ["Apple", 43.2, 0], ["Intuit", 43.1, 0], ["Cisco", 37.1, 0], ["Google", 36, 1]], "113": [["Nielsen", 100, 0], ["Tinkoff", 94, 1], ["HSBC", 92.3, 0], ["tcs", 91.5, 1], ["Cisco", 91.2, 0], ["ZS Associates", 88.4, 0], ["Disney", 87.9, 0], ["DP world", 87.7, 0], ["Wix", 87.4, 0], ["SAP", 87.1, 0], ["PornHub", 86.5, 0], ["Cognizant", 85, 1]], "114": [["Netskope", 100, 0], ["Pure Storage", 97.1, 0], ["Citadel", 95.1, 0], ["BNY Mellon", 64.5, 0], ["Meta", 64.2, 0], ["Akamai", 64.1, 0], ["Walmart Labs", 60.4, 0], ["HCL", 59.7, 0], ["IBM", 55.2, 1], ["Salesforce", 54.5, 0], ["Intuit", 51.8, 0], ["PayPal", 51.2, 0]], "115": [["EPAM Systems", 72.3, 1], ["Snap", 67.6, 0], ["Lyft", 64.4, 1], ["Walmart Labs", 52.9, 0], ["PhonePe", 52.8, 0], ["Uber", 52.4, 0], ["Zoho", 52.2, 0], ["Goldman Sachs", 51.6, 0], ["Infosys", 45, 1], ["Adobe", 44.1, 0], ["Microsoft", 42.9, 1], ["Flipkart", 42.5, 0]], "116": [["Delhivery", 100, 0], ["Adobe", 74.4, 0], ["LinkedIn", 72, 1], ["Siemens", 65, 0], ["Morgan Stanley", 64.3, 0], ["tcs", 63.4, 1], ["HashedIn", 61.7, 0], ["Swiggy", 59.1, 0], ["DE Shaw", 58.3, 0], ["Qualcomm", 57.5, 0], ["Amazon", 53.3, 1], ["Bloomberg", 52.6, 1]], "117": [["eBay", 89.3, 0], ["Dream11", 67.6, 0], ["Amazon", 51.5, 1], ["TikTok", 49.5, 0], ["Bloomberg", 48.7, 1], ["Google", 45.8, 1], ["Microsoft", 43.8, 1], ["Visa", 38.6, 0], ["tcs", 35.5, 0], ["Meta", 35.2, 0], ["Infosys", 29.8, 0], ["Goldman Sachs", 27.7, 0]], "118": [["Geico", 88.4, 0], ["AQR Capital Management", 65.6, 0], ["Apple", 39.6, 0], ["TikTok", 34.5, 0], ["Google", 32, 0], ["Infosys", 29.8, 1], ["Bloomberg", 24.7, 0], ["Amazon", 18, 1], ["Microsoft", 12.3, 0]], "119": [["Mastercard", 93.9, 1], ["PornHub", 86.5, 0], ["Infosys", 45, 1], ["Google", 38.4, 1], ["DE Shaw", 37.9, 0], ["Amazon", 36.7, 1], ["TikTok", 34.5, 0], ["Microsoft", 33.2, 1], ["Salesforce", 27.6, 0], ["Bloomberg", 24.7, 0], ["Meta", 24.3, 0], ["Apple", 22.3, 0]], "120": [["Myntra", 73.3, 0], ["Pinterest", 70.3, 1], ["Nuro", 60, 0], ["ServiceNow", 54.8, 0], ["Meta", 44.6, 1], ["Amazon", 44.2, 1], ["Google", 41.2, 1], ["Microsoft", 38.7, 1], ["Bloomberg", 34, 1]], "121": [["Axon", 78.4, 0], ["eBay", 63.5, 0], ["Zoho", 42, 0], ["Amazon", 40.2, 1], ["Microsoft", 34.7, 0], ["Bloomberg", 32, 0], ["Google", 27.4, 1], ["Meta", 20.2, 0]], "122": [["DoorDash", 92.3, 0], ["WeRide", 77.6, 0], ["Duolingo", 74.3, 0], ["Nutanix", 71.3, 0], ["Adobe", 55.2, 0], ["PhonePe", 52.8, 0], ["EPAM Systems", 50.7, 1], ["Epic Systems", 50.5, 0], ["TikTok", 49.5, 0], ["Meta", 46.8, 0], ["Infosys", 45, 1], ["Visa", 38.6, 1]], "123": [["Swiggy", 100, 1], ["Meesho", 67.2, 0], ["Salesforce", 60.9, 0], ["Coupang", 57.9, 0], ["Zoho", 42, 0], ["Amazon", 38.2, 1], ["Bloomberg", 35.7, 1], ["Microsoft", 33.2, 1], ["Google", 32.6, 1], ["Meta", 31.8, 1], ["tcs", 27.1, 0]], "124": [["Swiggy", 76.7, 0], ["Zoho", 65.4, 0], ["HashedIn", 61.7, 0], ["Infosys", 60.6, 1], ["Cisco", 59.5, 0], ["Axon", 59.1, 0], ["Qualcomm", 57.5, 0], ["Sprinklr", 54.4, 0], ["Amazon", 52.7, 1], ["Samsung", 52.5, 0], ["Flipkart", 52, 0], ["Bloomberg", 51.1, 0]], "125": [["Samsung", 100, 0], ["Snap", 79.5, 0], ["UiPath", 64.4, 0], ["PhonePe", 63.9, 0], ["Paytm", 60.7, 0], ["tcs", 50.3, 0], ["Uber", 43.8, 0], ["Google", 42.2, 1], ["Infosys", 38.6, 1], ["Amazon", 37.5, 1], ["Cisco", 37.1, 0], ["Microsoft", 34.7, 1]], "126": [["Netskope", 100, 0], ["X", 93.7, 0], ["Rokt", 80.7, 0], ["Zoho", 80.6, 0], ["Waymo", 67.1, 0], ["Airbnb", 66.3, 0], ["ByteDance", 59, 0], ["Coupang", 57.9, 0], ["Two Sigma", 57.8, 0], ["Amazon", 54.5, 1], ["Sprinklr", 54.4, 0], ["Bloomberg", 53.9, 1]], "127": [["Groupon", 72.2, 0], ["HashedIn", 72, 0], ["Zoho", 70.1, 0], ["Grab", 65.7, 0], ["ServiceNow", 65.5, 0], ["PhonePe", 63.9, 0], ["eBay", 63.5, 0], ["Nutanix", 59.5, 0], ["Amazon", 58.9, 1], ["Meesho", 57, 1], ["Microsoft", 53.3, 1], ["Flipkart", 52, 1]], "128": [["CME Group", 100, 0], ["Scale AI", 100, 0], ["BitGo", 83.7, 0], ["Sprinklr", 82.3, 1], ["Infosys", 76.4, 1], ["Mastercard", 74.9, 0], ["Flipkart", 71.9, 0], ["Accolite", 70, 0], ["Dream11", 67.6, 0], ["PhonePe", 63.9, 0], ["Tekion", 63.3, 0], ["Adobe", 63.1, 1]], "129": [["Visa", 48.2, 0], ["Bloomberg", 21.6, 1], ["Google", 21, 1], ["Meta", 17.8, 0], ["Amazon", 15.8, 1], ["Microsoft", 12.3, 0]], "130": [["Google", 19.7, 0]], "131": [["Barclays", 61, 0], ["Amazon", 42, 1], ["Infosys", 29.8, 0], ["Microsoft", 22.8, 1], ["LinkedIn", 20.3, 0], ["Google", 18.2, 1], ["Meta", 17.8, 0], ["Bloomberg", 13.5, 0]], "132": [["Alibaba", 100, 0], ["Roku", 86.9, 0], ["PornHub", 86.5, 0], ["HP", 75.3, 0], ["Pwc", 73.4, 0], ["TikTok", 64.8, 0], ["Salesforce", 40.9, 0], ["Meta", 38.9, 1], ["Amazon", 37.5, 1], ["LinkedIn", 36.5, 0], ["Bloomberg", 35.7, 1], ["Microsoft", 34.7, 1]], "133": [["Goldman Sachs", 44.5, 0], ["Google", 19.7, 0]], "134": [["Adobe", 82.4, 0], ["Walmart Labs", 81.7, 0], ["Google", 5, 0]], "135": [["Google", 29.9, 1], ["Bloomberg", 8.3, 0], ["Amazon", 5, 0]], "136": [["SIG", 92.2, 0], ["Rakuten", 88, 0], ["Citigroup", 81.4, 0], ["Qualcomm", 75.7, 0], ["Mastercard", 74.9, 0], ["Zoho", 74.1, 0], ["Nutanix", 71.3, 0], ["Cisco", 70, 0], ["Roblox", 67.1, 0], ["Capital One", 66.3, 0], ["Bloomberg", 65.7, 1], ["Microsoft", 65.5, 1]], "137": [["Wissen Technology", 100, 0], ["RBC", 100, 0], ["Zoho", 98.6, 0], ["Epic Systems", 90.6, 1], ["PornHub", 86.5, 0], ["eBay", 85.8, 0], ["Capital One", 81.7, 0], ["AMD", 78.7, 0], ["TikTok", 72.5, 1], ["josh technology", 69.3, 0], ["The Trade Desk", 69.3, 0], ["tcs", 68.6, 1]], "138": [["Nykaa", 88.9, 0], ["eBay", 76.9, 0], ["ZScaler", 73.1, 0], ["Walmart Labs", 60.4, 0], ["Zoho", 59.6, 0], ["Nutanix", 59.5, 0], ["Autodesk", 59.1, 0], ["Bloomberg", 57.5, 1], ["Meta", 57.1, 1], ["Microsoft", 55.8, 1], ["Amazon", 54.8, 1], ["Google", 50.5, 1]], "139": [["Snowflake", 100, 1], ["BlackRock", 100, 0], ["Nike", 100, 0], ["Jump Trading", 100, 0], ["X", 93.7, 0], ["Swiggy", 82.3, 0], ["Audible", 68.7, 1], ["Airbnb", 66.3, 0], ["Autodesk", 59.1, 0], ["Google", 54.8, 1], ["Microsoft", 54.8, 1], ["Accenture", 53.6, 0]], "140": [["Intuit", 81.7, 0], ["Bloomberg", 58, 1], ["Google", 56.2, 1], ["Meta", 54.6, 1], ["Zoho", 52.2, 0], ["Capgemini", 52.2, 0], ["tcs", 50.3, 0], ["Amazon", 49.4, 1], ["Microsoft", 49.2, 1], ["Visa", 38.6, 0]], "141": [["Wix", 87.4, 0], ["Meta", 84.4, 1], ["eBay", 76.9, 0], ["LinkedIn", 69.7, 0], ["Bloomberg", 61.4, 1], ["tcs", 59, 0], ["Qualcomm", 57.5, 0], ["ServiceNow", 54.8, 0], ["Google", 54.2, 1], ["Microsoft", 53.3, 1], ["Amazon", 53, 1], ["EPAM Systems", 50.7, 0]], "142": [["Nielsen", 100, 0], ["X", 93.7, 0], ["Two Sigma", 93.2, 0], ["Roku", 86.9, 0], ["MakeMyTrip", 64.7, 0], ["Zoho", 59.6, 0], ["ByteDance", 59, 0], ["Pinterest", 57.1, 1], ["EPAM Systems", 50.7, 0], ["Palo Alto Networks", 49.7, 0], ["Meta", 49.3, 0], ["TikTok", 45.5, 0]], "143": [["Pure Storage", 67.1, 0], ["Google", 29.1, 0], ["Amazon", 13.2, 1], ["Meta", 8.5, 0], ["Bloomberg", 8.3, 0]], "144": [["Amdocs", 73.1, 0], ["tcs", 71.6, 0], ["Huawei", 66.5, 0], ["Airbnb", 66.3, 0], ["Bloomberg", 65, 1], ["Amazon", 59.1, 1], ["Google", 57.5, 1], ["Qualcomm", 57.5, 0], ["Cognizant", 57, 0], ["Adobe", 55.2, 0], ["Microsoft", 51.7, 1], ["Meta", 50.7, 1]], "145": [["Box", 88.8, 0], ["Verkada", 60.3, 0], ["Qualcomm", 57.5, 0], ["Apple", 55.2, 0], ["Nvidia", 38.7, 0], ["Microsoft", 34.7, 0], ["IBM", 34.6, 0], ["Google", 31.3, 1], ["Amazon", 30.3, 1], ["Meta", 22.3, 0], ["Bloomberg", 21.6, 0]], "146": [["Qualcomm", 57.5, 0], ["Nvidia", 47.9, 0], ["Microsoft", 31.5, 0], ["Google", 26.5, 1], ["Bloomberg", 24.7, 1], ["Apple", 22.3, 0], ["Amazon", 21.9, 0], ["Meta", 20.2, 0]], "147": [["Qualcomm", 68.1, 0], ["Nvidia", 67.6, 0], ["Airbnb", 66.3, 0], ["Apple", 58.5, 0], ["Anduril", 40.9, 0], ["Amazon", 33.3, 1], ["Google", 25.6, 1], ["Bloomberg", 24.7, 1], ["Meta", 24.3, 0], ["Microsoft", 22.8, 0]], "148": [["Arista Networks", 84.4, 0], ["Revolut", 68, 0], ["HCL", 59.7, 0], ["Nvidia", 54.6, 0], ["Bloomberg", 53.9, 1], ["Amazon", 53.6, 1], ["tcs", 50.3, 1], ["Microsoft", 48.5, 0], ["Google", 45.6, 1], ["Meta", 42.6, 1], ["Zoho", 42, 0], ["Salesforce", 40.9, 0]], "149": [["Hulu", 100, 0], ["Swiggy", 59.1, 0], ["Google", 37, 1], ["IBM", 34.6, 0], ["Amazon", 34.3, 1], ["Bloomberg", 34, 1], ["Microsoft", 22.8, 0], ["Meta", 15, 1]], "150": [["Accenture", 78.2, 0], ["Bloomberg", 74.3, 1], ["tcs", 67, 1], ["Google", 66.3, 1], ["Apple", 63.9, 0], ["Amazon", 63.4, 1], ["Microsoft", 62.6, 1], ["EPAM Systems", 60.2, 0], ["Cognizant", 57, 0], ["Meta", 55.6, 1], ["Capgemini", 52.2, 0], ["Infosys", 45, 0]] } };

// src/data/programs.json
var programs_default = {
  "ibm-rag-agentic": {
    url: "https://www.coursera.org/professional-certificates/ibm-rag-and-agentic-ai",
    courses: [
      {
        slug: "develop-generative-ai-applications-get-started",
        name: "Develop Generative AI Applications: Get Started",
        url: "https://www.coursera.org/learn/develop-generative-ai-applications-get-started",
        hours: 10,
        modules: [
          "Foundations of Generative AI and Prompt Engineering",
          "Introduction to LangChain in GenAI Applications",
          "Build a Generative AI Application with LangChain"
        ]
      },
      {
        slug: "build-rag-applications-get-started",
        name: "Build RAG Applications: Get Started",
        url: "https://www.coursera.org/learn/build-rag-applications-get-started",
        hours: 6.5,
        modules: [
          "Introduction to RAG",
          "Build Apps with RAG",
          "Build RAG Apps with LlamaIndex"
        ]
      },
      {
        slug: "vector-databases-for-rag-an-introduction",
        name: "Vector Databases for RAG: An Introduction",
        url: "https://www.coursera.org/learn/vector-databases-for-rag-an-introduction",
        hours: 9.1,
        modules: [
          "Introduction to Vector Databases and Chroma DB",
          "Vector Databases for Recommendation Systems and RAG"
        ]
      },
      {
        slug: "advanced-rag-with-vector-databases-and-retrievers",
        name: "Advanced RAG with Vector Databases and Retrievers",
        url: "https://www.coursera.org/learn/advanced-rag-with-vector-databases-and-retrievers",
        hours: 7.7,
        modules: [
          "Advanced Retrievers for RAG",
          "Build a Comprehensive RAG Application"
        ]
      },
      {
        slug: "build-multimodal-generative-ai-applications",
        name: "Build Multimodal Generative AI Applications",
        url: "https://www.coursera.org/learn/build-multimodal-generative-ai-applications",
        hours: 8.5,
        modules: [
          "Foundations of Multimodal AI",
          "Integrating Visual and Video Modalities",
          "Advanced Multimodal Applications"
        ]
      },
      {
        slug: "fundamentals-of-building-ai-agents",
        name: "Fundamentals of Building AI Agents",
        url: "https://www.coursera.org/learn/fundamentals-of-building-ai-agents",
        hours: 11.4,
        modules: [
          "Foundations of Tool Calling and Chaining",
          "LCEL and Manual Tool Calling in LangChain",
          "Using Built-in Agents in LangChain"
        ]
      },
      {
        slug: "agentic-ai-with-langchain-and-langgraph",
        name: "Agentic AI with LangChain and LangGraph",
        url: "https://www.coursera.org/learn/agentic-ai-with-langchain-and-langgraph",
        hours: 10.9,
        modules: [
          "Introduction to LangGraph",
          "Build Self-Improving Agents with LangGraph",
          "Multi-Agent Systems and Agentic RAG with LangGraph"
        ]
      },
      {
        slug: "agentic-ai-with-langgraph-crewai-autogen-and-beeai",
        name: "Agentic AI with LangGraph, CrewAI, AutoGen and BeeAI",
        url: "https://www.coursera.org/learn/agentic-ai-with-langgraph-crewai-autogen-and-beeai",
        hours: 13.6,
        modules: [
          "Agentic Frameworks and LangGraph Design Patterns for Effective AI Systems",
          "CrewAI Fundamentals and Advanced Applications",
          "Alternative Agentic Frameworks: BeeAI and AG2 (AutoGen)"
        ]
      },
      {
        slug: "build-ai-agents-using-mcp",
        name: "Build AI Agents using MCP",
        url: "https://www.coursera.org/learn/build-ai-agents-using-mcp",
        hours: 10.1,
        modules: [
          "Getting Started with MCP",
          "MCP Server",
          "MCP Hosts and Clients"
        ]
      },
      {
        slug: "rag-and-agentic-ai-capstone-project",
        name: "RAG and Agentic AI Capstone Project",
        url: "https://www.coursera.org/learn/rag-and-agentic-ai-capstone-project",
        hours: 14.3,
        modules: [
          "Module 1: Build a Structured Generative AI Application",
          "Module 2: Design a Multimodal RAG System",
          "Module 3: Combine Agents into a Multi-Agent System",
          "Module 4: Integrate Agents, RAG, and Tools with MCP",
          "Module 5: Final Project and Course Wrap-Up"
        ]
      }
    ]
  },
  "ml-specialization": {
    url: "https://www.coursera.org/specializations/machine-learning-introduction",
    courses: [
      {
        slug: "machine-learning",
        name: "Supervised Machine Learning: Regression and Classification",
        url: "https://www.coursera.org/learn/machine-learning",
        hours: 33.3,
        modules: [
          "Week 1: Introduction to Machine Learning",
          "Week 2: Regression with multiple input variables",
          "Week 3: Classification"
        ]
      },
      {
        slug: "advanced-learning-algorithms",
        name: "Advanced Learning Algorithms",
        url: "https://www.coursera.org/learn/advanced-learning-algorithms",
        hours: 34.3,
        modules: [
          "Neural Networks",
          "Neural network training",
          "Advice for applying machine learning",
          "Decision trees"
        ]
      },
      {
        slug: "unsupervised-learning-recommenders-reinforcement-learning",
        name: "Unsupervised Learning, Recommenders, Reinforcement Learning",
        url: "https://www.coursera.org/learn/unsupervised-learning-recommenders-reinforcement-learning",
        hours: 27.9,
        modules: [
          "Unsupervised learning",
          "Recommender systems",
          "Reinforcement learning"
        ]
      }
    ]
  },
  "aws-solutions-architect": {
    url: "https://www.coursera.org/professional-certificates/aws-cloud-solutions-architect",
    courses: [
      {
        slug: "aws-cloud-technical-essentials",
        name: "AWS Cloud Technical Essentials",
        url: "https://www.coursera.org/learn/aws-cloud-technical-essentials",
        hours: 20.6,
        modules: [
          "Week 1: AWS Overview and Security",
          "Week 2: Compute & Networking",
          "Week 3: Storage & Databases on AWS",
          "Week 4: Monitoring & Optimization"
        ]
      },
      {
        slug: "architecting-solutions-on-aws",
        name: "Architecting Solutions on AWS",
        url: "https://www.coursera.org/learn/architecting-solutions-on-aws",
        hours: 22.1,
        modules: [
          "Designing a serverless web backend on AWS",
          "Designing a serverless data analytics solution on AWS",
          "Designing a hybrid solution for container based workloads on AWS",
          "Designing a solution following account governance and management best practices"
        ]
      },
      {
        slug: "introduction-to-designing-data-lakes-in-aws",
        name: "Building Data Lakes on AWS",
        url: "https://www.coursera.org/learn/introduction-to-designing-data-lakes-in-aws",
        hours: 11.1,
        modules: [
          "Module 1: Introduction to Data Lakes",
          "Module 2: Data ingestion, cataloging, and preparation",
          "Module 3: Building a data lake with AWS Lake Formation",
          "Module 4: Data processing and analytics",
          "Module 5: AWS Lake Formation additional configurations and capabilities",
          "Module 6: Modern data architecture on AWS"
        ]
      },
      {
        slug: "aws-certified-solutions-architect-associate",
        name: "Exam Prep: AWS Certified Solutions Architect - Associate",
        url: "https://www.coursera.org/learn/aws-certified-solutions-architect-associate",
        hours: 8.5,
        modules: [
          "Welcome to the Course",
          "Domain 1",
          "Domain 2",
          "Domain 3",
          "Domain 4",
          "Determine exam readiness"
        ]
      }
    ]
  },
  "pytorch-deep-learning": {
    url: "https://www.coursera.org/professional-certificates/pytorch-for-deep-learning",
    courses: [
      {
        slug: "pytorch-fundamentals",
        name: "PyTorch: Fundamentals",
        url: "https://www.coursera.org/learn/pytorch-fundamentals",
        hours: 24.2,
        modules: [
          "Getting Started with PyTorch",
          "The PyTorch Workflow",
          "Data Management in PyTorch",
          "Core Neural Network Components"
        ]
      },
      {
        slug: "pytorch-techniques-and-ecosystem-tools",
        name: "PyTorch: Techniques and Ecosystem Tools",
        url: "https://www.coursera.org/learn/pytorch-techniques-and-ecosystem-tools",
        hours: 33,
        modules: [
          "Hyperparameter Optimization",
          "Working with Images using TorchVision",
          "Working with Text using Hugging Face",
          "Efficient Training Pipelines"
        ]
      },
      {
        slug: "pytorch-advanced-architectures-and-deployment",
        name: "PyTorch: Advanced Architectures and Deployment",
        url: "https://www.coursera.org/learn/pytorch-advanced-architectures-and-deployment",
        hours: 30.7,
        modules: [
          "Designing Custom Architectures",
          "Specialized Approaches to Vision in PyTorch",
          "Specialized Approaches to Natural Language Processing in Pytorch",
          "Preparing Models for Deployment in PyTorch"
        ]
      }
    ]
  },
  "ml-in-production": {
    url: "https://www.coursera.org/learn/introduction-to-machine-learning-in-production",
    courses: [
      {
        slug: "introduction-to-machine-learning-in-production",
        name: "Machine Learning in Production",
        url: "https://www.coursera.org/learn/introduction-to-machine-learning-in-production",
        hours: 11.1,
        modules: [
          "Week 1: Overview of the ML Lifecycle and Deployment",
          "Week 2: Modeling Challenges and Strategies",
          "Week 3: Data Definition and Baseline"
        ]
      }
    ]
  },
  "meta-back-end": {
    url: "https://www.coursera.org/professional-certificates/meta-back-end-developer",
    courses: [
      {
        slug: "introduction-to-back-end-development",
        name: "Introduction to Back-End Development",
        url: "https://www.coursera.org/learn/introduction-to-back-end-development",
        hours: 18.9,
        modules: [
          "Get started with web development",
          "Introduction to HTML and CSS",
          "UI Frameworks",
          "End-of-Course Graded Assessment"
        ]
      },
      {
        slug: "programming-in-python",
        name: "Programming in Python",
        url: "https://www.coursera.org/learn/programming-in-python",
        hours: 44.5,
        modules: [
          "Getting started with Python",
          "Basic Programming with Python",
          "Programming paradigms",
          "Modules, packages, libraries and tools",
          "End-of-Course Graded Assessment"
        ]
      },
      {
        slug: "introduction-to-version-control",
        name: "Version Control",
        url: "https://www.coursera.org/learn/introduction-to-version-control",
        hours: 15.7,
        modules: [
          "Software collaboration",
          "Command Line",
          "Working with Git",
          "Graded Assessment"
        ]
      },
      {
        slug: "intro-to-databases-back-end-development",
        name: "Introduction to Databases for Back-End Development",
        url: "https://www.coursera.org/learn/intro-to-databases-back-end-development",
        hours: 27.1,
        modules: [
          "Introduction to Databases",
          "Create, Read, Update and Delete (CRUD) Operations",
          "SQL Operators and sorting and filtering data",
          "Database design",
          "Graded assessment"
        ]
      },
      {
        slug: "django-web-framework",
        name: "Django Web Framework",
        url: "https://www.coursera.org/learn/django-web-framework",
        hours: 43.4,
        modules: [
          "Introduction to Django",
          "Views",
          "Models",
          "Templates",
          "Course summary and graded project assessment"
        ]
      },
      {
        slug: "apis",
        name: "APIs",
        url: "https://www.coursera.org/learn/apis",
        hours: 20.2,
        modules: [
          "REST APIs",
          "Django REST Framework",
          "Advanced API Development",
          "Final Project Assessment"
        ]
      },
      {
        slug: "the-full-stack",
        name: "The Full Stack",
        url: "https://www.coursera.org/learn/the-full-stack",
        hours: 24.4,
        modules: [
          "Introduction to the full stack",
          "Front-end technologies",
          "The full stack using Django",
          "Production environments",
          "Final project"
        ]
      },
      {
        slug: "back-end-developer-capstone",
        name: "Back-End Developer Capstone",
        url: "https://www.coursera.org/learn/back-end-developer-capstone",
        hours: 20.3,
        modules: [
          "Starting the Project",
          "Project Functionality",
          "Security and Testing",
          "Project Assessment"
        ]
      },
      {
        slug: "coding-interview-preparation",
        name: "Coding Interview Preparation",
        url: "https://www.coursera.org/learn/coding-interview-preparation",
        hours: 11.5,
        modules: [
          "Introduction to the coding interview",
          "Introduction to Data Structures",
          "Introduction to Algorithms",
          "Final project"
        ]
      }
    ]
  },
  "deep-learning-specialization": {
    url: "https://www.coursera.org/specializations/deep-learning",
    courses: [
      {
        slug: "neural-networks-deep-learning",
        name: "Neural Networks and Deep Learning",
        url: "https://www.coursera.org/learn/neural-networks-deep-learning",
        hours: 24.6,
        modules: [
          "Introduction to Deep Learning",
          "Neural Networks Basics",
          "Shallow Neural Networks",
          "Deep Neural Networks"
        ]
      },
      {
        slug: "deep-neural-network",
        name: "Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization",
        url: "https://www.coursera.org/learn/deep-neural-network",
        hours: 23.6,
        modules: [
          "Practical Aspects of Deep Learning",
          "Optimization Algorithms",
          "Hyperparameter Tuning, Batch Normalization and Programming Frameworks"
        ]
      },
      {
        slug: "machine-learning-projects",
        name: "Structuring Machine Learning Projects",
        url: "https://www.coursera.org/learn/machine-learning-projects",
        hours: 6.6,
        modules: [
          "ML Strategy",
          "ML Strategy"
        ]
      },
      {
        slug: "convolutional-neural-networks",
        name: "Convolutional Neural Networks",
        url: "https://www.coursera.org/learn/convolutional-neural-networks",
        hours: 35.7,
        modules: [
          "Foundations of Convolutional Neural Networks",
          "Deep Convolutional Models: Case Studies",
          "Object Detection",
          "Special Applications: Face recognition & Neural Style Transfer"
        ]
      },
      {
        slug: "nlp-sequence-models",
        name: "Sequence Models",
        url: "https://www.coursera.org/learn/nlp-sequence-models",
        hours: 37.1,
        modules: [
          "Recurrent Neural Networks",
          "Natural Language Processing & Word Embeddings",
          "Sequence Models & Attention Mechanism",
          "Transformer Network"
        ]
      }
    ]
  },
  "ibm-data-engineering": {
    url: "https://www.coursera.org/professional-certificates/ibm-data-engineer",
    courses: [
      {
        slug: "introduction-to-data-engineering",
        name: "Introduction to Data Engineering",
        url: "https://www.coursera.org/learn/introduction-to-data-engineering",
        hours: 14.1,
        modules: [
          "What is Data Engineering?",
          "The Data Engineering Ecosystem",
          "Data Engineering Lifecycle",
          "Career Opportunities and Data Engineering in Action"
        ]
      },
      {
        slug: "python-for-applied-data-science-ai",
        name: "Python for Data Science & AI: Hands-On Development",
        url: "https://www.coursera.org/learn/python-for-applied-data-science-ai",
        hours: 24.3,
        modules: [
          "Python Basics",
          "Python Data Structures",
          "Python Programming Fundamentals",
          "Working with Data in Python",
          "APIs and Data Collection"
        ]
      },
      {
        slug: "python-project-for-data-engineering",
        name: "Python Project for Data Engineering",
        url: "https://www.coursera.org/learn/python-project-for-data-engineering",
        hours: 10.3,
        modules: [
          "Extract, Transform, Load (ETL)",
          "Final Project",
          "[Optional] Python Coding Practices and Packaging Concepts"
        ]
      },
      {
        slug: "introduction-to-relational-databases",
        name: "Introduction to Relational Databases (RDBMS)",
        url: "https://www.coursera.org/learn/introduction-to-relational-databases",
        hours: 16.4,
        modules: [
          "Relational Database Concepts",
          "Using Relational Databases",
          "MySQL and PostgreSQL",
          "Final Project and Assessment"
        ]
      },
      {
        slug: "sql-data-science",
        name: "Databases and SQL for Data Science with Python",
        url: "https://www.coursera.org/learn/sql-data-science",
        hours: 18.2,
        modules: [
          "Getting Started with SQL",
          "Introduction to Relational Databases and Tables",
          "Intermediate SQL",
          "Accessing Databases using Python",
          "Course Assignment",
          "Bonus Module: Advanced SQL for Data Engineers"
        ]
      },
      {
        slug: "hands-on-introduction-to-linux-commands-and-shell-scripting",
        name: "Hands-on Introduction to Linux Commands and Shell Scripting",
        url: "https://www.coursera.org/learn/hands-on-introduction-to-linux-commands-and-shell-scripting",
        hours: 17.1,
        modules: [
          "Introduction to Linux",
          "Introduction to Linux Commands",
          "Introduction to Shell Scripting",
          "Final Project and Final Exam"
        ]
      },
      {
        slug: "relational-database-administration",
        name: "Relational Database Administration (DBA)",
        url: "https://www.coursera.org/learn/relational-database-administration",
        hours: 21.4,
        modules: [
          "Introduction to Database Management",
          "Managing Databases",
          "Monitoring and Optimization",
          "Troubleshooting & Automation",
          "Final Assignment and Final Exam"
        ]
      },
      {
        slug: "etl-and-data-pipelines-shell-airflow-kafka",
        name: "ETL and Data Pipelines with Shell, Airflow and Kafka",
        url: "https://www.coursera.org/learn/etl-and-data-pipelines-shell-airflow-kafka",
        hours: 17.9,
        modules: [
          "Data Processing Techniques",
          "ETL & Data Pipelines: Tools and Techniques",
          "Building Data Pipelines using Airflow",
          "Building Streaming Pipelines using Kafka",
          "Final Assignment"
        ]
      },
      {
        slug: "data-warehouse-fundamentals",
        name: "Data Warehouse Fundamentals",
        url: "https://www.coursera.org/learn/data-warehouse-fundamentals",
        hours: 15.3,
        modules: [
          "Data Warehouses, Data Marts, and Data Lakes",
          "Designing, Modeling, and Implementing Data Warehouses",
          "Final Assignment and Final Quiz"
        ]
      },
      {
        slug: "bi-dashboards-with-ibm-cognos-analytics-and-google-looker",
        name: "BI Dashboards with IBM Cognos Analytics and Google Looker",
        url: "https://www.coursera.org/learn/bi-dashboards-with-ibm-cognos-analytics-and-google-looker",
        hours: 12.1,
        modules: [
          "IBM Cognos Analytics for Data Analysis and Visualization",
          "Data Visualizations and Dashboards with Google Looker Studio",
          "Final Project, Final Exam, and Course Wrap-Up"
        ]
      },
      {
        slug: "introduction-to-nosql-databases",
        name: "Introduction to NoSQL Databases",
        url: "https://www.coursera.org/learn/introduction-to-nosql-databases",
        hours: 18.5,
        modules: [
          "Introducing NoSQL",
          "Introducing MongoDB: An Open-Source NoSQL Database",
          "Introducing Apache Cassandra: An Open-Source NoSQL Database",
          "Final Project: Working with NoSQL Databases",
          "[Optional] Introducing IBM Cloudant: A NoSQL DBaaS"
        ]
      },
      {
        slug: "introduction-to-big-data-with-spark-hadoop",
        name: "Introduction to Big Data with Spark and Hadoop",
        url: "https://www.coursera.org/learn/introduction-to-big-data-with-spark-hadoop",
        hours: 19.5,
        modules: [
          "What Is Big Data?",
          "Introduction to the Hadoop Ecosystem",
          "Apache Spark",
          "DataFrames and Spark SQL",
          "Development and Runtime Environment Options",
          "Monitoring and Tuning",
          "Final Project and Assessment"
        ]
      },
      {
        slug: "machine-learning-with-apache-spark",
        name: "Machine Learning with Apache Spark",
        url: "https://www.coursera.org/learn/machine-learning-with-apache-spark",
        hours: 15.9,
        modules: [
          "Get Started with Machine Learning",
          "Machine Learning with Apache Spark",
          "Data Engineering for Machine Learning using Apache Spark",
          "Final Project"
        ]
      },
      {
        slug: "data-enginering-capstone-project",
        name: "Data Engineering Capstone Project",
        url: "https://www.coursera.org/learn/data-enginering-capstone-project",
        hours: 17.8,
        modules: [
          "Data Platform Architecture and OLTP Database",
          "Querying Data in NoSQL Databases",
          "Build a Data Warehouse",
          "Data Analytics",
          "ETL & Data Pipelines",
          "Big Data Analytics with Spark",
          "Final Project"
        ]
      },
      {
        slug: "generative-ai-elevate-your-data-engineering-career",
        name: "Generative AI: Elevate your Data Engineering Career",
        url: "https://www.coursera.org/learn/generative-ai-elevate-your-data-engineering-career",
        hours: 13.3,
        modules: [
          "Data Engineering and Generative AI",
          "Use of Generative AI for Data Engineering",
          "Final Project and Exam"
        ]
      },
      {
        slug: "data-engineering-career-guide-and-interview-preparation",
        name: "Data Engineering Career Guide and Interview Preparation",
        url: "https://www.coursera.org/learn/data-engineering-career-guide-and-interview-preparation",
        hours: 11.3,
        modules: [
          "Building a Foundation",
          "Applying and Preparing to Interview",
          "Interviewing",
          "Course Wrap-up"
        ]
      }
    ]
  },
  "meta-front-end": {
    url: "https://www.coursera.org/professional-certificates/meta-front-end-developer",
    courses: [
      {
        slug: "introduction-to-front-end-development",
        name: "Introduction to Front-End Development",
        url: "https://www.coursera.org/learn/introduction-to-front-end-development",
        hours: 18.8,
        modules: [
          "Get started with web development",
          "Introduction to HTML and CSS",
          "UI Frameworks",
          "End-of-Course Graded Assessment"
        ]
      },
      {
        slug: "programming-with-javascript",
        name: "Programming with JavaScript",
        url: "https://www.coursera.org/learn/programming-with-javascript",
        hours: 47.8,
        modules: [
          "Introduction to Javascript",
          "The Building Blocks of a Program",
          "Programming Paradigms",
          "Testing",
          "End-of-Course Graded Assessment"
        ]
      },
      {
        slug: "introduction-to-version-control",
        name: "Version Control",
        url: "https://www.coursera.org/learn/introduction-to-version-control",
        hours: 15.7,
        modules: [
          "Software collaboration",
          "Command Line",
          "Working with Git",
          "Graded Assessment"
        ]
      },
      {
        slug: "html-and-css-in-depth",
        name: "HTML and CSS in depth",
        url: "https://www.coursera.org/learn/html-and-css-in-depth",
        hours: 28.9,
        modules: [
          "HTML in depth",
          "Interactive CSS",
          "Graded Assessment"
        ]
      },
      {
        slug: "react-basics",
        name: "React Basics",
        url: "https://www.coursera.org/learn/react-basics",
        hours: 29.7,
        modules: [
          "React Components",
          "Data and State",
          "Navigation, Updating and Assets in React.js",
          "Your first React app"
        ]
      },
      {
        slug: "advanced-react",
        name: "Advanced React",
        url: "https://www.coursera.org/learn/advanced-react",
        hours: 26.3,
        modules: [
          "Components",
          "React Hooks and Custom Hooks",
          "JSX and testing",
          "Final project"
        ]
      },
      {
        slug: "principles-of-ux-ui-design",
        name: "Principles of UX/UI Design",
        url: "https://www.coursera.org/learn/principles-of-ux-ui-design",
        hours: 20.7,
        modules: [
          "Introduction to UX and UI Design",
          "Evaluating Interactive Design",
          "Applied Design Fundamentals",
          "Designing your UI",
          "Course Summary and Final Assessment"
        ]
      },
      {
        slug: "meta-front-end-developer-capstone",
        name: "Front-End Developer Capstone",
        url: "https://www.coursera.org/learn/meta-front-end-developer-capstone",
        hours: 27.3,
        modules: [
          "Starting the project",
          "Project foundations",
          "Project functionality",
          "Project Assessment"
        ]
      },
      {
        slug: "coding-interview-preparation",
        name: "Coding Interview Preparation",
        url: "https://www.coursera.org/learn/coding-interview-preparation",
        hours: 11.5,
        modules: [
          "Introduction to the coding interview",
          "Introduction to Data Structures",
          "Introduction to Algorithms",
          "Final project"
        ]
      }
    ]
  },
  "ibm-full-stack": {
    url: "https://www.coursera.org/professional-certificates/ibm-full-stack-cloud-developer",
    courses: [
      {
        slug: "introduction-to-software-engineering",
        name: "Introduction to Software Engineering",
        url: "https://www.coursera.org/learn/introduction-to-software-engineering",
        hours: 14.5,
        modules: [
          "The Software Development Lifecycle",
          "Introduction to Software Development",
          "Basics of Programming",
          "Software Architecture, Design, and Patterns",
          "Job Opportunities and Skillsets in Software Engineering",
          "Final Quiz and Final Project"
        ]
      },
      {
        slug: "introduction-to-cloud",
        name: "Introduction to Cloud Computing",
        url: "https://www.coursera.org/learn/introduction-to-cloud",
        hours: 12.3,
        modules: [
          "Overview of Cloud Computing",
          "Cloud Computing Models",
          "Components of Cloud Computing",
          "Emergent Trends and Practices",
          "Cloud Security, Monitoring, Case Studies, Jobs",
          "Final Project and Assignment"
        ]
      },
      {
        slug: "introduction-html-css-javascript",
        name: "Introduction to HTML, CSS, & JavaScript",
        url: "https://www.coursera.org/learn/introduction-html-css-javascript",
        hours: 14.7,
        modules: [
          "HTML Overview",
          "CSS Overview & HTML5 Elements",
          "JavaScript Programming for Web Applications",
          "Final Project"
        ]
      },
      {
        slug: "getting-started-with-git-and-github",
        name: "Getting Started with Git and GitHub",
        url: "https://www.coursera.org/learn/getting-started-with-git-and-github",
        hours: 10.5,
        modules: [
          "Git and GitHub Fundamentals",
          "Git Commands and Managing GitHub Projects",
          "Final Project and Assessment",
          "[Optional] Working with GitHub from Your Windows Desktop"
        ]
      },
      {
        slug: "developing-frontend-apps-with-react",
        name: "Developing Front-End Apps with React",
        url: "https://www.coursera.org/learn/developing-frontend-apps-with-react",
        hours: 15.8,
        modules: [
          "Introduction to React and Class Components",
          "Understanding Function Components with Array and DOM Manipulation",
          "In-depth Understanding of Advanced React Functionality",
          "Practice, Final Project, and Submission and Evaluation"
        ]
      },
      {
        slug: "developing-backend-apps-with-nodejs-and-express",
        name: "Developing Back-End Apps with Node.js and Express",
        url: "https://www.coursera.org/learn/developing-backend-apps-with-nodejs-and-express",
        hours: 13.7,
        modules: [
          "Introduction to Server-Side JavaScript",
          "Asynchronous I/O with callback programming",
          "Express Web Application Framework",
          "Final Project"
        ]
      },
      {
        slug: "python-for-applied-data-science-ai",
        name: "Python for Data Science & AI: Hands-On Development",
        url: "https://www.coursera.org/learn/python-for-applied-data-science-ai",
        hours: 24.3,
        modules: [
          "Python Basics",
          "Python Data Structures",
          "Python Programming Fundamentals",
          "Working with Data in Python",
          "APIs and Data Collection"
        ]
      },
      {
        slug: "python-project-for-ai-application-development",
        name: "Build & Deploy AI Applications with Python & Flask",
        url: "https://www.coursera.org/learn/python-project-for-ai-application-development",
        hours: 12.2,
        modules: [
          "Python Coding Practices and Packaging Concepts",
          "Web App Deployment using Flask",
          "Creating and Deploying an AI Application with Flask"
        ]
      },
      {
        slug: "developing-applications-with-sql-databases-and-django",
        name: "Django Application Development with SQL and Databases",
        url: "https://www.coursera.org/learn/developing-applications-with-sql-databases-and-django",
        hours: 15.2,
        modules: [
          "Getting Started with SQL & Relational Databases",
          "ORM: Bridging the Gap Between the Real World and Relational Model",
          "Full-stack Django Development",
          "Consolidate and Deploy Your Django App",
          "Final Project: Enhance Online Course App with New Features"
        ]
      },
      {
        slug: "ibm-containers-docker-kubernetes-openshift",
        name: "Introduction to Containers w/ Docker, Kubernetes & OpenShift",
        url: "https://www.coursera.org/learn/ibm-containers-docker-kubernetes-openshift",
        hours: 17.3,
        modules: [
          "Containers and Containerization",
          "Kubernetes Basics",
          "Managing Applications with Kubernetes",
          "The Kubernetes Ecosystem: OpenShift, Istio, etc.",
          "Final Assignment"
        ]
      },
      {
        slug: "applications-development-microservices-serverless-openshift",
        name: "Application Development using Microservices and Serverless",
        url: "https://www.coursera.org/learn/applications-development-microservices-serverless-openshift",
        hours: 16.3,
        modules: [
          "Introduction to Microservices",
          "Web API Essentials: REST API and GraphQL",
          "Serverless Overview",
          "Create and Deploy Microservices using Serverless",
          "Final Project",
          "Optional: OpenShift Essentials/Working with OpenShift and Istio"
        ]
      },
      {
        slug: "ibm-cloud-native-full-stack-development-capstone",
        name: "Full Stack Application Development Capstone Project",
        url: "https://www.coursera.org/learn/ibm-cloud-native-full-stack-development-capstone",
        hours: 17.5,
        modules: [
          "Application - Static Pages",
          "Application - User Management",
          "Back End Services",
          "Application - Dynamic Pages",
          "CI/CD, Containerize & Deploy to Kubernetes",
          "Share Your Project",
          "Enhancement of Car Dealership Portal"
        ]
      },
      {
        slug: "full-stack-software-developer-assessment",
        name: "Full Stack Software Developer Assessment",
        url: "https://www.coursera.org/learn/full-stack-software-developer-assessment",
        hours: 6.7,
        modules: [
          "Review and Exam Preparation",
          "Assessment for Application Cloud Developer"
        ]
      },
      {
        slug: "generative-ai-elevate-software-development-career",
        name: "Generative AI: Elevate your Software Development Career",
        url: "https://www.coursera.org/learn/generative-ai-elevate-software-development-career",
        hours: 23.4,
        modules: [
          "Generative AI Basics for Software Development",
          "Generative AI for Software Architecture and Code Generation",
          "Generative AI for Software Development Workflows and Its Considerations",
          "Agentic AI and Vibe Coding",
          "Final Project"
        ]
      },
      {
        slug: "software-developer-career-guide-and-interview-preparation",
        name: "Software Developer Career Guide and Interview Preparation",
        url: "https://www.coursera.org/learn/software-developer-career-guide-and-interview-preparation",
        hours: 11.4,
        modules: [
          "Building a Foundation",
          "Applying and Preparing for an Interview",
          "Interviewing"
        ]
      }
    ]
  },
  "meta-android": {
    url: "https://www.coursera.org/professional-certificates/meta-android-developer",
    courses: [
      {
        slug: "introduction-to-android-mobile-application-development",
        name: "Introduction to Android Mobile Application Development",
        url: "https://www.coursera.org/learn/introduction-to-android-mobile-application-development",
        hours: 11.6,
        modules: [
          "Introduction to Mobile Application Development",
          "Emulation and Development",
          "Building the app"
        ]
      },
      {
        slug: "introduction-to-version-control",
        name: "Version Control",
        url: "https://www.coursera.org/learn/introduction-to-version-control",
        hours: 15.7,
        modules: [
          "Software collaboration",
          "Command Line",
          "Working with Git",
          "Graded Assessment"
        ]
      },
      {
        slug: "meta-programming-fundamentals-kotlin",
        name: "Programming Fundamentals in Kotlin",
        url: "https://www.coursera.org/learn/meta-programming-fundamentals-kotlin",
        hours: 24.7,
        modules: [
          "Introduction to Programming in Kotlin",
          "Functions, classes and objects",
          "Advanced classes, nullability and collections",
          "Graded assessment"
        ]
      },
      {
        slug: "principles-of-ux-ui-design",
        name: "Principles of UX/UI Design",
        url: "https://www.coursera.org/learn/principles-of-ux-ui-design",
        hours: 20.7,
        modules: [
          "Introduction to UX and UI Design",
          "Evaluating Interactive Design",
          "Applied Design Fundamentals",
          "Designing your UI",
          "Course Summary and Final Assessment"
        ]
      },
      {
        slug: "create-the-user-interface-android-studio",
        name: "Create the User Interface in Android Studio",
        url: "https://www.coursera.org/learn/create-the-user-interface-android-studio",
        hours: 35.6,
        modules: [
          "Basic UI creation in Android",
          "Building UI with Jetpack Compose",
          "Advanced UI with Jetpack Compose",
          "UI Styling",
          "Final Project"
        ]
      },
      {
        slug: "advanced-programming-in-kotlin",
        name: "Advanced Programming in Kotlin",
        url: "https://www.coursera.org/learn/advanced-programming-in-kotlin",
        hours: 19.7,
        modules: [
          "Kotlin and Android",
          "Advanced Object-Oriented Features",
          "Functional Programming",
          "Final Project"
        ]
      },
      {
        slug: "working-with-data-in-android",
        name: "Working with Data in Android",
        url: "https://www.coursera.org/learn/working-with-data-in-android",
        hours: 27.2,
        modules: [
          "Introduction to REST APIs",
          "Interacting with REST APIs in Android",
          "Introduction to Databases & SQL",
          "SQL Data in Android",
          "Final Project"
        ]
      },
      {
        slug: "mobile-development-and-javascript",
        name: "Mobile Development and JavaScript",
        url: "https://www.coursera.org/learn/mobile-development-and-javascript",
        hours: 45.3,
        modules: [
          "Introduction to JavaScript",
          "The Building Blocks of a Program",
          "Programming Paradigms",
          "Testing and Compatibility",
          "Final Project"
        ]
      },
      {
        slug: "react-basics",
        name: "React Basics",
        url: "https://www.coursera.org/learn/react-basics",
        hours: 29.7,
        modules: [
          "React Components",
          "Data and State",
          "Navigation, Updating and Assets in React.js",
          "Your first React app"
        ]
      },
      {
        slug: "react-native-course",
        name: "React Native",
        url: "https://www.coursera.org/learn/react-native-course",
        hours: 38.1,
        modules: [
          "Introduction to React Native",
          "Lists and Text Input in React Native",
          "Pressable, Images and Hooks in React Native",
          "React Navigation",
          "Final project assessment"
        ]
      },
      {
        slug: "android-app-capstone",
        name: "Android App Capstone",
        url: "https://www.coursera.org/learn/android-app-capstone",
        hours: 14.9,
        modules: [
          "Starting the Project",
          "Project Functionality",
          "Project Assessment"
        ]
      },
      {
        slug: "coding-interview-preparation",
        name: "Coding Interview Preparation",
        url: "https://www.coursera.org/learn/coding-interview-preparation",
        hours: 11.5,
        modules: [
          "Introduction to the coding interview",
          "Introduction to Data Structures",
          "Introduction to Algorithms",
          "Final project"
        ]
      }
    ]
  },
  "google-data-analytics": {
    url: "https://www.coursera.org/professional-certificates/google-data-analytics",
    courses: [
      {
        slug: "foundations-data",
        name: "Foundations: Data, Data, Everywhere",
        url: "https://www.coursera.org/learn/foundations-data",
        hours: 12.7,
        modules: [
          "Introducing data analytics and analytical thinking",
          "The wonderful world of data",
          "Set up your data analytics toolbox",
          "Become a fair and impactful data professional"
        ]
      },
      {
        slug: "ask-questions-make-decisions",
        name: "Ask Questions to Make Data-Driven Decisions",
        url: "https://www.coursera.org/learn/ask-questions-make-decisions",
        hours: 15.3,
        modules: [
          "Ask effective questions",
          "Make data-driven decisions",
          "Spreadsheet magic",
          "Always remember the stakeholder"
        ]
      },
      {
        slug: "data-preparation",
        name: "Prepare Data for Exploration",
        url: "https://www.coursera.org/learn/data-preparation",
        hours: 18.6,
        modules: [
          "Data types and structures",
          "Data responsibility",
          "Database essentials",
          "Organize and protect data",
          "Engage in the data community"
        ]
      },
      {
        slug: "process-data",
        name: "Process Data from Dirty to Clean",
        url: "https://www.coursera.org/learn/process-data",
        hours: 16.4,
        modules: [
          "The importance of integrity",
          "Clean data for more accurate insights",
          "Data cleaning with SQL",
          "Verify and report on cleaning results",
          "Add data to your resume",
          "Course wrap-up"
        ]
      },
      {
        slug: "analyze-data",
        name: "Analyze Data to Answer Questions",
        url: "https://www.coursera.org/learn/analyze-data",
        hours: 24.9,
        modules: [
          "Organize data for more effective analysis",
          "Format and adjust data",
          "Aggregate data for analysis",
          "Perform data calculations"
        ]
      },
      {
        slug: "visualize-data",
        name: "Share Data Through the Art of Visualization",
        url: "https://www.coursera.org/learn/visualize-data",
        hours: 18.6,
        modules: [
          "Visualize data",
          "Create data visualizations with Tableau",
          "Craft data stories",
          "Develop presentations and slideshows"
        ]
      },
      {
        slug: "introduction-to-data-analysis-using-python",
        name: "Introduction to Data Analysis Using Python",
        url: "https://www.coursera.org/learn/introduction-to-data-analysis-using-python",
        hours: 27.1,
        modules: [
          "Hello, Python!",
          "Functions and conditional statements",
          "Loops and strings",
          "Data structures in Python"
        ]
      },
      {
        slug: "google-data-analytics-capstone",
        name: "Google Data Analytics Capstone: Complete a Case Study",
        url: "https://www.coursera.org/learn/google-data-analytics-capstone",
        hours: 10.7,
        modules: [
          "Learn about capstone basics",
          "Optional: Build your portfolio",
          "Optional: Use your portfolio",
          "Put your certificate to work"
        ]
      },
      {
        slug: "accelerate-your-job-search-with-ai",
        name: "Accelerate Your Job Search with AI",
        url: "https://www.coursera.org/learn/accelerate-your-job-search-with-ai",
        hours: 6,
        modules: [
          "Uncover Your Transferable Skills with AI",
          "Plan Your Job Search with AI",
          "Manage Your Job Applications with AI",
          "Prepare and Practice for Interviews with AI"
        ]
      }
    ]
  },
  "ibm-data-science": {
    url: "https://www.coursera.org/professional-certificates/ibm-data-science",
    courses: [
      {
        slug: "what-is-datascience",
        name: "Data Science Foundations: Tools, Careers & Real-World Applications",
        url: "https://www.coursera.org/learn/what-is-datascience",
        hours: 11.9,
        modules: [
          "Defining Data Science and What Data Scientists Do",
          "Data Science Topics",
          "Applications and Careers in Data Science",
          "Data literacy for Data Science (Optional)"
        ]
      },
      {
        slug: "open-source-tools-for-data-science",
        name: "Essential Tools for Data Scientists: Git, Jupyter & More",
        url: "https://www.coursera.org/learn/open-source-tools-for-data-science",
        hours: 16.3,
        modules: [
          "Overview of Data Science Tools",
          "Languages of Data Science",
          "Packages, APIs, Data Sets, and Models",
          "Jupyter Notebooks and JupyterLab",
          "RStudio & GitHub",
          "Final Project and Submission"
        ]
      },
      {
        slug: "data-science-methodology",
        name: "Data Science Methodology: Apply the Framework in Real Projects",
        url: "https://www.coursera.org/learn/data-science-methodology",
        hours: 8.8,
        modules: [
          "From Problem to Approach and From Requirements to Collection",
          "From Understanding to Preparation and From Modeling to Evaluation",
          "From Deployment to Feedback and Final Evaluation",
          "Final Project and Assessment"
        ]
      },
      {
        slug: "python-for-applied-data-science-ai",
        name: "Python for Data Science & AI: Hands-On Development",
        url: "https://www.coursera.org/learn/python-for-applied-data-science-ai",
        hours: 24.3,
        modules: [
          "Python Basics",
          "Python Data Structures",
          "Python Programming Fundamentals",
          "Working with Data in Python",
          "APIs and Data Collection"
        ]
      },
      {
        slug: "python-project-for-data-science",
        name: "Python Project for Data Science",
        url: "https://www.coursera.org/learn/python-project-for-data-science",
        hours: 7.3,
        modules: [
          "Crowdsourcing Short squeeze Dashboard",
          "Final Project"
        ]
      },
      {
        slug: "sql-data-science",
        name: "Databases and SQL for Data Science with Python",
        url: "https://www.coursera.org/learn/sql-data-science",
        hours: 18.2,
        modules: [
          "Getting Started with SQL",
          "Introduction to Relational Databases and Tables",
          "Intermediate SQL",
          "Accessing Databases using Python",
          "Course Assignment",
          "Bonus Module: Advanced SQL for Data Engineers"
        ]
      },
      {
        slug: "data-analysis-with-python",
        name: "Data Analysis with Python: From Raw Data to Insights",
        url: "https://www.coursera.org/learn/data-analysis-with-python",
        hours: 16,
        modules: [
          "Importing Data Sets",
          "Data Wrangling",
          "Exploratory Data Analysis",
          "Model Development",
          "Model Evaluation and Refinement",
          "Final Assignment"
        ]
      },
      {
        slug: "python-for-data-visualization",
        name: "Data Visualization with Python: Hands-On Projects",
        url: "https://www.coursera.org/learn/python-for-data-visualization",
        hours: 18.6,
        modules: [
          "Introduction to Data Visualization Tools",
          "Basic and Specialized Visualization Tools",
          "Advanced Visualizations and Geospatial Data",
          "Creating Dashboards with Plotly and Dash",
          "Final Project and Exam"
        ]
      },
      {
        slug: "machine-learning-with-python",
        name: "Machine Learning with Python: Build Real-World ML Models",
        url: "https://www.coursera.org/learn/machine-learning-with-python",
        hours: 20.4,
        modules: [
          "Introduction to Machine Learning",
          "Linear and Logistic Regression",
          "Building Supervised Learning Models",
          "Building Unsupervised Learning Models",
          "Evaluating and Validating Machine Learning Models",
          "Final Project and Exam"
        ]
      },
      {
        slug: "applied-data-science-capstone",
        name: "Applied Data Science Capstone",
        url: "https://www.coursera.org/learn/applied-data-science-capstone",
        hours: 14.1,
        modules: [
          "Introduction",
          "Exploratory Data Analysis (EDA)",
          "Interactive Visual Analytics and Dashboard",
          "Predictive Analysis (Classification)",
          "Present Your Data-Driven Insights"
        ]
      },
      {
        slug: "generative-ai-elevate-your-data-science-career",
        name: "Generative AI: Elevate Your Data Science Career",
        url: "https://www.coursera.org/learn/generative-ai-elevate-your-data-science-career",
        hours: 15,
        modules: [
          "Data Science and Generative AI",
          "Use of Generative AI for Data Science",
          "Final Project and Exam"
        ]
      },
      {
        slug: "career-guide-and-interview-prep-for-data-science-pc",
        name: "Data Scientist Career Guide and Interview Preparation",
        url: "https://www.coursera.org/learn/career-guide-and-interview-prep-for-data-science-pc",
        hours: 9.2,
        modules: [
          "Building a Foundation",
          "Applying and Preparing to Interview",
          "Interviewing"
        ]
      }
    ]
  },
  "ibm-devops": {
    url: "https://www.coursera.org/professional-certificates/devops-and-software-engineering",
    courses: [
      {
        slug: "intro-to-devops",
        name: "Introduction to DevOps",
        url: "https://www.coursera.org/learn/intro-to-devops",
        hours: 9.1,
        modules: [
          "Overview of DevOps",
          "Thinking DevOps",
          "Working DevOps",
          "Organizing for DevOps",
          "Measuring DevOps",
          "Case Studies and Final Exam"
        ]
      },
      {
        slug: "introduction-to-cloud",
        name: "Introduction to Cloud Computing",
        url: "https://www.coursera.org/learn/introduction-to-cloud",
        hours: 12.3,
        modules: [
          "Overview of Cloud Computing",
          "Cloud Computing Models",
          "Components of Cloud Computing",
          "Emergent Trends and Practices",
          "Cloud Security, Monitoring, Case Studies, Jobs",
          "Final Project and Assignment"
        ]
      },
      {
        slug: "agile-development-and-scrum",
        name: "Introduction to Agile Development and Scrum",
        url: "https://www.coursera.org/learn/agile-development-and-scrum",
        hours: 12.4,
        modules: [
          "Introduction to Agile and Scrum",
          "Agile Planning",
          "Daily Execution",
          "Final Project - Create an Agile Plan with ZenHub or Github Projects"
        ]
      },
      {
        slug: "introduction-to-software-engineering",
        name: "Introduction to Software Engineering",
        url: "https://www.coursera.org/learn/introduction-to-software-engineering",
        hours: 14.5,
        modules: [
          "The Software Development Lifecycle",
          "Introduction to Software Development",
          "Basics of Programming",
          "Software Architecture, Design, and Patterns",
          "Job Opportunities and Skillsets in Software Engineering",
          "Final Quiz and Final Project"
        ]
      },
      {
        slug: "getting-started-with-git-and-github",
        name: "Getting Started with Git and GitHub",
        url: "https://www.coursera.org/learn/getting-started-with-git-and-github",
        hours: 10.5,
        modules: [
          "Git and GitHub Fundamentals",
          "Git Commands and Managing GitHub Projects",
          "Final Project and Assessment",
          "[Optional] Working with GitHub from Your Windows Desktop"
        ]
      },
      {
        slug: "hands-on-introduction-to-linux-commands-and-shell-scripting",
        name: "Hands-on Introduction to Linux Commands and Shell Scripting",
        url: "https://www.coursera.org/learn/hands-on-introduction-to-linux-commands-and-shell-scripting",
        hours: 17.1,
        modules: [
          "Introduction to Linux",
          "Introduction to Linux Commands",
          "Introduction to Shell Scripting",
          "Final Project and Final Exam"
        ]
      },
      {
        slug: "python-for-applied-data-science-ai",
        name: "Python for Data Science & AI: Hands-On Development",
        url: "https://www.coursera.org/learn/python-for-applied-data-science-ai",
        hours: 24.3,
        modules: [
          "Python Basics",
          "Python Data Structures",
          "Python Programming Fundamentals",
          "Working with Data in Python",
          "APIs and Data Collection"
        ]
      },
      {
        slug: "python-project-for-ai-application-development",
        name: "Build & Deploy AI Applications with Python & Flask",
        url: "https://www.coursera.org/learn/python-project-for-ai-application-development",
        hours: 12.2,
        modules: [
          "Python Coding Practices and Packaging Concepts",
          "Web App Deployment using Flask",
          "Creating and Deploying an AI Application with Flask"
        ]
      },
      {
        slug: "ibm-containers-docker-kubernetes-openshift",
        name: "Introduction to Containers w/ Docker, Kubernetes & OpenShift",
        url: "https://www.coursera.org/learn/ibm-containers-docker-kubernetes-openshift",
        hours: 17.3,
        modules: [
          "Containers and Containerization",
          "Kubernetes Basics",
          "Managing Applications with Kubernetes",
          "The Kubernetes Ecosystem: OpenShift, Istio, etc.",
          "Final Assignment"
        ]
      },
      {
        slug: "applications-development-microservices-serverless-openshift",
        name: "Application Development using Microservices and Serverless",
        url: "https://www.coursera.org/learn/applications-development-microservices-serverless-openshift",
        hours: 16.3,
        modules: [
          "Introduction to Microservices",
          "Web API Essentials: REST API and GraphQL",
          "Serverless Overview",
          "Create and Deploy Microservices using Serverless",
          "Final Project",
          "Optional: OpenShift Essentials/Working with OpenShift and Istio"
        ]
      },
      {
        slug: "test-and-behavior-driven-development-tdd-bdd",
        name: "Introduction to Test and Behavior Driven Development",
        url: "https://www.coursera.org/learn/test-and-behavior-driven-development-tdd-bdd",
        hours: 21,
        modules: [
          "Introduction to Software Testing",
          "Test Driven Development",
          "Advanced Methods for Test Driven Development",
          "Behavior Driven Development",
          "Running Behave for Behavior Driven Development",
          "Final Project and Final Exam"
        ]
      },
      {
        slug: "continuous-integration-and-continuous-delivery-ci-cd",
        name: "Continuous Integration and Continuous Delivery (CI/CD)",
        url: "https://www.coursera.org/learn/continuous-integration-and-continuous-delivery-ci-cd",
        hours: 15.1,
        modules: [
          "Introduction to CI/CD",
          "Continuous Integration (CI)",
          "Continuous Delivery (CD)",
          "DevOps and GitOps with OpenShift",
          "Final Exam and Final Project"
        ]
      },
      {
        slug: "application-security-for-developers-devops",
        name: "Application Security for Developers and DevOps Professionals",
        url: "https://www.coursera.org/learn/application-security-for-developers-devops",
        hours: 17.4,
        modules: [
          "Introduction to Security for Application Development",
          "Security Testing and Mitigation Strategies",
          "OWASP Application Security Risks",
          "Security Best Practices , Final Project, and Assessment"
        ]
      },
      {
        slug: "monitoring-and-observability-for-development-and-devops",
        name: "Monitoring and Observability for Development and DevOps",
        url: "https://www.coursera.org/learn/monitoring-and-observability-for-development-and-devops",
        hours: 16.3,
        modules: [
          "Introduction to Monitoring for Applications",
          "Monitoring Systems and Techniques",
          "Methodologies and Tools in Logging",
          "Observability and Concepts",
          "Final Project and Assessment"
        ]
      },
      {
        slug: "devops-capstone-project",
        name: "DevOps Capstone Project",
        url: "https://www.coursera.org/learn/devops-capstone-project",
        hours: 19.6,
        modules: [
          "Create and Execute Sprint Plans",
          "Develop a RESTful Service Using Test Driven Development (TDD)",
          "Add Continuous Integration (CI) and Security to a Repository",
          "Deploy Your Application to Kubernetes",
          "Build an Automated CD DevOps Pipeline",
          "Final Submission and Evaluation",
          "Final Exam"
        ]
      }
    ]
  },
  "google-cybersecurity": {
    url: "https://www.coursera.org/professional-certificates/google-cybersecurity",
    courses: [
      {
        slug: "foundations-of-cybersecurity",
        name: "Foundations of Cybersecurity",
        url: "https://www.coursera.org/learn/foundations-of-cybersecurity",
        hours: 10.1,
        modules: [
          "Welcome to the exciting world of cybersecurity",
          "The evolution of cybersecurity",
          "Protect against threats, risks, and vulnerabilities",
          "Cybersecurity tools and programming languages"
        ]
      },
      {
        slug: "manage-security-risks",
        name: "Play It Safe: Manage Security Risks",
        url: "https://www.coursera.org/learn/manage-security-risks",
        hours: 9,
        modules: [
          "Security domains",
          "Security frameworks and controls",
          "Introduction to cybersecurity tools",
          "Use playbooks to respond to incidents"
        ]
      },
      {
        slug: "networks-and-network-security",
        name: "Connect and Protect: Networks and Network Security",
        url: "https://www.coursera.org/learn/networks-and-network-security",
        hours: 11.6,
        modules: [
          "Network architecture",
          "Network operations",
          "Secure against network intrusions",
          "Security hardening"
        ]
      },
      {
        slug: "linux-and-sql",
        name: "Tools of the Trade: Linux and SQL",
        url: "https://www.coursera.org/learn/linux-and-sql",
        hours: 23.2,
        modules: [
          "Introduction to operating systems",
          "The Linux operating system",
          "Linux commands in the Bash shell",
          "Databases and SQL"
        ]
      },
      {
        slug: "assets-threats-and-vulnerabilities",
        name: "Assets, Threats, and Vulnerabilities",
        url: "https://www.coursera.org/learn/assets-threats-and-vulnerabilities",
        hours: 19,
        modules: [
          "Introduction to asset security",
          "Protect organizational assets",
          "Vulnerabilities in systems",
          "Threats to asset security"
        ]
      },
      {
        slug: "detection-and-response",
        name: "Sound the Alarm: Detection and Response",
        url: "https://www.coursera.org/learn/detection-and-response",
        hours: 17.2,
        modules: [
          "Introduction to detection and incident response",
          "Network monitoring and analysis",
          "Incident investigation and response",
          "Network traffic and logs using IDS and SIEM tools"
        ]
      },
      {
        slug: "automate-cybersecurity-tasks-with-python",
        name: "Automate Cybersecurity Tasks with Python",
        url: "https://www.coursera.org/learn/automate-cybersecurity-tasks-with-python",
        hours: 24.6,
        modules: [
          "Introduction to Python",
          "Write effective Python code",
          "Work with strings and lists",
          "Python in practice"
        ]
      },
      {
        slug: "prepare-for-cybersecurity-jobs",
        name: "Put It to Work: Prepare for Cybersecurity Jobs",
        url: "https://www.coursera.org/learn/prepare-for-cybersecurity-jobs",
        hours: 12.8,
        modules: [
          "Protect data and communicate incidents",
          "Escalate incidents",
          "Communicate effectively to influence stakeholders",
          "Engage with the cybersecurity community",
          "AI in Cybersecurity",
          "Put your Google Cybersecurity Certificate to work"
        ]
      },
      {
        slug: "accelerate-your-job-search-with-ai",
        name: "Accelerate Your Job Search with AI",
        url: "https://www.coursera.org/learn/accelerate-your-job-search-with-ai",
        hours: 6,
        modules: [
          "Uncover Your Transferable Skills with AI",
          "Plan Your Job Search with AI",
          "Manage Your Job Applications with AI",
          "Prepare and Practice for Interviews with AI"
        ]
      }
    ]
  },
  "software-testing-automation": {
    url: "https://www.coursera.org/specializations/software-testing-automation",
    courses: [
      {
        slug: "introduction-software-testing",
        name: "Introduction to Software Testing",
        url: "https://www.coursera.org/learn/introduction-software-testing",
        hours: 30,
        modules: [
          "Introduction",
          "Testing Foundations",
          "Testing in the Software Development Lifecycle",
          "Writing Good Unit Tests"
        ]
      },
      {
        slug: "black-box-white-box-testing",
        name: "Black-box and White-box Testing",
        url: "https://www.coursera.org/learn/black-box-white-box-testing",
        hours: 26,
        modules: [
          "Module 1: Introduction",
          "Module 2: Black and White-box Techniques",
          "Module 3: Requirements-Based Testing",
          "Performing Black and White Box Testing with Cucumber"
        ]
      },
      {
        slug: "automated-analysis",
        name: "Introduction to Automated Analysis",
        url: "https://www.coursera.org/learn/automated-analysis",
        hours: 19.4,
        modules: [
          "Introduction to Automated Analysis",
          "Automated Test Generation",
          "Static Analysis",
          "Effective Automated Verification"
        ]
      },
      {
        slug: "web-mobile-testing",
        name: "Web and Mobile Testing with Selenium",
        url: "https://www.coursera.org/learn/web-mobile-testing",
        hours: 20.3,
        modules: [
          "Introduction to Web and Mobile Testing",
          "Functional Web Testing",
          "Non-functional Web Testing",
          "Mobile Testing"
        ]
      }
    ]
  },
  "google-business-intelligence": {
    url: "https://www.coursera.org/professional-certificates/google-business-intelligence",
    courses: [
      {
        slug: "foundations-of-business-intelligence",
        name: "Foundations of Business Intelligence",
        url: "https://www.coursera.org/learn/foundations-of-business-intelligence",
        hours: 14.3,
        modules: [
          "Data-driven results through business intelligence",
          "Business intelligence tools and techniques",
          "Context is crucial for purposeful insights",
          "Course 1 end-of-course project"
        ]
      },
      {
        slug: "the-path-to-insights-data-models-and-pipelines",
        name: "The Path to Insights: Data Models and Pipelines",
        url: "https://www.coursera.org/learn/the-path-to-insights-data-models-and-pipelines",
        hours: 16.9,
        modules: [
          "Data models and pipelines",
          "Dynamic database design",
          "Optimize ETL processes",
          "Course 2 end-of-course project"
        ]
      },
      {
        slug: "decisions-decisions-dashboards-and-reports",
        name: "Decisions, Decisions: Dashboards and Reports",
        url: "https://www.coursera.org/learn/decisions-decisions-dashboards-and-reports",
        hours: 20.1,
        modules: [
          "Business intelligence visualizations",
          "Visualize results",
          "Automate and monitor",
          "Present business intelligence insights",
          "Course 3 end-of-course project",
          "AI in Business Intelligence",
          "Put your Google Business Intelligence Certificate to work"
        ]
      },
      {
        slug: "accelerate-your-job-search-with-ai",
        name: "Accelerate Your Job Search with AI",
        url: "https://www.coursera.org/learn/accelerate-your-job-search-with-ai",
        hours: 6,
        modules: [
          "Uncover Your Transferable Skills with AI",
          "Plan Your Job Search with AI",
          "Manage Your Job Applications with AI",
          "Prepare and Practice for Interviews with AI"
        ]
      }
    ]
  },
  "google-project-management": {
    url: "https://www.coursera.org/professional-certificates/google-project-management",
    courses: [
      {
        slug: "project-management-foundations",
        name: "Foundations of Project Management",
        url: "https://www.coursera.org/learn/project-management-foundations",
        hours: 12.7,
        modules: [
          "Embarking on a career in project management",
          "Becoming an effective project manager",
          "The project management life cycle and methodologies",
          "Organizational structure and culture"
        ]
      },
      {
        slug: "project-initiation-google",
        name: "Project Initiation: Starting a Successful Project",
        url: "https://www.coursera.org/learn/project-initiation-google",
        hours: 14.5,
        modules: [
          "Fundamentals of project initiation",
          "Defining project goals, scope, and success criteria",
          "Working effectively with stakeholders",
          "Utilizing resources and tools for project success"
        ]
      },
      {
        slug: "project-planning-google",
        name: "Project Planning: Putting It All Together",
        url: "https://www.coursera.org/learn/project-planning-google",
        hours: 22.8,
        modules: [
          "Beginning the planning phase",
          "Building a project plan",
          "Managing budgeting and procurement",
          "Managing risks effectively",
          "Organizing communication and documentation"
        ]
      },
      {
        slug: "project-execution-google",
        name: "Project Execution: Running the Project",
        url: "https://www.coursera.org/learn/project-execution-google",
        hours: 24.9,
        modules: [
          "Introduction to project execution",
          "Quality management and continuous improvement",
          "Data-informed decision-making",
          "Leadership and influencing skills",
          "Effective project communication",
          "Closing a project"
        ]
      },
      {
        slug: "agile-project-management",
        name: "Agile Project Management",
        url: "https://www.coursera.org/learn/agile-project-management",
        hours: 20,
        modules: [
          "The fundamentals of Agile",
          "Scrum 101",
          "Implementing Scrum",
          "Applying Agile in the organization"
        ]
      },
      {
        slug: "applying-project-management",
        name: "Capstone: Applying Project Management in the Real World",
        url: "https://www.coursera.org/learn/applying-project-management",
        hours: 41.4,
        modules: [
          "Initiating a project",
          "Building out a project plan",
          "Maintaining quality",
          "Effective stakeholder communication",
          "AI in Project Management",
          "Put your Google Project Management Certificate to work"
        ]
      },
      {
        slug: "accelerate-your-job-search-with-ai",
        name: "Accelerate Your Job Search with AI",
        url: "https://www.coursera.org/learn/accelerate-your-job-search-with-ai",
        hours: 6,
        modules: [
          "Uncover Your Transferable Skills with AI",
          "Plan Your Job Search with AI",
          "Manage Your Job Applications with AI",
          "Prepare and Practice for Interviews with AI"
        ]
      }
    ]
  },
  "uci-iot": {
    url: "https://www.coursera.org/specializations/iot",
    courses: [
      {
        slug: "iot",
        name: "Introduction to the Internet of Things and Embedded Systems",
        url: "https://www.coursera.org/learn/iot",
        hours: 11.9,
        modules: [
          "Internet of Things: Definition and Impact",
          "Embedded Systems",
          "Hardware and Software Components",
          "Networking and the Internet"
        ]
      },
      {
        slug: "arduino-platform",
        name: "The Arduino Platform and C Programming",
        url: "https://www.coursera.org/learn/arduino-platform",
        hours: 12.1,
        modules: [
          "Arduino Environment",
          "C Programming",
          "Arduino Programs",
          "Debugging Embedded Software"
        ]
      },
      {
        slug: "interface-with-arduino",
        name: "Interfacing with the Arduino",
        url: "https://www.coursera.org/learn/interface-with-arduino",
        hours: 8.5,
        modules: [
          "Hardware Design & Basic Electronics",
          "Interfacing Sensors & Actuators",
          "Arduino Software Libraries & Peripherals",
          "Arduino Shields & IoT Networking"
        ]
      },
      {
        slug: "raspberry-pi-platform",
        name: "The Raspberry Pi Platform and Python Programming for the Raspberry Pi",
        url: "https://www.coursera.org/learn/raspberry-pi-platform",
        hours: 10.9,
        modules: [
          "Module 1",
          "Module 2",
          "Module 3",
          "Module 4"
        ]
      },
      {
        slug: "raspberry-pi-interface",
        name: "Interfacing with the Raspberry Pi",
        url: "https://www.coursera.org/learn/raspberry-pi-interface",
        hours: 11.6,
        modules: [
          "Module 1",
          "Module 2",
          "Module 3",
          "Module 4"
        ]
      },
      {
        slug: "internet-of-things-project",
        name: "Programming for the Internet of Things Project",
        url: "https://www.coursera.org/learn/internet-of-things-project",
        hours: 8.1,
        modules: [
          "Get Started",
          "Capstone Design, Part 1",
          "Capstone Design, Part 2",
          "Capstone Design, Part 3",
          "Capstone Design, Part 4 (OPTIONAL)",
          "Specialization Wrap-Up"
        ]
      }
    ]
  }
};

// src/data/courses.ts
var PROGRAMS = programs_default;
var BASE = [
  {
    id: "ibm-rag-agentic",
    name: "IBM RAG and Agentic AI Professional Certificate",
    short: "IBM RAG & Agentic AI",
    start: "2026-12-01",
    end: "2027-03-31",
    landmark: "observatory",
    landmarkName: "Observatory"
  },
  {
    id: "ml-specialization",
    name: "Machine Learning Specialization",
    short: "ML Specialization",
    start: "2027-04-01",
    end: "2027-06-30",
    landmark: "lab",
    landmarkName: "Lab"
  },
  {
    id: "aws-solutions-architect",
    name: "AWS Cloud Solutions Architect Professional Certificate",
    short: "AWS Solutions Architect",
    start: "2027-07-01",
    end: "2027-08-31",
    landmark: "cloud",
    landmarkName: "Cloud station"
  },
  {
    id: "pytorch-deep-learning",
    name: "PyTorch for Deep Learning Professional Certificate",
    short: "PyTorch for Deep Learning",
    start: "2027-09-01",
    end: "2027-12-31",
    landmark: "forge",
    landmarkName: "Forge"
  },
  {
    id: "ml-in-production",
    name: "Machine Learning in Production",
    short: "ML in Production",
    start: "2028-01-01",
    end: "2028-01-31",
    landmark: "launch",
    landmarkName: "Launch pad"
  }
];
var COURSES = BASE.map((c) => {
  const p = PROGRAMS[c.id];
  if (!p) throw new Error(`No syllabus for ${c.id}`);
  return { ...c, url: p.url, courses: p.courses };
});

// src/data/roles.ts
var ALL_PREP = ["core", "design", "sql", "aptitude", "stories", "apps"];
var ROLES = [
  {
    id: "sde-product",
    name: "Software engineer, product companies",
    blurb: "Google, Amazon, Microsoft, Flipkart and startups. Hard coding rounds",
    depth: "full",
    programs: [],
    prep: ["core", "design", "stories", "sql", "aptitude", "apps"],
    tests: ["Two or three DSA rounds, medium to hard", "OOP, DBMS, OS and networks", "Low-level design, some high-level design", "Behavioural round"],
    projects: ["A full-stack app with auth and a real database", "A clone of a known product with one hard feature done well", "An open-source contribution"],
    ready: true
  },
  {
    id: "sde-service",
    name: "Software engineer, service companies",
    blurb: "TCS, Infosys, Wipro, Accenture, Cognizant, Capgemini. Online test first",
    depth: "basic",
    programs: [],
    prep: ["aptitude", "core", "stories", "sql", "apps", "design"],
    tests: ["Online test: aptitude, logical, verbal", "Easy coding questions", "Core subjects and your projects", "HR round"],
    projects: ["One project you can explain end to end", "A small CRUD app with a database"],
    ready: true
  },
  {
    id: "backend",
    name: "Backend developer",
    blurb: "APIs, databases and servers behind web and mobile apps",
    depth: "core",
    programs: ["meta-back-end"],
    prep: ["core", "sql", "design", "stories", "apps", "aptitude"],
    tests: ["DSA, medium level", "REST APIs, auth, caching", "DBMS, SQL and indexing", "System design basics"],
    projects: ["A REST API with auth, rate limiting and tests", "A URL shortener with caching", "A deployed app with a real database"],
    ready: true
  },
  {
    id: "ml-engineer",
    name: "ML engineer",
    blurb: "Train, evaluate and ship machine learning models",
    depth: "core",
    programs: ["ml-specialization", "deep-learning-specialization", "ml-in-production"],
    prep: ["core", "sql", "stories", "design", "apps", "aptitude"],
    tests: ["DSA, medium level", "ML theory: bias-variance, metrics, regularization", "Deep learning basics", "ML system design and deployment"],
    projects: ["An end-to-end model with a clear metric and a deployed demo", "A Kaggle-style project with honest evaluation", "A model served behind an API with monitoring"],
    ready: true
  },
  {
    id: "ai-engineer",
    name: "AI / LLM engineer",
    blurb: "Build products on large language models: RAG, agents, evaluation",
    depth: "core",
    programs: ["ibm-rag-agentic", "pytorch-deep-learning", "ml-in-production"],
    prep: ["core", "design", "stories", "sql", "apps", "aptitude"],
    tests: ["DSA, medium level", "Transformers, embeddings and RAG", "ML basics and evaluation", "Designing an LLM feature end to end"],
    projects: ["A RAG app over real documents with evaluation", "An agent that uses tools for a real task", "A fine-tuned small model with a before and after"],
    ready: true
  },
  {
    id: "data-engineer",
    name: "Data engineer",
    blurb: "Pipelines, warehouses and the data everyone else uses",
    depth: "core",
    programs: ["ibm-data-engineering"],
    prep: ["sql", "core", "design", "stories", "apps", "aptitude"],
    tests: ["SQL, heavy", "DSA, medium level", "ETL, data modelling and warehouses", "Spark and pipeline design"],
    projects: ["An ETL pipeline from a public API into a warehouse", "An Airflow DAG with tests and alerts", "A dashboard on top of your own pipeline"],
    ready: true
  },
  {
    id: "cloud-engineer",
    name: "Cloud engineer",
    blurb: "Design and run systems on AWS",
    depth: "basic",
    programs: ["aws-solutions-architect"],
    prep: ["design", "core", "stories", "apps", "sql", "aptitude"],
    tests: ["AWS services and architecture", "Networking and Linux", "High-level design", "Easy to medium coding"],
    projects: ["A three-tier app on AWS with infrastructure as code", "A serverless API with monitoring", "A cost-optimised static site with CDN"],
    ready: true
  },
  {
    id: "frontend",
    name: "Frontend developer",
    blurb: "Interfaces people use: JavaScript, React, CSS",
    depth: "core",
    programs: ["meta-front-end"],
    prep: ["core", "design", "stories", "apps", "sql", "aptitude"],
    tests: ["DSA, easy to medium", "JavaScript: closures, the event loop, promises", "React and CSS layout", "Build a small UI live"],
    projects: ["A responsive app with a real API and loading states", "A component library with accessible widgets", "A fast landing page with a Lighthouse score to show"],
    ready: true
  },
  {
    id: "fullstack",
    name: "Full-stack developer",
    blurb: "Frontend, backend and deployment",
    depth: "core",
    programs: ["ibm-full-stack"],
    prep: ["core", "design", "sql", "stories", "apps", "aptitude"],
    tests: ["DSA, medium level", "JavaScript and React", "REST APIs, databases and auth", "Deploying and debugging a web app"],
    projects: ["A deployed app with auth, a database and tests", "A real-time feature such as chat or live updates", "A side project people actually use"],
    ready: true
  },
  {
    id: "mobile",
    name: "Android / mobile developer",
    blurb: "Apps for Android in Kotlin",
    depth: "core",
    programs: ["meta-android"],
    prep: ["core", "design", "stories", "apps", "sql", "aptitude"],
    tests: ["DSA, medium level", "Kotlin and coroutines", "Activity lifecycle and app architecture", "Build a screen live"],
    projects: ["An app on the Play Store, even a small one", "An offline-first app with Room and sync", "A Compose app with clean architecture"],
    ready: true
  },
  {
    id: "data-analyst",
    name: "Data analyst",
    blurb: "SQL, spreadsheets, dashboards and insight",
    depth: "light",
    programs: ["google-data-analytics"],
    prep: ["sql", "aptitude", "stories", "apps", "core", "design"],
    tests: ["SQL, heavy", "Excel and statistics", "A case: why did a metric drop", "Explaining a chart to a non-technical person"],
    projects: ["A dashboard on a public dataset with three clear findings", "A SQL analysis written up as a short report", "An A/B test analysis"],
    ready: true
  },
  {
    id: "data-scientist",
    name: "Data scientist",
    blurb: "Statistics, ML and experiments",
    depth: "basic",
    programs: ["ibm-data-science", "ml-specialization"],
    prep: ["sql", "core", "stories", "apps", "aptitude", "design"],
    tests: ["Statistics and probability", "ML models and metrics", "SQL and pandas", "A product case study"],
    projects: ["An end-to-end model with honest evaluation", "An experiment analysis with a recommendation", "A notebook that tells a story with data"],
    ready: true
  },
  {
    id: "devops",
    name: "DevOps / SRE",
    blurb: "Linux, containers, CI/CD and reliability",
    depth: "basic",
    programs: ["ibm-devops"],
    prep: ["design", "core", "stories", "apps", "sql", "aptitude"],
    tests: ["Linux and shell scripting", "Docker, Kubernetes and CI/CD", "Networking and debugging an outage", "Easy to medium coding"],
    projects: ["A CI/CD pipeline that tests and deploys an app", "A Kubernetes deployment with monitoring", "Infrastructure as code for a small stack"],
    ready: true
  },
  {
    id: "security",
    name: "Cybersecurity analyst",
    blurb: "Networks, threats and defence",
    depth: "light",
    programs: ["google-cybersecurity"],
    prep: ["core", "stories", "apps", "aptitude", "sql", "design"],
    tests: ["Networking and ports", "OWASP Top 10 and common attacks", "Linux and log analysis", "Incident response scenarios"],
    projects: ["A home lab with a SIEM and alerts", "Write-ups of CTF or TryHackMe rooms", "A vulnerability scan report on your own app"],
    ready: true
  },
  {
    id: "qa",
    name: "QA / test automation",
    blurb: "Testing, automation and quality",
    depth: "basic",
    programs: ["software-testing-automation"],
    prep: ["core", "stories", "apps", "sql", "aptitude", "design"],
    tests: ["Testing types and test case design", "Selenium or Playwright", "API testing", "Easy to medium coding"],
    projects: ["An automated test suite for a public site", "API tests running in CI", "A bug report portfolio from a real app"],
    ready: true
  },
  {
    id: "business-analyst",
    name: "Business / product analyst",
    blurb: "Metrics, SQL and business cases",
    depth: "light",
    programs: ["google-business-intelligence", "google-data-analytics"],
    prep: ["sql", "aptitude", "stories", "apps", "core", "design"],
    tests: ["SQL and Excel", "Product metrics and funnels", "Guesstimates and cases", "Communicating a recommendation"],
    projects: ["A metrics dashboard for a product you use", "A funnel and cohort analysis", "A business case with a clear recommendation"],
    ready: true
  },
  {
    id: "product-manager",
    name: "Associate product manager",
    blurb: "Product sense, metrics and cases",
    depth: "light",
    programs: ["google-project-management"],
    prep: ["stories", "sql", "aptitude", "apps", "core", "design"],
    tests: ["Product sense: design a product", "Metrics and root cause", "Guesstimates", "Behavioural and leadership"],
    projects: ["A teardown of a product with three improvements", "A PRD for a feature you would build", "A small product you shipped and measured"],
    ready: true
  },
  {
    id: "embedded",
    name: "Embedded / IoT engineer",
    blurb: "C, microcontrollers and devices",
    depth: "basic",
    programs: ["uci-iot"],
    prep: ["core", "stories", "apps", "aptitude", "sql", "design"],
    tests: ["C: pointers, bits, memory", "Microcontrollers and interrupts", "UART, SPI and I2C", "OS basics and an RTOS"],
    projects: ["An Arduino or ESP32 project that reads a sensor and reports it", "A Raspberry Pi device on MQTT", "A driver for a peripheral written from the datasheet"],
    ready: true
  }
];
var roleById = (id) => ROLES.find((r) => r.id === id);
var DEPTH_RANK = { light: 0, basic: 1, core: 2, full: 3 };
var OPTIONAL_PREP = {
  "sde-product": ["aptitude"],
  "sde-service": ["design"],
  backend: ["aptitude"],
  "ml-engineer": ["aptitude"],
  "ai-engineer": ["aptitude"],
  "data-engineer": ["aptitude"],
  "cloud-engineer": ["sql", "aptitude"],
  frontend: ["sql", "aptitude"],
  fullstack: ["aptitude"],
  mobile: ["sql", "aptitude"],
  "data-analyst": ["core", "design"],
  "data-scientist": ["design"],
  devops: ["sql", "aptitude"],
  security: ["sql", "design"],
  qa: ["design"],
  "business-analyst": ["core", "design"],
  "product-manager": ["core", "design"],
  embedded: ["sql", "design"]
};
function keyPrep(role) {
  return role.prep.filter((s) => s !== "apps" && !OPTIONAL_PREP[role.id].includes(s)).slice(0, 2);
}
function combineRoles(ids) {
  const roles = ids.map(roleById).filter((r) => Boolean(r));
  const depth = roles.reduce((d, r) => DEPTH_RANK[r.depth] > DEPTH_RANK[d] ? r.depth : d, "light");
  const programs = [...new Set(roles.flatMap((r) => r.programs))];
  const priority = {};
  for (const s of ALL_PREP) {
    if (roles.length === 0) priority[s] = "useful";
    else if (roles.some((r) => keyPrep(r).includes(s))) priority[s] = "key";
    else if (roles.every((r) => OPTIONAL_PREP[r.id].includes(s))) priority[s] = "optional";
    else priority[s] = "useful";
  }
  priority.role = "key";
  const rank = (s) => {
    if (roles.length === 0) return ALL_PREP.indexOf(s);
    const best = Math.min(...roles.map((r) => r.prep.indexOf(s)));
    return best * 10 + roles[0].prep.indexOf(s) / 10;
  };
  const weight = { key: 0, useful: 1, optional: 2 };
  const shared = [...ALL_PREP].sort((a, b) => weight[priority[a]] - weight[priority[b]] || rank(a) - rank(b));
  const prep = ["role", ...shared];
  return { roles, depth, programs, prep, priority };
}
var DEPTH_LABEL = {
  full: "All 150 problems",
  core: "The core 75",
  basic: "A basic 40",
  light: "A light 20"
};

// src/lib/dates.ts
var DAY_MS = 864e5;
function fromISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function addDays(iso, days) {
  const d = fromISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}
function diffDays(a, b) {
  return Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / DAY_MS);
}
var fmtShort = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
var fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
var fmtMonthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric" });

// src/lib/setup.ts
var BASE_PLAN = plan_default;
var PROGRAMS2 = programs_default;
var BLIND = new Set(tiers_default.blind75);
var DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
var TAGS = extras_default.companies;
var COMPANY_OPTIONS = (() => {
  const n = /* @__PURE__ */ new Map();
  for (const list of Object.values(TAGS)) for (const [c] of list) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n].filter(([, k]) => k >= 5).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([c]) => c);
})();
function companyScore(id, companies) {
  if (!companies.length) return 0;
  return (TAGS[String(id)] ?? []).reduce((a, [c, f]) => a + (companies.includes(c) ? f : 0), 0);
}
var programHours = (id) => Math.round((PROGRAMS2[id]?.courses ?? []).reduce((a, c) => a + (c.hours ?? 0), 0));
var LANDMARKS = [
  ["observatory", "Observatory"],
  ["lab", "Lab"],
  ["cloud", "Cloud station"],
  ["forge", "Forge"],
  ["launch", "Launch pad"]
];
var isISO2 = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(fromISO(v).getTime());
var MIN_DAYS = 21;
var MAX_DAYS = 3 * 366;
function validateAnswers(raw) {
  if (typeof raw !== "object" || raw === null) throw new Error("Answers missing");
  const a = raw;
  const roles = Array.isArray(a.roles) ? [...new Set(a.roles.map(String))] : [];
  if (roles.length < 1 || roles.length > 2) throw new Error("Pick one role, or two at most");
  for (const r of roles) if (!roleById(r)?.ready) throw new Error("That role is not open yet");
  if (!isISO2(a.start) || !isISO2(a.end)) throw new Error("Pick a start and an end date");
  const span = diffDays(a.start, a.end) + 1;
  if (span < MIN_DAYS) throw new Error("Give it at least 3 weeks between start and end");
  if (span > MAX_DAYS) throw new Error("Keep it within 3 years");
  const hours = Number(a.hours);
  if (!Number.isFinite(hours) || hours < 2 || hours > 60) throw new Error("Hours a week should be between 2 and 60");
  const days = Array.isArray(a.days) ? DAYS.filter((d) => a.days.includes(d)) : [];
  if (days.length < 1) throw new Error("Pick at least one study day");
  const level = ["new", "basics", "revising"].find((l) => l === a.level);
  if (!level) throw new Error("Pick how much DSA you know");
  const known = Array.isArray(a.known) ? BASE_PLAN.topics.filter((t) => a.known.includes(t)) : [];
  const lang = a.lang === "cpp" ? "cpp" : "python";
  const companies = Array.isArray(a.companies) ? COMPANY_OPTIONS.filter((c) => a.companies.includes(c)).slice(0, 5) : [];
  return { roles, start: a.start, end: a.end, hours: Math.round(hours), days, level, known: level === "new" ? [] : known, lang, companies };
}
var MINUTES = { Easy: 35, Medium: 55, Hard: 80 };
var DIFF_RANK = { Easy: 0, Medium: 1, Hard: 2 };
var SIZE = { full: 150, core: 75, basic: 40, light: 20 };
var ADVANCED = /* @__PURE__ */ new Set(["Advanced Graphs", "Math & Geometry", "Bit Manipulation", "2-D DP", "Tries"]);
function keep(list, n, rank) {
  if (list.length <= n) return list;
  const byTopic = /* @__PURE__ */ new Map();
  for (const p of list) byTopic.set(p.topic, [...byTopic.get(p.topic) ?? [], p]);
  const topics = [...byTopic.keys()];
  const quota = new Map(topics.map((t) => [t, Math.max(1, Math.floor(byTopic.get(t).length * n / list.length))]));
  let left = n - [...quota.values()].reduce((a, b) => a + b, 0);
  const rema = topics.map((t) => ({ t, r: byTopic.get(t).length * n / list.length - Math.floor(byTopic.get(t).length * n / list.length) })).sort((a, b) => b.r - a.r);
  for (let i = 0; left > 0 && i < rema.length * 3; i++) {
    const t = rema[i % rema.length].t;
    if (quota.get(t) < byTopic.get(t).length) {
      quota.set(t, quota.get(t) + 1);
      left--;
    }
  }
  const kept = /* @__PURE__ */ new Set();
  for (const t of topics) {
    const sorted = [...byTopic.get(t)].sort((a, b) => rank(a) - rank(b) || a.id - b.id);
    for (const p of sorted.slice(0, quota.get(t))) kept.add(p.id);
  }
  return list.filter((p) => kept.has(p.id));
}
function poolFor(depth, score = () => 0) {
  const all = BASE_PLAN.problems;
  if (depth === "full") return all;
  const core = all.filter((p) => BLIND.has(p.id));
  for (const p of all) if (core.length < 75 && p.phase === 1 && !BLIND.has(p.id)) core.push(p);
  core.sort((a, b) => a.id - b.id);
  if (depth === "core") return core;
  const simpler = core.filter((p) => !ADVANCED.has(p.topic) && p.difficulty !== "Hard");
  return keep(simpler, SIZE[depth], (p) => DIFF_RANK[p.difficulty] * (depth === "light" ? 10 : 1) * 1e3 - score(p));
}
var nextMonday = (iso) => {
  const dow = (fromISO(iso).getDay() + 6) % 7;
  return dow === 0 ? iso : addDays(iso, 7 - dow);
};
var REVISION_TASKS = ["Redo every problem marked failed or hinted", "Re-solve 3 random solved problems, 25 min timer"];
var REVISION_EVERY = 6;
function buildPreview(answers, name = "") {
  const { depth, programs: progs, prep } = combineRoles(answers.roles);
  const targets = answers.companies ?? [];
  const score = (p) => companyScore(p.id, targets);
  let pool = poolFor(depth, score);
  const known = new Set(answers.known);
  const before = pool.length;
  if (known.size) pool = pool.filter((p) => !(known.has(p.topic) && p.difficulty === "Easy"));
  const skippedKnown = before - pool.length;
  if (targets.length) {
    const blocks = [];
    for (const p of pool) {
      const last2 = blocks[blocks.length - 1];
      if (last2 && last2[0].topic === p.topic && last2[0].phase === p.phase) last2.push(p);
      else blocks.push([p]);
    }
    pool = blocks.flatMap((b) => [...b].sort((x, y) => DIFF_RANK[x.difficulty] - DIFF_RANK[y.difficulty] || score(y) - score(x) || x.id - y.id));
  }
  const dsaStart = nextMonday(answers.start);
  const totalWeeks = Math.max(1, Math.floor((diffDays(dsaStart, answers.end) + 1) / 7));
  const revisionWeeks = Math.floor(totalWeeks / (REVISION_EVERY + 1));
  const contentWeeks = Math.max(1, totalWeeks - revisionWeeks);
  const nDays = answers.days.length;
  const perDayMax = 2;
  let trimmed = 0;
  const capacity = contentWeeks * nDays * perDayMax;
  if (pool.length > capacity) {
    trimmed = pool.length - capacity;
    pool = keep(pool, capacity, (p) => DIFF_RANK[p.difficulty] * 1e3 - score(p));
  }
  const n = pool.length;
  const base = Math.max(Math.ceil(n / contentWeeks), Math.min(nDays, 2));
  const perWeek = Math.min(base, nDays * perDayMax);
  const sizes = [];
  for (let left = n, i = 0; left > 0; i++) {
    const slow = answers.level === "new" && i < 2 && contentWeeks * perWeek - n >= 2 ? Math.max(1, perWeek - 1) : perWeek;
    sizes.push(Math.min(slow, left));
    left -= sizes[sizes.length - 1];
  }
  const half = Math.ceil(n / 2);
  const problems = [];
  const weeks = [];
  let k = 0;
  let content = 0;
  for (const size of sizes) {
    const chunk = pool.slice(k, k + size);
    const phase = k < half ? 1 : 2;
    const weekNo = weeks.length + 1;
    const start = addDays(dsaStart, (weekNo - 1) * 7);
    chunk.forEach((p, i) => {
      const day = answers.days[Math.floor(i * nDays / chunk.length)];
      problems.push({ ...p, week: weekNo, day, phase });
    });
    const topics = [...new Set(chunk.map((p) => p.topic))];
    weeks.push({ week: weekNo, start, end: addDays(start, 6), label: topics.join(" + "), topics, revision: false, phase, tasks: [], problemIds: chunk.map((p) => p.id) });
    k += size;
    content++;
    if (content % REVISION_EVERY === 0 && k < n && weeks.length < totalWeeks) {
      const rs = addDays(dsaStart, weeks.length * 7);
      weeks.push({ week: weeks.length + 1, start: rs, end: addDays(rs, 6), label: "Revision (no new problems)", topics: [], revision: true, phase, tasks: REVISION_TASKS, problemIds: [] });
    }
  }
  const order = (p) => p.week * 10 + DAYS.indexOf(p.day);
  const pos = new Map(pool.map((p, i) => [p.id, i]));
  problems.sort((a, b) => order(a) - order(b) || pos.get(a.id) - pos.get(b.id));
  const plan = {
    title: name ? `${name}'s plan` : "Your plan",
    weeks,
    problems,
    topics: BASE_PLAN.topics.filter((t) => problems.some((p) => p.topic === t))
  };
  const courseHours = progs.reduce((a, id) => a + programHours(id), 0);
  const span = diffDays(answers.start, answers.end) + 1;
  const courses = [];
  let cursor = answers.start;
  progs.forEach((id, i) => {
    const share = courseHours ? programHours(id) / courseHours : 1 / progs.length;
    const days = i === progs.length - 1 ? diffDays(cursor, answers.end) + 1 : Math.max(7, Math.round(span * share));
    const end = i === progs.length - 1 ? answers.end : addDays(cursor, days - 1);
    const [landmark, landmarkName] = LANDMARKS[i % LANDMARKS.length];
    courses.push({ id, start: cursor, end, landmark, landmarkName });
    cursor = addDays(end, 1);
  });
  const dsaHours = Math.round(problems.reduce((a, p) => a + MINUTES[p.difficulty], 0) / 60 * 1.25);
  const allWeeks = Math.max(1, span / 7);
  const weeklyNeed = Math.round((dsaHours + courseHours) / allWeeks * 10) / 10;
  const last = weeks[weeks.length - 1];
  return {
    plan,
    courses,
    depth,
    depthLabel: DEPTH_LABEL[depth],
    trimmed,
    skippedKnown,
    dsaHours,
    courseHours,
    weeklyNeed,
    dsaStart,
    dsaEnd: last ? last.end : dsaStart,
    prep
  };
}

// server/router.ts
async function handle(req) {
  const path = new URL(req.url).pathname.replace(/\/+$/, "");
  try {
    if (path === "/api/auth/signup" && req.method === "POST") return await signup(req);
    if (path === "/api/auth/login" && req.method === "POST") return await login(req);
    if (path === "/api/auth/logout" && req.method === "POST") return logout(req);
    if (path === "/api/auth/me" && req.method === "GET") return await me(req);
    if (path === "/api/state" && req.method === "GET") return await getState(req);
    if (path === "/api/state" && req.method === "PUT") return await putState(req);
    if (path === "/api/auth/password" && req.method === "POST") return await changePassword(req);
    if (path === "/api/auth/forgot" && req.method === "POST") return await forgot(req);
    if (path === "/api/auth/reset" && req.method === "POST") return await reset(req);
    if (path === "/api/setup" && req.method === "GET") return await getSetup(req);
    if (path === "/api/setup" && req.method === "PUT") return await putSetup(req);
    return json({ error: "Not found" }, 404);
  } catch (err) {
    console.error("[api]", path, err);
    return json({ error: "Something went wrong on the server. Try again" }, 500);
  }
}
function json(body2, status = 200, headers = {}) {
  return new Response(JSON.stringify(body2), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store", ...headers }
  });
}
async function body(req, limit = 1e6) {
  const text = await req.text();
  if (text.length > limit) throw new HttpError(413, "That is too much data");
  try {
    const v = JSON.parse(text);
    if (typeof v !== "object" || v === null || Array.isArray(v)) throw new Error();
    return v;
  } catch {
    throw new HttpError(400, "Bad request");
  }
}
var HttpError = class extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
  status;
};
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var publicUser = (u) => ({ id: u._id.toHexString(), name: u.name, email: u.email });
var failures = /* @__PURE__ */ new Map();
function throttled(key) {
  const f = failures.get(key);
  return !!f && f.n >= 5 && Date.now() < f.until;
}
function recordFailure(key) {
  const f = failures.get(key) ?? { n: 0, until: 0 };
  f.n += 1;
  f.until = Date.now() + 10 * 6e4;
  failures.set(key, f);
}
async function requireUser(req) {
  const id = await readSession(req);
  if (!id || !ObjectId.isValid(id)) throw new HttpError(401, "Please log in");
  return new ObjectId(id);
}
async function wrap(fn) {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof HttpError) return json({ error: err.message }, err.status);
    throw err;
  }
}
function signup(req) {
  return wrap(async () => {
    const b = await body(req, 1e4);
    const name = String(b.name ?? "").trim().slice(0, 60);
    const email = String(b.email ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    if (!name) throw new HttpError(400, "Enter your name");
    if (!EMAIL_RE.test(email)) throw new HttpError(400, "Enter a valid email");
    if (password.length < 8) throw new HttpError(400, "Use at least 8 characters for the password");
    if (password.length > 200) throw new HttpError(400, "That password is too long");
    const col = await users();
    const doc = {
      _id: new ObjectId(),
      name,
      email,
      passwordHash: await bcrypt.hash(password, 11),
      createdAt: /* @__PURE__ */ new Date()
    };
    try {
      await col.insertOne(doc);
    } catch (err) {
      if (err.code === 11e3) throw new HttpError(409, "An account with that email already exists. Log in instead");
      throw err;
    }
    const token = await createSession(doc._id.toHexString());
    return json({ user: publicUser(doc) }, 201, { "set-cookie": sessionCookie(req, token) });
  });
}
function login(req) {
  return wrap(async () => {
    const b = await body(req, 1e4);
    const email = String(b.email ?? "").trim().toLowerCase();
    const password = String(b.password ?? "");
    if (throttled(email)) throw new HttpError(429, "Too many tries. Wait 10 minutes and try again");
    const user = await (await users()).findOne({ email });
    const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || !ok) {
      recordFailure(email);
      throw new HttpError(401, "Email or password is wrong");
    }
    failures.delete(email);
    const token = await createSession(user._id.toHexString());
    return json({ user: publicUser(user) }, 200, { "set-cookie": sessionCookie(req, token) });
  });
}
function logout(req) {
  return json({ ok: true }, 200, { "set-cookie": clearCookie(req) });
}
function me(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const user = await (await users()).findOne({ _id: id });
    if (!user) throw new HttpError(401, "Please log in");
    return json({ user: publicUser(user) });
  });
}
function getState(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const doc = await (await states()).findOne({ _id: id });
    let state = null;
    if (doc?.state) {
      try {
        state = validateState(doc.state);
      } catch {
        state = null;
      }
    }
    return json({ state, updatedAt: doc?.updatedAt ?? null });
  });
}
function putState(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req);
    let state;
    try {
      state = validateState(b.state);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : "Invalid data");
    }
    const updatedAt = /* @__PURE__ */ new Date();
    await (await states()).updateOne({ _id: id }, { $set: { state, updatedAt } }, { upsert: true });
    return json({ ok: true, updatedAt });
  });
}
function getSetup(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const user = await (await users()).findOne({ _id: id }, { projection: { setup: 1 } });
    if (!user) throw new HttpError(401, "Please log in");
    const s = user.setup;
    let setup = null;
    if (s?.kind === "original") setup = { kind: "original" };
    else if (s?.kind === "generated") setup = { kind: "generated", answers: s.answers, plan: s.plan, courses: s.courses };
    return json({ setup });
  });
}
function putSetup(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req, 2e4);
    let answers;
    try {
      answers = validateAnswers(b.answers);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : "Invalid answers");
    }
    const col = await users();
    const user = await col.findOne({ _id: id }, { projection: { name: 1, "setup.kind": 1 } });
    if (!user) throw new HttpError(401, "Please log in");
    if (user.setup?.kind === "original") throw new HttpError(409, "This account keeps its original plan");
    const first = user.name.split(/\s+/)[0] ?? "";
    const p = buildPreview(answers, first);
    const setup = { kind: "generated", answers, plan: p.plan, courses: p.courses, savedAt: /* @__PURE__ */ new Date() };
    await col.updateOne({ _id: id }, { $set: { setup } });
    return json({ setup: { kind: setup.kind, answers, plan: p.plan, courses: p.courses } });
  });
}
function checkNewPassword(p) {
  if (p.length < 8) throw new HttpError(400, "Use at least 8 characters for the password");
  if (p.length > 200) throw new HttpError(400, "That password is too long");
}
function changePassword(req) {
  return wrap(async () => {
    const id = await requireUser(req);
    const b = await body(req, 1e4);
    const current = String(b.current ?? "");
    const next = String(b.next ?? "");
    const col = await users();
    const user = await col.findOne({ _id: id });
    if (!user) throw new HttpError(401, "Please log in");
    if (throttled(user.email)) throw new HttpError(429, "Too many tries. Wait 10 minutes and try again");
    if (!await bcrypt.compare(current, user.passwordHash)) {
      recordFailure(user.email);
      throw new HttpError(400, "Current password is wrong");
    }
    checkNewPassword(next);
    await col.updateOne({ _id: id }, { $set: { passwordHash: await bcrypt.hash(next, 11) }, $unset: { resetHash: "", resetExpires: "" } });
    return json({ ok: true });
  });
}
var sha256 = (s) => createHash("sha256").update(s).digest("hex");
var resetsSent = /* @__PURE__ */ new Map();
function gmail() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return { user, transport: nodemailer.createTransport({ service: "gmail", auth: { user, pass } }) };
}
function forgot(req) {
  return wrap(async () => {
    const mail = gmail();
    if (!mail) throw new HttpError(503, "Password reset by email is not set up on this site yet. Ask the owner to reset it for you");
    const b = await body(req, 1e4);
    const email = String(b.email ?? "").trim().toLowerCase();
    if (!EMAIL_RE.test(email)) throw new HttpError(400, "Enter a valid email");
    const generic = json({ ok: true, message: "If that email has an account, a reset link is on its way. It works for an hour" });
    const last = resetsSent.get(email) ?? 0;
    if (Date.now() - last < 6e4) return generic;
    const col = await users();
    const user = await col.findOne({ email });
    if (!user) return generic;
    const token = randomBytes(32).toString("base64url");
    await col.updateOne({ _id: user._id }, { $set: { resetHash: sha256(token), resetExpires: new Date(Date.now() + 60 * 6e4) } });
    resetsSent.set(email, Date.now());
    const origin = process.env.APP_URL || new URL(req.url).origin;
    const link = `${origin}/#reset=${token}`;
    try {
      await mail.transport.sendMail({
        from: { name: "Summit City", address: mail.user },
        to: email,
        subject: "Reset your Summit City password",
        text: `Hi ${user.name},

Open this link to choose a new password. It works for one hour:
${link}

If you did not ask for this, ignore this email. Your password stays the same.`
      });
    } catch (err) {
      console.error("[api] reset email failed", err instanceof Error ? err.message : err);
      throw new HttpError(502, "Could not send the email. Try again in a few minutes");
    }
    return generic;
  });
}
function reset(req) {
  return wrap(async () => {
    const b = await body(req, 1e4);
    const token = String(b.token ?? "");
    const password = String(b.password ?? "");
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) throw new HttpError(400, "That reset link is not valid");
    checkNewPassword(password);
    const col = await users();
    const user = await col.findOne({ resetHash: sha256(token), resetExpires: { $gt: /* @__PURE__ */ new Date() } });
    if (!user) throw new HttpError(400, "That reset link has expired or was already used. Ask for a new one");
    await col.updateOne({ _id: user._id }, { $set: { passwordHash: await bcrypt.hash(password, 11) }, $unset: { resetHash: "", resetExpires: "" } });
    failures.delete(user.email);
    const session = await createSession(user._id.toHexString());
    return json({ user: publicUser(user) }, 200, { "set-cookie": sessionCookie(req, session) });
  });
}
export {
  handle
};
