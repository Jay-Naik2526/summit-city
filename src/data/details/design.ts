import { G, d, type Detail } from './types';

const RG = 'https://refactoring.guru/design-patterns/';
const SD = `${G}system-design/`;
const PRIMER = 'https://github.com/donnemartin/system-design-primer';

const pattern = (summary: string, points: string[], q: string, name: string): Detail =>
  d(summary, points, [q], [[`${name[0].toUpperCase()}${name.slice(1).replace('-', ' ')} (Refactoring Guru)`, `${RG}${name}`]]);

const lldProblem = (summary: string, points: string[]): Detail =>
  d(summary, points, undefined, []);

export const DESIGN_DETAILS: Record<string, Detail> = {
  /* ---------------------------------------------------- LLD principles */
  'lld-basics:solid-principles': d(
    'Five rules for classes that are easy to change: single responsibility, open-closed, Liskov substitution, interface segregation, dependency inversion.',
    [
      'S: one reason to change. Split a class that both calculates and prints',
      'O: add behaviour by adding classes, not editing working ones',
      'L: a subclass must work anywhere its parent does (Square vs Rectangle)',
      'I: many small interfaces beat one big one',
      'D: depend on abstractions. Pass a PaymentGateway interface, not a Stripe class',
    ],
    ['Give an example of breaking each SOLID principle and fixing it'],
    [['SOLID with real-life examples', `${SD}solid-principle-in-programming-understand-with-real-life-examples/`]],
  ),
  'lld-basics:dry-kiss-and-yagni': d(
    'Three habits: do not repeat knowledge, keep it simple, and do not build what nobody asked for yet.',
    [
      'DRY is about one source of truth for a rule, not about merging every look-alike line',
      'KISS: the simplest design that meets the requirements wins',
      'YAGNI: future-proofing for imagined needs adds cost now',
    ],
    undefined,
    [
      ['DRY', `${G}software-engineering/dont-repeat-yourselfdry-in-software-development/`],
      ['KISS', `${G}software-engineering/kiss-principle-in-software-development/`],
      ['YAGNI', `${G}software-engineering/what-is-yagni-principle-you-arent-gonna-need-it/`],
    ],
  ),
  'lld-basics:uml-class-diagrams': d(
    'Class diagrams are how you show an LLD answer: boxes for classes, lines for relationships.',
    [
      'Association: uses. Aggregation (hollow diamond): has, parts can live alone. Composition (filled diamond): owns, parts die with it',
      'Inheritance: hollow triangle arrow to the parent',
      'Mark visibility: + public, − private, # protected',
      'Add multiplicity like 1..* on the lines',
    ],
    ['Aggregation vs composition, with an example?'],
    [
      ['UML class diagrams', `${SD}unified-modeling-language-uml-class-diagrams/`],
      ['Introduction to UML', `${SD}unified-modeling-language-uml-introduction/`],
    ],
  ),
  'lld-basics:singleton-pattern': pattern(
    'Ensures a class has only one instance and gives one global way to reach it.',
    [
      'Private constructor plus a static accessor',
      'Thread safety: a function-local static in C++11, or a module-level object in Python',
      'Overuse hides dependencies and makes testing hard. Treat it as global state',
    ],
    'How do you make a singleton thread-safe?',
    'singleton',
  ),
  'lld-basics:factory-method-pattern': pattern(
    'Lets subclasses or a factory decide which concrete class to create, so callers depend only on an interface.',
    ['Removes `if type == …: new X` scattered across code', 'Adding a product type means one new class, not edits everywhere'],
    'Factory method vs abstract factory?',
    'factory-method',
  ),
  'lld-basics:builder-pattern': pattern(
    'Builds a complex object step by step, avoiding constructors with ten parameters.',
    ['Chained setters, then build()', 'Can validate everything once before the object exists'],
    'When is a builder better than constructor overloads?',
    'builder',
  ),
  'lld-basics:adapter-pattern': pattern(
    'Wraps an object so its interface matches what the caller expects.',
    ['Useful for third-party libraries and legacy code', 'The adapter translates calls. It adds no new behaviour'],
    'Adapter vs decorator?',
    'adapter',
  ),
  'lld-basics:decorator-pattern': pattern(
    'Adds behaviour to an object by wrapping it in another object with the same interface.',
    ['Wrappers can stack: compression around encryption around a file stream', 'An alternative to a subclass for every combination'],
    'How would you add logging and caching to a service without changing it?',
    'decorator',
  ),
  'lld-basics:strategy-pattern': pattern(
    'Puts each algorithm in its own class behind one interface, so you can swap them at run time.',
    ['Replaces long if-else chains on a type', 'Examples: pricing rules, payment methods, parking fee calculators'],
    'Where would you use strategy in a parking lot design?',
    'strategy',
  ),
  'lld-basics:observer-pattern': pattern(
    'Subscribers register with a subject and are notified when it changes.',
    ['Decouples the thing that changes from the things that react', 'Basis of event systems and pub-sub', 'Remember to unsubscribe, or you leak memory'],
    'Design a notification system for stock price changes',
    'observer',
  ),
  'lld-basics:state-pattern': pattern(
    'An object changes behaviour when its internal state changes, with one class per state.',
    ['Replaces switch statements on a state field', 'Classic uses: vending machine, ATM, traffic light, order status'],
    'Model a vending machine with the state pattern',
    'state',
  ),

  /* ------------------------------------------------------ LLD problems */
  'lld-problems:parking-lot': lldProblem(
    'The most common LLD question. Floors, spots of different sizes, vehicles, tickets and payment.',
    ['Classes: ParkingLot, Floor, Spot (by size), Vehicle, Ticket, Payment', 'Strategy for spot allocation and fee calculation', 'Singleton for the lot if asked. Handle concurrency on spot booking'],
  ),
  'lld-problems:tic-tac-toe': lldProblem(
    'A small game that tests clean classes and an O(1) win check.',
    ['Classes: Game, Board, Player, Move', 'Track row, column and diagonal counts for O(1) win detection', 'Make board size n, not fixed at 3'],
  ),
  'lld-problems:snake-and-ladder': lldProblem(
    'Board, players, dice, snakes and ladders as jumps.',
    ['Model snakes and ladders as one Jump class with start and end', 'A Dice interface allows a loaded dice in tests', 'Queue of players for turns'],
  ),
  'lld-problems:lru-cache': lldProblem(
    'A fixed-size cache that evicts the least recently used key. O(1) get and put.',
    ['Hash map from key to node, plus a doubly linked list in recency order', 'Move a node to the front on access, drop the tail when full', 'Same as LeetCode 146 in your plan'],
  ),
  'lld-problems:vending-machine': lldProblem(
    'Inventory, coins and a flow of states.',
    ['State pattern: Idle, HasMoney, Dispensing', 'Handle change, sold-out items and cancel with refund'],
  ),
  'lld-problems:atm': lldProblem(
    'Card, PIN, account and cash dispensing.',
    ['State pattern for the session', 'Chain of responsibility for dispensing notes by denomination', 'The bank is an external service behind an interface'],
  ),
  'lld-problems:library-management-system': lldProblem(
    'Books, copies, members, loans and fines.',
    ['Separate Book (the title) from BookItem (a physical copy)', 'Search by title, author, subject', 'Observer for reservation notifications'],
  ),
  'lld-problems:elevator-system': lldProblem(
    'Several elevators, requests from floors and inside cars, and a scheduler.',
    ['Classes: ElevatorController, Elevator, Request, Direction', 'Strategy for scheduling (nearest car, SCAN)', 'State per elevator: moving up, down, idle'],
  ),
  'lld-problems:logging-framework': lldProblem(
    'Log levels, formatters and several outputs.',
    ['Chain of responsibility for levels', 'Strategy or observer for outputs: console, file, remote', 'Singleton logger, thread-safe writes'],
  ),
  'lld-problems:splitwise': lldProblem(
    'Users, groups, expenses with equal, exact or percentage splits, and balances.',
    ['Strategy for split types, with validation', 'Keep a balance map per pair of users', 'Simplify debts with a greedy max-creditor / max-debtor match'],
  ),
  'lld-problems:movie-ticket-booking': lldProblem(
    'Cities, cinemas, shows, seats and bookings like BookMyShow.',
    ['The hard part is two users booking one seat at once', 'Lock seats for a few minutes during payment, then confirm or release', 'Classes: Movie, Show, Screen, Seat, Booking, Payment'],
  ),
  'lld-problems:hotel-management': lldProblem(
    'Rooms, bookings, guests, housekeeping and billing.',
    ['Room types and prices', 'Check date-range overlaps for availability', 'Separate booking from payment'],
  ),
  'lld-problems:ride-sharing-uber': lldProblem(
    'Riders, drivers, trip matching, pricing and trip states.',
    ['Strategy for matching (nearest driver) and pricing (surge)', 'State for a trip: requested, accepted, ongoing, completed', 'Observer to push location updates'],
  ),
  'lld-problems:online-shopping': lldProblem(
    'Catalogue, cart, orders, payment and shipping like Amazon.',
    ['Classes: Product, Cart, Order, Payment, Shipment', 'Order states with the state pattern', 'Reserve inventory when the order is placed'],
  ),
  'lld-problems:chess': lldProblem(
    'Board, pieces with their own moves, turns and game end.',
    ['Piece is abstract with canMove(). Each piece type overrides it', 'Keep a move history for undo and special rules', 'Check and checkmate detection'],
  ),

  /* ------------------------------------------------------ HLD concepts */
  'hld-basics:vertical-vs-horizontal-scaling': d(
    'Vertical scaling makes one machine bigger. Horizontal scaling adds more machines.',
    [
      'Vertical: simple, but has a ceiling and is one point of failure',
      'Horizontal: no ceiling, but servers must be stateless and need a load balancer',
      'Move sessions to a shared store (Redis) so any server can answer',
    ],
    ['How would you scale a web app from 1,000 to 1 million users?'],
    [
      ['Horizontal vs vertical scaling', `${SD}system-design-horizontal-and-vertical-scaling/`],
      ['What is scalability?', `${SD}what-is-scalability/`],
    ],
  ),
  'hld-basics:load-balancing': d(
    'A load balancer spreads requests across servers and stops sending to unhealthy ones.',
    [
      'Algorithms: round robin, least connections, IP hash, weighted',
      'Layer 4 balances on TCP. Layer 7 can route on URL or headers',
      'Health checks remove dead servers',
      'The balancer itself needs redundancy',
    ],
    ['L4 vs L7 load balancer?'],
    [
      ['Load balancer', `${SD}what-is-load-balancer-system-design/`],
      ['Load balancing algorithms', `${SD}load-balancing-algorithms/`],
    ],
  ),
  'hld-basics:caching': d(
    'A cache keeps hot data in fast memory to cut latency and database load.',
    [
      'Cache-aside: the app checks the cache, reads the DB on a miss, then fills the cache',
      'Write-through writes both at once. Write-back writes the cache first and the DB later',
      'Eviction: LRU, LFU, TTL',
      'Invalidation is the hard part. Stale data and thundering herds are the classic bugs',
    ],
    ['Where would you cache in a news feed?', 'How do you keep the cache consistent with the DB?'],
    [
      ['Caching basics', `${SD}caching-system-design-concept-for-beginners/`],
      ['Cache eviction policies', `${SD}cache-eviction-policies-system-design/`],
    ],
  ),
  'hld-basics:cdns': d(
    'A CDN serves static files from servers close to the user.',
    ['Great for images, video, JS and CSS', 'Push CDNs upload ahead. Pull CDNs fetch on first request', 'Use versioned file names to bust the cache'],
    undefined,
    [['Content delivery networks', `${SD}what-is-content-delivery-networkcdn-in-system-design/`]],
  ),
  'hld-basics:database-replication-and-sharding': d(
    'Replication copies data for reads and failover. Sharding splits data so writes and storage scale.',
    ['Leader-follower suits read-heavy apps', 'Shard key choice decides hot spots', 'Resharding is painful. Consistent hashing helps'],
    ['How would you shard a users table?'],
    [
      ['Database replication', `${SD}database-replication-and-their-types-in-system-design/`],
      ['Database sharding', `${SD}database-sharding-a-system-design-concept/`],
    ],
  ),
  'hld-basics:sql-vs-nosql-choices': d(
    'Choose the database from the access patterns and consistency needs, not from fashion.',
    ['SQL for relations, joins and transactions (payments, orders)', 'Key-value for sessions and caches', 'Wide-column for huge write volumes (messages, logs)', 'Document for flexible records'],
    ['Which database for a chat app’s messages, and why?'],
    [['SQL or NoSQL?', `${SD}which-database-to-choose-while-designing-a-system-sql-or-nosql/`]],
  ),
  'hld-basics:cap-theorem-and-consistency-models': d(
    'During a network partition a distributed system must choose consistency or availability.',
    [
      'CP: refuse some requests to stay correct. AP: answer with possibly stale data',
      'Strong consistency: every read sees the latest write. Eventual: replicas catch up',
      'PACELC: without a partition you still trade latency against consistency',
    ],
    ['Is a bank balance CP or AP? A like counter?'],
    [
      ['CAP theorem', `${SD}cap-theorem-in-system-design/`],
      ['Consistency', `${SD}consistency-in-system-design/`],
    ],
  ),
  'hld-basics:consistent-hashing': d(
    'Places servers and keys on a ring so adding or removing a server moves only a small share of keys.',
    ['A key belongs to the next server clockwise', 'Virtual nodes even out the load', 'Used by caches and databases like Cassandra and DynamoDB'],
    ['Why not just use hash(key) mod N?'],
    [['Consistent hashing', `${SD}consistent-hashing/`]],
  ),
  'hld-basics:message-queues-and-async-processing': d(
    'A queue lets producers hand off work and move on, while consumers process it at their own pace.',
    ['Smooths traffic spikes and decouples services', 'At-least-once delivery means consumers must be idempotent', 'Kafka for event streams, RabbitMQ or SQS for task queues', 'A dead-letter queue keeps messages that keep failing'],
    ['How would you send a welcome email without slowing sign-up?'],
    [['Message queues', `${SD}message-queues-system-design/`]],
  ),
  'hld-basics:rate-limiting': d(
    'Limits how many requests a client can make in a time window, to protect the service.',
    ['Token bucket allows bursts. Leaky bucket smooths output', 'Fixed window is simple but bursts at edges. Sliding window fixes it', 'Store counters in Redis for a distributed limiter', 'Return HTTP 429 with a Retry-After header'],
    ['Design a rate limiter for an API'],
    [
      ['Rate limiting', `${SD}rate-limiting-in-system-design/`],
      ['Rate limiting algorithms', `${SD}rate-limiting-algorithms-system-design/`],
    ],
  ),
  'hld-basics:api-design': d(
    'Good APIs are predictable: resources as nouns, HTTP methods as verbs, and clear errors.',
    ['GET /users/42, POST /users, PATCH /users/42', 'Paginate lists with a cursor', 'Idempotency keys make retries safe for payments', 'Version with /v1 or a header'],
    ['Design the API for a URL shortener'],
    [
      ['Web API design (Microsoft)', 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design'],
      ['API gateway', `${SD}what-is-api-gateway-system-design/`],
    ],
  ),
  'hld-basics:back-of-the-envelope-estimates': d(
    'Rough numbers that decide the design: requests per second, storage and bandwidth.',
    [
      '1 day ≈ 86,400 s ≈ 10⁵ s, so 1M requests a day ≈ 12 per second',
      'Peak is often 2–10× average',
      'Storage = items per day × size × retention',
      'Memory read ~100 ns, SSD read ~100 µs, cross-region round trip ~100 ms',
    ],
    ['Estimate storage for 100M tweets a day for 5 years'],
    [
      ['Capacity estimation', `${SD}capacity-estimation-in-systems-design/`],
      ['Primer: back-of-the-envelope', `${PRIMER}#back-of-the-envelope-calculations`],
    ],
  ),

  /* ------------------------------------------------------ HLD problems */
  'hld-problems:url-shortener-pastebin': d(
    'Turn long URLs into short codes and redirect. Read-heavy, simple data, a great first problem.',
    ['Base62 code from a counter or hash. 7 characters give 3.5 trillion codes', 'Cache popular codes. Redirect with 301 or 302', 'Key-value store, sharded by code'],
    undefined,
    [],
  ),
  'hld-problems:twitter-timeline-and-search': d(
    'Post tweets, show a home timeline, search.',
    ['Fan-out on write: push tweets into followers’ cached timelines', 'Celebrities break fan-out on write, so mix in their tweets on read', 'Search uses an inverted index'],
    undefined,
    [['Designing Twitter', `${G}interview-experiences/design-twitter-a-system-design-interview-question/`]],
  ),
  'hld-problems:web-crawler': d(
    'Fetch billions of pages politely without repeating work.',
    ['URL frontier queue with per-domain politeness', 'Deduplicate URLs and page content with hashes', 'Respect robots.txt'],
    undefined,
    [],
  ),
  'hld-problems:social-graph': d(
    'Find the shortest path between two people in a huge friendship graph.',
    ['Bidirectional BFS', 'The graph is sharded, so look up which server holds each person', 'Cache popular paths'],
    undefined,
    [],
  ),
  'hld-problems:search-query-cache': d(
    'Cache search results for popular queries with fast lookups and expiry.',
    ['LRU cache: hash map plus linked list', 'Shard the cache with consistent hashing', 'Expire or refresh entries when results change'],
    undefined,
    [],
  ),
  'hld-problems:sales-rank-by-category': d(
    'Rank products by sales within each category, updated regularly.',
    ['Batch job (MapReduce) over the sales logs', 'Store results in a table read by the web tier', 'Trade freshness for cost'],
    undefined,
    [],
  ),
  'hld-problems:personal-finance-app-mint': d(
    'Link bank accounts, pull transactions, categorize and budget.',
    ['Pull transactions with async workers on a queue', 'Categorize with rules, then let users correct them', 'Notify on budget limits'],
    undefined,
    [],
  ),
  'hld-problems:scaling-a-web-app-to-millions-of-users-on-aws': d(
    'Grow one server step by step into a fault-tolerant system. Ties directly to your AWS program.',
    ['Single box → separate DB → load balancer and many web servers → read replicas → cache → CDN → autoscaling → sharding', 'Measure first, fix the current bottleneck only'],
    undefined,
    [['Designing highly scalable systems', `${SD}guide-for-designing-highly-scalable-systems/`]],
  ),
};
