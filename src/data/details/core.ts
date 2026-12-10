import { G, d, type Detail } from './types';

const MDN = 'https://developer.mozilla.org/en-US/docs/';
const MLCC = 'https://developers.google.com/machine-learning/crash-course/';

export const CORE_DETAILS: Record<string, Detail> = {
  /* ------------------------------------------------------------------ OOP */
  'oop:classes-and-objects': d(
    'A class is a blueprint that bundles data (members) and behaviour (methods). An object is one instance of it with its own copy of the non-static data.',
    [
      'Defining a class reserves no memory. Each object does',
      'Object size is roughly the sum of its non-static members plus padding, and a vptr if the class has virtual functions',
      'In C++, `this` is a pointer to the current object. In Python, `self` is passed in explicitly',
      'struct and class in C++ differ only in default access: public vs private',
    ],
    ['What is the size of an empty class in C++, and why is it 1?', 'Difference between a class and a struct in C++?'],
    [
      ['Classes and objects in C++', `${G}cpp/c-classes-and-objects/`],
      ['Classes and objects in Python', `${G}python/python-classes-and-objects/`],
    ],
  ),
  'oop:encapsulation': d(
    'Encapsulation keeps an object’s data and the methods that change it together, and hides the data behind a small public interface so nothing outside can break its rules.',
    [
      'private: only the class itself. protected: the class and its children. public: everyone',
      'Getters and setters let you validate changes and keep invariants true',
      'Python has no real private members. `_x` is a convention and `__x` triggers name mangling',
      'Encapsulation is about protecting invariants, not just hiding fields',
    ],
    ['Encapsulation vs abstraction?', 'How do you get private members in Python?'],
    [
      ['Encapsulation in C++', `${G}cpp/encapsulation-in-cpp/`],
      ['Access specifiers in C++', `${G}cpp/access-modifiers-in-c/`],
      ['Encapsulation in Python', `${G}python/encapsulation-in-python/`],
    ],
  ),
  'oop:abstraction': d(
    'Abstraction shows what an object does and hides how it does it. In C++ it is done with abstract classes that declare pure virtual functions.',
    [
      'A pure virtual function is declared `= 0`. A class with one is abstract and cannot be instantiated',
      'C++ has no `interface` keyword. A class with only pure virtual functions acts as one',
      'In Python, use the `abc` module: `ABC` and `@abstractmethod`',
      'A derived class must override every pure virtual function, or it stays abstract too',
    ],
    ['Abstract class vs interface?', 'Can an abstract class have a constructor?'],
    [
      ['Abstraction in C++', `${G}cpp/abstraction-in-cpp/`],
      ['Pure virtual functions and abstract classes', `${G}cpp/pure-virtual-functions-and-abstract-classes/`],
      ['Abstraction in Python', `${G}python/data-abstraction-in-python/`],
    ],
  ),
  'oop:inheritance': d(
    'Inheritance lets a class reuse and extend another class. The child gets the parent’s members and can add or override behaviour.',
    [
      'Types: single, multiple, multilevel, hierarchical, hybrid',
      'Diamond problem: two parents share a grandparent, so the child gets two copies. `virtual` inheritance fixes it',
      'Constructors run base first then derived. Destructors run in reverse order',
      'public, protected and private inheritance change how the parent’s members are visible in the child',
    ],
    ['What is the diamond problem and how is it solved in C++ and in Python?', 'Does a derived class inherit constructors?'],
    [
      ['Inheritance in C++', `${G}cpp/inheritance-in-c/`],
      ['Multiple inheritance and the diamond problem', `${G}cpp/multiple-inheritance-in-c/`],
      ['Inheritance in Python', `${G}python/inheritance-in-python/`],
    ],
  ),
  'oop:polymorphism': d(
    'Polymorphism lets one interface behave differently based on the actual type. Compile-time polymorphism is overloading. Run-time polymorphism is overriding through virtual functions.',
    [
      'Overloading: same name, different parameters, resolved by the compiler',
      'Overriding: same signature in the child, picked at run time through a base pointer or reference',
      'Overriding needs `virtual` in the base class. Mark the child version `override`',
      'Templates give another kind of compile-time polymorphism',
    ],
    ['Overloading vs overriding?', 'Can you overload on return type alone?'],
    [
      ['Polymorphism in C++', `${G}cpp/cpp-polymorphism/`],
      ['Function overloading', `${G}cpp/function-overloading-c/`],
      ['Function overriding', `${G}cpp/function-overriding-in-cpp/`],
      ['Polymorphism in Python', `${G}python/polymorphism-in-python/`],
    ],
  ),
  'oop:virtual-functions-and-vtables': d(
    'A virtual function is resolved at run time. Each class with virtual functions has a vtable of function pointers, and each object holds a hidden vptr pointing to its class’s table.',
    [
      'Calling through a base pointer looks up the vtable through the vptr: dynamic dispatch',
      'Make the base destructor virtual whenever you delete through a base pointer. Otherwise the child destructor never runs',
      'Constructors cannot be virtual',
      'Calling a virtual function inside a constructor uses the class being built, not the child',
    ],
    ['Why must a base class destructor be virtual?', 'How does the vtable work, and what does it cost?'],
    [
      ['Virtual functions', `${G}cpp/virtual-function-cpp/`],
      ['Virtual destructors', `${G}cpp/virtual-destructor/`],
    ],
  ),
  'oop:constructors-and-destructors': d(
    'A constructor sets up an object when it is created and a destructor cleans up when it is destroyed. C++ tools like RAII rely on this.',
    [
      'Kinds: default, parameterized, copy, move',
      'Rule of three: if you write a destructor, copy constructor or copy assignment, you probably need all three. Rule of five adds the two moves',
      'Use an initializer list for const members, references and base classes',
      'RAII: get a resource in the constructor, release it in the destructor',
    ],
    ['When is the copy constructor called?', 'Why does a copy constructor take its argument by reference?'],
    [
      ['Constructors in C++', `${G}cpp/constructors-c/`],
      ['Copy constructor', `${G}cpp/copy-constructor-in-cpp/`],
      ['Destructors', `${G}cpp/destructors-c/`],
      ['Rule of three / five / zero (cppreference)', 'https://en.cppreference.com/cpp/language/rule_of_three'],
    ],
  ),
  'oop:shallow-vs-deep-copy': d(
    'A shallow copy copies member values, so pointers in both objects point at the same memory. A deep copy also copies what the pointers point to.',
    [
      'The default copy constructor makes a shallow copy',
      'A shallow copy of an owning pointer leads to a double free when both objects are destroyed',
      'Write your own copy constructor and assignment operator for a deep copy, or use smart pointers or containers',
      'Python: `copy.copy` is shallow, `copy.deepcopy` is deep',
    ],
    ['What goes wrong with a shallow copy of a class that owns a raw pointer?'],
    [['Shallow and deep copy in C++', `${G}cpp/shallow-copy-and-deep-copy-in-c/`]],
  ),
  'oop:static-members-and-methods': d(
    'A static member belongs to the class, not to any object. All objects share one copy, and a static method can be called without an object.',
    [
      'A static data member needs one definition outside the class (or `inline static` since C++17)',
      'Static methods have no `this`, so they cannot touch non-static members',
      'Typical uses: counting instances, shared config, factory methods',
      'Python: `@staticmethod` gets no self or cls. `@classmethod` gets cls',
    ],
    ['Can a static method be virtual?', '@classmethod vs @staticmethod in Python?'],
    [
      ['static keyword in C++', `${G}cpp/static-keyword-cpp/`],
      ['Static data members', `${G}cpp/cpp-static-data-members/`],
    ],
  ),
  'oop:operator-overloading-and-friend-functions': d(
    'Operator overloading gives operators like + or << a meaning for your types. A friend function is a non-member that can see a class’s private members.',
    [
      'Overload as a member or as a free function. `<<` for output must be a free function, usually a friend',
      'You cannot overload `::`, `.`, `.*`, `?:` or `sizeof`',
      'Friendship is not inherited and goes one way only',
      'Python does the same with dunder methods like `__add__` and `__eq__`',
    ],
    ['Why is operator<< usually a friend function?', 'Do friend functions break encapsulation?'],
    [
      ['Operator overloading', `${G}cpp/operator-overloading-cpp/`],
      ['Friend class and function', `${G}cpp/friend-class-function-cpp/`],
    ],
  ),
  'oop:composition-vs-inheritance': d(
    'Inheritance models is-a. Composition models has-a: a class holds other objects and delegates work to them. Most designs prefer composition because it couples classes less.',
    [
      'Inheritance ties the child to the parent’s implementation. Composition depends only on an interface',
      'Composition lets you swap behaviour at run time (Strategy pattern)',
      'Use inheritance when the child truly is a kind of the parent and must work anywhere the parent does',
    ],
    ['Why prefer composition over inheritance? Give an example'],
    [['Composition and delegation in C++', `${G}cpp/object-composition-delegation-in-c-with-examples/`]],
  ),
  'oop:python-specifics': d(
    'Python OOP is built on special (dunder) methods, and multiple inheritance follows the method resolution order (MRO).',
    [
      '`__init__` sets up an object. `__new__` actually creates it',
      '`__repr__`, `__str__`, `__eq__`, `__hash__`, `__len__`, `__iter__` hook into built-ins',
      'MRO uses C3 linearization. Check it with `Class.__mro__`. `super()` follows the MRO',
      'Everything is public. Use `@property` for controlled access',
    ],
    ['What is the MRO and how does super() use it?', 'Difference between __str__ and __repr__?'],
    [
      ['Special method names (Python docs)', 'https://docs.python.org/3/reference/datamodel.html'],
      ['The Python MRO (Python docs)', 'https://docs.python.org/3/howto/mro.html'],
      ['self in Python', `${G}python/self-in-python-class/`],
    ],
  ),

  /* ----------------------------------------------------------------- DBMS */
  'dbms:er-model': d(
    'The entity-relationship model describes data as entities (things), attributes (their properties) and relationships between them, before you design tables.',
    [
      'Cardinality: one-to-one, one-to-many, many-to-many',
      'A weak entity depends on another entity for its identity',
      'Mapping to tables: a many-to-many relationship becomes its own table',
      'Participation can be total (every entity takes part) or partial',
    ],
    ['Convert this ER diagram to tables', 'What is a weak entity?'],
    [
      ['Introduction to the ER model', `${G}dbms/introduction-of-er-model/`],
      ['Mapping an ER model to tables', `${G}dbms/mapping-from-er-model-to-relational-model/`],
    ],
  ),
  'dbms:keys': d(
    'Keys identify rows and link tables. A super key identifies rows uniquely, a candidate key is a minimal super key, and the primary key is the candidate key you choose.',
    [
      'Super key ⊇ candidate key; primary key is one candidate key; the rest are alternate keys',
      'A foreign key points to a primary key in another table and enforces referential integrity',
      'A composite key is made of more than one column',
      'A primary key cannot be NULL. A unique key can hold NULLs',
    ],
    ['Primary key vs unique key?', 'Candidate key vs super key?'],
    [['Types of keys', `${G}dbms/types-of-keys-in-relational-model-candidate-super-primary-alternate-and-foreign/`]],
  ),
  'dbms:normalization': d(
    'Normalization splits tables to remove redundancy and update anomalies, guided by functional dependencies.',
    [
      '1NF: atomic values, no repeating groups',
      '2NF: 1NF plus no partial dependency on part of a composite key',
      '3NF: 2NF plus no transitive dependency (non-key depends on non-key)',
      'BCNF: for every dependency X → Y, X is a super key',
      'Denormalize on purpose to speed up reads at the cost of redundancy',
    ],
    ['Normalize this table to 3NF', '3NF vs BCNF?', 'When would you denormalize?'],
    [
      ['Normal forms', `${G}dbms/normal-forms-in-dbms/`],
      ['Functional dependency', `${G}dbms/what-is-functional-dependency-in-dbms/`],
      ['Denormalization', `${G}dbms/denormalization-in-databases/`],
    ],
  ),
  'dbms:acid-properties': d(
    'ACID is the guarantee a transaction gives: it runs completely or not at all, leaves the data valid, does not see other transactions half-done, and survives a crash once committed.',
    [
      'Atomicity: all or nothing, through undo logs',
      'Consistency: constraints hold before and after',
      'Isolation: concurrent transactions behave as if run one by one, to the chosen level',
      'Durability: committed changes survive a crash, through write-ahead logs',
    ],
    ['Explain ACID with a bank transfer', 'How does a database guarantee durability?'],
    [['ACID properties', `${G}dbms/acid-properties-in-dbms/`]],
  ),
  'dbms:transactions-and-isolation-levels': d(
    'Isolation levels trade correctness for speed. Lower levels let more anomalies through.',
    [
      'Read uncommitted: dirty reads possible',
      'Read committed: no dirty reads, but non-repeatable reads possible',
      'Repeatable read: no non-repeatable reads, but phantoms possible',
      'Serializable: none of the three anomalies',
      'Dirty read = reading uncommitted data. Phantom = a re-run query returns new rows',
    ],
    ['Which anomalies does each isolation level allow?', 'What is a phantom read?'],
    [
      ['Isolation levels', `${G}dbms/transaction-isolation-levels-dbms/`],
      ['Concurrency problems in transactions', `${G}dbms/concurrency-problems-in-dbms-transactions/`],
    ],
  ),
  'dbms:concurrency-control': d(
    'Concurrency control keeps simultaneous transactions correct, usually with locks or timestamps.',
    [
      'Shared (read) locks can be held together. Exclusive (write) locks cannot',
      'Two-phase locking: a growing phase then a shrinking phase guarantees serializability',
      'Strict 2PL holds write locks until commit to avoid cascading rollbacks',
      'Deadlocks are handled by timeouts, wait-for graphs, or wait-die / wound-wait',
    ],
    ['What is two-phase locking?', 'How do databases detect deadlocks?'],
    [
      ['Concurrency control', `${G}dbms/concurrency-control-in-dbms/`],
      ['Two-phase locking', `${G}dbms/two-phase-locking-protocol/`],
      ['Deadlock in DBMS', `${G}dbms/deadlock-in-dbms/`],
    ],
  ),
  'dbms:indexing': d(
    'An index is a separate structure, usually a B+ tree, that finds rows without scanning the whole table. It speeds up reads and slows down writes.',
    [
      'B+ trees keep data in the leaves, linked for range scans. Height stays around 3–4 even for millions of rows',
      'Clustered index: the table is stored in index order, so only one per table',
      'Non-clustered index: a separate structure pointing to rows',
      'A composite index on (a, b) helps queries on a, or a and b, but not on b alone',
      'Every insert or update must also update the indexes',
    ],
    ['Clustered vs non-clustered index?', 'Why B+ trees and not hash tables or BSTs?', 'When can an index hurt?'],
    [
      ['Indexing in databases', `${G}dbms/indexing-in-databases-set-1/`],
      ['B+ tree', `${G}dbms/introduction-of-b-tree/`],
    ],
  ),
  'dbms:joins': d(
    'A join combines rows from two tables on a condition.',
    [
      'Inner: only matching rows. Left: all left rows plus matches, NULL otherwise. Right is the mirror. Full: everything',
      'Cross join: every pair (Cartesian product)',
      'Self join: a table joined to itself, such as employee to manager',
      'Prefer joins to correlated subqueries for speed, though optimizers often rewrite them anyway',
    ],
    ['Write a query: employees who earn more than their manager', 'Left join vs inner join on this data?'],
    [
      ['SQL joins', `${G}sql/sql-join-set-1-inner-left-right-and-full-joins/`],
      ['Inner vs outer join', `${G}dbms/inner-join-vs-outer-join/`],
    ],
  ),
  'dbms:sql-vs-nosql': d(
    'SQL databases are relational with fixed schemas and strong transactions. NoSQL databases relax that for flexible schemas and easier horizontal scaling.',
    [
      'NoSQL types: document (MongoDB), key-value (Redis), wide-column (Cassandra), graph (Neo4j)',
      'SQL fits relational data and multi-row transactions. NoSQL fits huge scale, flexible shapes, simple access patterns',
      'Many NoSQL stores choose availability over strict consistency (see CAP)',
      'This app uses MongoDB, a document store',
    ],
    ['When would you pick MongoDB over PostgreSQL?'],
    [
      ['SQL or NoSQL?', `${G}system-design/which-database-to-choose-while-designing-a-system-sql-or-nosql/`],
      ['Types of NoSQL databases', `${G}nosql/types-of-nosql-databases/`],
    ],
  ),
  'dbms:views-stored-procedures-and-triggers': d(
    'A view is a saved query that acts like a table. A stored procedure is saved code you call. A trigger runs on its own when rows change.',
    [
      'Views simplify queries and limit which columns users see',
      'A materialized view stores the result and must be refreshed',
      'Stored procedures cut round trips and keep logic in the database',
      'Triggers suit audit logs and derived columns, but hidden logic is hard to debug',
    ],
    ['View vs materialized view?'],
    [
      ['SQL views', `${G}sql/sql-views/`],
      ['Stored procedures', `${G}sql/what-is-stored-procedures-in-sql/`],
      ['Triggers', `${G}sql/sql-trigger-student-database/`],
    ],
  ),
  'dbms:replication-and-sharding-basics': d(
    'Replication copies the same data to several machines for availability and read scaling. Sharding splits data across machines so each holds a part.',
    [
      'Leader-follower: writes go to the leader, reads can go to followers, with replication lag',
      'Sync replication is safer but slower. Async is faster but can lose recent writes',
      'Shard by a key (hash or range). A bad key causes hot shards',
      'Cross-shard joins and transactions are hard',
    ],
    ['Replication vs sharding?', 'How do you pick a shard key?'],
    [
      ['Data replication', `${G}dbms/data-replication-in-dbms/`],
      ['Database sharding', `${G}system-design/database-sharding-a-system-design-concept/`],
    ],
  ),

  /* ------------------------------------------------------------------- OS */
  'os:process-vs-thread': d(
    'A process is a running program with its own address space. A thread is a path of execution inside a process. Threads of one process share its memory.',
    [
      'Threads share code, heap and open files. Each has its own stack and registers',
      'Creating and switching threads is cheaper than processes',
      'One thread crashing can take down the whole process. Processes are isolated',
      'Threads communicate through shared memory, which needs synchronization',
    ],
    ['Process vs thread?', 'What do threads share and what do they not?'],
    [
      ['Process vs thread', `${G}operating-systems/difference-between-process-and-thread/`],
      ['Threads', `${G}operating-systems/thread-in-operating-system/`],
    ],
  ),
  'os:process-states-and-pcb': d(
    'A process moves between states as it runs. The OS tracks each one in a process control block (PCB).',
    [
      'States: new, ready, running, waiting (blocked), terminated',
      'Running → waiting on I/O; waiting → ready when it finishes; ready → running when scheduled',
      'The PCB holds the PID, state, program counter, registers, memory info, open files and scheduling info',
      'A zombie has exited but its parent has not read its status. An orphan’s parent exited first',
    ],
    ['Draw the process state diagram', 'Zombie vs orphan process?'],
    [
      ['Process states', `${G}operating-systems/states-of-a-process-in-operating-systems/`],
      ['Process control block', `${G}operating-systems/process-control-block-in-os/`],
    ],
  ),
  'os:cpu-scheduling': d(
    'The scheduler decides which ready process runs next. Algorithms trade waiting time, response time and fairness.',
    [
      'FCFS: simple, but short jobs wait behind long ones (convoy effect)',
      'SJF / SRTF: optimal average waiting time, but needs burst times and can starve long jobs',
      'Priority: can starve low priority. Aging fixes it',
      'Round robin: a time quantum per turn. Good response time',
      'Turnaround = completion − arrival. Waiting = turnaround − burst',
    ],
    ['Compute average waiting time for these jobs under SJF and RR', 'Preemptive vs non-preemptive?'],
    [
      ['CPU scheduling', `${G}operating-systems/cpu-scheduling-in-operating-systems/`],
      ['Preemptive vs non-preemptive', `${G}operating-systems/preemptive-and-non-preemptive-scheduling/`],
      ['Starvation and aging', `${G}operating-systems/starvation-and-aging-in-operating-systems/`],
    ],
  ),
  'os:context-switching': d(
    'A context switch saves the running process’s state into its PCB and loads another’s, so the CPU can switch between them.',
    [
      'Saved state: registers, program counter, stack pointer, memory mappings',
      'It is pure overhead. No useful work happens during it',
      'Thread switches within a process are cheaper: no address space change, fewer cache and TLB flushes',
      'Triggered by interrupts, system calls, I/O waits or the time quantum ending',
    ],
    ['What happens during a context switch and why is it expensive?'],
    [['Context switch', `${G}operating-systems/context-switch-in-operating-system/`]],
  ),
  'os:synchronization': d(
    'When threads share data, a race condition gives results that depend on timing. Synchronization makes only one thread enter the critical section at a time.',
    [
      'A solution needs mutual exclusion, progress and bounded waiting',
      'Mutex: a lock owned by one thread, released by the same thread',
      'Semaphore: a counter. wait() decrements and blocks at 0; signal() increments. A binary semaphore works like a lock',
      'Monitors and condition variables wrap this up at a higher level',
    ],
    ['Mutex vs semaphore?', 'What is a race condition? Show one'],
    [
      ['Race condition', `${G}operating-systems/race-condition-in-operating-systems/`],
      ['Critical section', `${G}operating-systems/critical-section-in-synchronization/`],
      ['Mutex vs semaphore', `${G}operating-systems/mutex-vs-semaphore/`],
      ['Semaphores', `${G}operating-systems/semaphores-in-process-synchronization/`],
    ],
  ),
  'os:classic-problems': d(
    'Three standard problems test whether you can apply semaphores correctly.',
    [
      'Producer-consumer: a bounded buffer with semaphores empty, full and a mutex',
      'Readers-writers: many readers or one writer. Watch for writer starvation',
      'Dining philosophers: naive locking deadlocks. Fix by ordering forks or letting at most four sit',
    ],
    ['Write producer-consumer with semaphores'],
    [
      ['Classical IPC problems', `${G}operating-systems/classical-ipc-problems/`],
      ['Producer-consumer with semaphores', `${G}operating-systems/producer-consumer-problem-using-semaphores-set-1/`],
    ],
  ),
  'os:deadlock': d(
    'A deadlock is a set of processes each waiting for a resource another one holds, so none can move.',
    [
      'All four must hold: mutual exclusion, hold and wait, no preemption, circular wait',
      'Prevention: break one condition, such as ordering resources to stop circular wait',
      'Avoidance: Banker’s algorithm only grants requests that keep the system in a safe state',
      'Detection: find cycles in the resource allocation graph, then kill or roll back',
    ],
    ['What are the four conditions for deadlock?', 'Walk through the Banker’s algorithm', 'Deadlock vs starvation vs livelock?'],
    [
      ['Introduction to deadlock', `${G}operating-systems/introduction-of-deadlock-in-operating-system/`],
      ['Deadlock prevention', `${G}operating-systems/deadlock-prevention/`],
      ['Banker’s algorithm', `${G}operating-systems/bankers-algorithm-in-operating-system-2/`],
    ],
  ),
  'os:memory-management': d(
    'The OS gives each process memory and maps its logical addresses to physical ones, usually through paging.',
    [
      'Paging: fixed-size pages map to frames through a page table. No external fragmentation',
      'Segmentation: variable-size logical segments (code, stack). Has external fragmentation',
      'The TLB caches page table entries to speed up translation',
      'Internal fragmentation: waste inside a block. External: free space split into small gaps',
    ],
    ['Paging vs segmentation?', 'What is the TLB?'],
    [
      ['Memory management', `${G}operating-systems/memory-management-in-operating-system/`],
      ['Paging', `${G}operating-systems/paging-in-operating-system/`],
    ],
  ),
  'os:virtual-memory': d(
    'Virtual memory lets a process use more memory than is physically there by keeping some pages on disk and loading them when needed.',
    [
      'Page fault: the page is not in RAM, so the OS loads it from disk',
      'Page replacement: FIFO, LRU, Optimal (the benchmark). FIFO can show Belady’s anomaly',
      'Thrashing: so many page faults that the system spends its time swapping. Fix with fewer processes or more frames',
      'Demand paging loads a page only when it is first used',
    ],
    ['Count page faults for this reference string under FIFO and LRU', 'What is thrashing?'],
    [
      ['Virtual memory', `${G}operating-systems/virtual-memory-in-operating-system/`],
      ['Page replacement algorithms', `${G}operating-systems/page-replacement-algorithms-in-operating-systems/`],
      ['Thrashing', `${G}operating-systems/techniques-to-handle-thrashing/`],
    ],
  ),
  'os:inter-process-communication': d(
    'Processes have separate memory, so the OS provides ways for them to exchange data.',
    [
      'Pipes: one-way byte streams, usually between parent and child. Named pipes (FIFOs) work between unrelated processes',
      'Shared memory: fastest, but needs synchronization',
      'Message queues: structured messages through the kernel',
      'Sockets: work across machines too. Signals: simple notifications',
    ],
    ['Which IPC would you use for high-throughput data, and why?'],
    [['Inter-process communication', `${G}operating-systems/inter-process-communication-ipc/`]],
  ),
  'os:user-mode-vs-kernel-mode-and-system-calls': d(
    'The CPU runs user programs in a restricted mode. Privileged work like I/O runs in kernel mode, reached through system calls.',
    [
      'A system call switches to kernel mode through a trap, does the work, then returns',
      'Examples: fork, exec, read, write, open, mmap',
      'fork() copies the process (copy-on-write). exec() replaces its program',
      'Mode switches cost time, which is why I/O is batched and buffered',
    ],
    ['What happens during a system call?', 'fork vs exec?'],
    [
      ['User and kernel mode', `${G}operating-systems/user-mode-and-kernel-mode-switching/`],
      ['System calls', `${G}operating-systems/introduction-of-system-call/`],
      ['Kernel', `${G}operating-systems/kernel-in-operating-system/`],
    ],
  ),

  /* ------------------------------------------------------------------- CN */
  'cn:osi-vs-tcp-ip-model': d(
    'Both models split networking into layers. OSI has seven and is used for teaching. TCP/IP has four and is what the internet actually runs on.',
    [
      'OSI: physical, data link, network, transport, session, presentation, application',
      'TCP/IP: link, internet, transport, application',
      'Examples: Ethernet (link), IP (network), TCP / UDP (transport), HTTP / DNS (application)',
      'Devices: hub (L1), switch (L2), router (L3)',
    ],
    ['Name the OSI layers with one protocol each', 'Switch vs router?'],
    [
      ['OSI model', `${G}computer-networks/open-systems-interconnection-model-osi/`],
      ['OSI vs TCP/IP', `${G}computer-networks/difference-between-osi-model-and-tcp-ip-model/`],
    ],
  ),
  'cn:tcp-vs-udp': d(
    'TCP is connection-based, reliable and ordered. UDP sends independent datagrams with no guarantees but very little overhead.',
    [
      'TCP: handshake, acknowledgements, retransmission, flow and congestion control',
      'UDP: no connection, no ordering, small 8-byte header',
      'TCP for web, email, file transfer. UDP for video calls, games, DNS lookups',
      'QUIC (HTTP/3) builds reliability on top of UDP',
    ],
    ['Why does DNS use UDP?', 'Why do video calls prefer UDP?'],
    [
      ['TCP vs UDP', `${G}computer-networks/differences-between-tcp-and-udp/`],
      ['TCP', `${G}computer-networks/what-is-transmission-control-protocol-tcp/`],
    ],
  ),
  'cn:tcp-three-way-handshake-and-teardown': d(
    'TCP opens a connection with SYN, SYN-ACK, ACK so both sides agree on sequence numbers, and closes it with FIN and ACK from each side.',
    [
      'Client SYN (seq x) → server SYN-ACK (seq y, ack x+1) → client ACK (ack y+1)',
      'Teardown uses four messages because each direction closes on its own',
      'TIME_WAIT keeps the closed socket around so stray packets cannot confuse a new connection',
      'A SYN flood attack leaves many half-open connections',
    ],
    ['Why three messages and not two?', 'What is TIME_WAIT for?'],
    [
      ['Three-way handshake', `${G}computer-networks/tcp-3-way-handshake-process/`],
      ['Connection termination', `${G}computer-networks/tcp-connection-termination/`],
    ],
  ),
  'cn:flow-control-and-congestion-control': d(
    'Flow control stops the sender overwhelming the receiver. Congestion control stops senders overwhelming the network.',
    [
      'Flow control: the receiver advertises a window of how much it can take (sliding window)',
      'Congestion control: slow start doubles the window, then grows it slowly after a threshold',
      'On loss, TCP shrinks the window (multiplicative decrease)',
      'Fast retransmit triggers on three duplicate ACKs',
    ],
    ['Flow control vs congestion control?', 'Explain slow start'],
    [
      ['Congestion control in TCP', `${G}computer-networks/congestion-control-in-computer-networks/`],
      ['Sliding window: Go-Back-N', `${G}computer-networks/sliding-window-protocol-set-2-receiver-side/`],
    ],
  ),
  'cn:ip-addressing-and-subnetting': d(
    'An IP address identifies a device on a network. Subnetting splits a network into smaller ones using a mask.',
    [
      'IPv4 is 32 bits. IPv6 is 128 bits',
      'CIDR /24 means 24 network bits: 2⁸ − 2 = 254 usable hosts',
      'Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16',
      'Network address = IP AND mask. Broadcast = all host bits set to 1',
    ],
    ['How many hosts fit in a /27?', 'Public vs private IP?'],
    [
      ['Subnetting', `${G}computer-networks/introduction-to-subnetting/`],
      ['Classless addressing (CIDR)', `${G}computer-networks/ip-addressing-classless-addressing/`],
      ['IPv4 vs IPv6', `${G}computer-networks/differences-between-ipv4-and-ipv6/`],
    ],
  ),
  'cn:dns': d(
    'DNS turns names like google.com into IP addresses through a hierarchy of servers, with caching at every step.',
    [
      'Order: browser cache → OS cache → resolver → root → TLD (.com) → authoritative server',
      'Records: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), NS, TXT',
      'TTL decides how long a record is cached',
      'Mostly UDP on port 53. Falls back to TCP for large replies',
    ],
    ['Walk through resolving www.example.com', 'A record vs CNAME?'],
    [
      ['DNS', `${G}computer-networks/domain-name-system-dns-in-application-layer/`],
      ['DNS caching', `${G}computer-networks/what-is-dns-caching/`],
    ],
  ),
  'cn:http-and-https': d(
    'HTTP is the request-response protocol of the web. HTTPS is HTTP over TLS, which encrypts traffic and proves the server’s identity.',
    [
      'Methods: GET, POST, PUT, PATCH, DELETE. GET, PUT and DELETE should be idempotent',
      'Status codes: 2xx success, 3xx redirect, 4xx client error (401, 403, 404, 429), 5xx server error',
      'HTTP is stateless. Cookies and tokens carry state',
      'TLS: agree on keys with asymmetric crypto, then encrypt with a symmetric key. Certificates prove identity',
      'HTTP/2 multiplexes requests on one connection. HTTP/3 runs on QUIC',
    ],
    ['PUT vs PATCH vs POST?', '401 vs 403?', 'How does HTTPS keep data safe?'],
    [
      ['HTTP overview (MDN)', `${MDN}Web/HTTP/Guides/Overview`],
      ['Status codes (MDN)', `${MDN}Web/HTTP/Reference/Status`],
      ['How HTTPS works', `${G}html/explain-working-of-https/`],
    ],
  ),
  'cn:what-happens-when-you-type-a-url': d(
    'The classic question that touches every layer. Walk through it in order.',
    [
      '1. Parse the URL. Check the browser’s caches and HSTS',
      '2. DNS lookup for the IP',
      '3. TCP handshake, then TLS handshake for HTTPS',
      '4. Send the HTTP request. Servers, load balancers and caches answer',
      '5. Browser parses HTML, fetches CSS / JS / images, builds the DOM and renders',
    ],
    ['What happens when you type google.com and press Enter?'],
    [
      ['How browsers work (MDN)', `${MDN}Web/Performance/Guides/How_browsers_work`],
      ['What happens when you type a URL', `${G}computer-networks/what-happens-when-we-type-a-url/`],
    ],
  ),
  'cn:arp-dhcp-and-nat': d(
    'Three protocols that make a local network work: ARP finds MAC addresses, DHCP hands out IPs, NAT shares one public IP.',
    [
      'ARP: broadcasts “who has this IP?” and the owner replies with its MAC',
      'DHCP: Discover, Offer, Request, Acknowledge (DORA)',
      'NAT: the router rewrites private addresses to its public one and tracks connections',
      'NAT is why devices at home cannot be reached from outside without port forwarding',
    ],
    ['Explain DHCP’s DORA steps', 'Why do we need NAT?'],
    [
      ['ARP', `${G}computer-networks/arp-protocol/`],
      ['DHCP', `${G}computer-networks/dynamic-host-configuration-protocol-dhcp/`],
      ['NAT', `${G}computer-networks/network-address-translation-nat/`],
    ],
  ),
  'cn:rest-vs-websockets': d(
    'REST uses separate HTTP requests the client starts. WebSockets keep one connection open so either side can send at any time.',
    [
      'REST: stateless, cacheable, resources with HTTP methods',
      'Polling asks repeatedly. Long polling holds a request until there is data',
      'WebSockets start as HTTP then upgrade. Good for chat, live scores, collaboration',
      'Server-sent events: one-way server push over plain HTTP',
    ],
    ['How would you build a chat app’s real-time updates?'],
    [
      ['WebSockets API (MDN)', `${MDN}Web/API/WebSockets_API`],
      ['WebSocket vs HTTP', `${G}web-tech/what-is-web-socket-and-how-it-is-different-from-the-http/`],
    ],
  ),
  'cn:cookies-sessions-and-tokens': d(
    'HTTP forgets everything between requests, so logins are kept with a session ID in a cookie or a signed token.',
    [
      'Session: the server stores state, and the cookie holds only an ID',
      'JWT: a signed token holding claims. The server checks the signature without storing anything',
      'Cookie flags: HttpOnly (no JS access), Secure (HTTPS only), SameSite (limits cross-site sending)',
      'This app keeps a signed JWT in an HttpOnly cookie',
    ],
    ['Session vs JWT?', 'How do HttpOnly and SameSite protect users?'],
    [
      ['Cookies (MDN)', `${MDN}Web/HTTP/Guides/Cookies`],
      ['Introduction to JWT', 'https://www.jwt.io/introduction'],
    ],
  ),

  /* ------------------------------------------------------------------- ML */
  'ml:bias-variance-trade-off': d(
    'Error comes from bias (the model is too simple to capture the pattern) and variance (it is too sensitive to the training data). Lowering one usually raises the other.',
    [
      'High bias = underfitting: bad on training and test data',
      'High variance = overfitting: good on training, bad on test',
      'More data lowers variance. A bigger model lowers bias',
      'Expected error = bias² + variance + irreducible noise',
    ],
    ['Your model has 99% train and 70% test accuracy. What is wrong and what would you try?'],
    [
      ['Bias-variance trade-off', `${G}machine-learning/ml-bias-variance-trade-off/`],
      ['Overfitting (Google ML Crash Course)', `${MLCC}overfitting`],
    ],
  ),
  'ml:overfitting-and-regularization': d(
    'Overfitting means learning noise in the training data. Regularization penalizes complexity so the model generalizes.',
    [
      'L2 (ridge): shrinks weights. L1 (lasso): pushes some to exactly zero, which selects features',
      'Dropout: randomly turns off neurons during training',
      'Early stopping: stop when validation loss starts rising',
      'Also: more data, augmentation, simpler models',
    ],
    ['L1 vs L2?', 'How does dropout reduce overfitting?'],
    [
      ['Underfitting and overfitting', `${G}machine-learning/underfitting-and-overfitting-in-machine-learning/`],
      ['Regularization', `${G}machine-learning/regularization-in-machine-learning/`],
    ],
  ),
  'ml:train-validation-test-and-cross-validation': d(
    'Train on one part of the data, tune on another, and report on a third you never touched. Cross-validation reuses data when there is little of it.',
    [
      'Validation set: for choosing hyperparameters. Test set: only for the final number',
      'k-fold: train k times, each time holding out a different fold, then average',
      'Stratify folds for imbalanced classes. Split by time for time series',
      'Data leakage: information from the test set sneaks into training, such as scaling before splitting',
    ],
    ['Why do we need a separate validation set?', 'What is data leakage? Give an example'],
    [
      ['Dividing the dataset (Google)', `${MLCC}overfitting/dividing-datasets`],
      ['Cross-validation', `${G}machine-learning/cross-validation-machine-learning/`],
    ],
  ),
  'ml:evaluation-metrics': d(
    'Pick the metric that matches the cost of each mistake. Accuracy misleads when classes are imbalanced.',
    [
      'Precision = TP / (TP + FP): of predicted positives, how many are right',
      'Recall = TP / (TP + FN): of real positives, how many were found',
      'F1 = harmonic mean of precision and recall',
      'ROC-AUC: ranking quality across all thresholds. PR-AUC is better for rare positives',
      'Regression: MAE, MSE, RMSE, R²',
    ],
    ['For cancer screening, precision or recall?', 'Why is accuracy bad for fraud detection?'],
    [
      ['Precision and recall (Google)', `${MLCC}classification/accuracy-precision-recall`],
      ['Confusion matrix', `${G}machine-learning/confusion-matrix-machine-learning/`],
      ['AUC-ROC', `${G}machine-learning/auc-roc-curve/`],
    ],
  ),
  'ml:linear-and-logistic-regression': d(
    'Linear regression predicts a number with a weighted sum. Logistic regression passes that sum through a sigmoid to predict a probability.',
    [
      'Linear regression loss: mean squared error',
      'Logistic regression loss: log loss (cross-entropy)',
      'Weights show how much each feature moves the output, if features are scaled',
      'Logistic regression is a linear classifier: its decision boundary is a straight line or plane',
    ],
    ['Why not use MSE for logistic regression?', 'What do the coefficients mean?'],
    [
      ['Linear regression (Google)', `${MLCC}linear-regression`],
      ['Logistic regression (Google)', `${MLCC}logistic-regression`],
    ],
  ),
  'ml:gradient-descent': d(
    'Gradient descent lowers the loss by stepping the weights against the gradient, again and again.',
    [
      'Update: w ← w − learning rate × gradient',
      'Batch uses all data per step. SGD uses one example. Mini-batch is in between and is the usual choice',
      'Too high a learning rate diverges. Too low crawls',
      'Momentum and Adam adapt the steps for faster, steadier training',
      'Scale features so the loss surface is not stretched',
    ],
    ['Batch vs stochastic vs mini-batch?', 'What does Adam add?'],
    [
      ['Gradient descent (Google)', `${MLCC}linear-regression/gradient-descent`],
      ['Gradient descent', `${G}machine-learning/what-is-gradient-descent/`],
    ],
  ),
  'ml:decision-trees-random-forests-and-boosting': d(
    'A decision tree splits data on feature thresholds. Random forests average many trees. Boosting builds trees one after another to fix earlier errors.',
    [
      'Splits are chosen by Gini impurity or information gain (entropy)',
      'A single deep tree overfits. Limit depth or prune',
      'Random forest = bagging (bootstrap samples) plus random feature subsets. Lowers variance',
      'Boosting (AdaBoost, gradient boosting, XGBoost) lowers bias. Often best on tabular data',
    ],
    ['Bagging vs boosting?', 'How does a decision tree choose a split?'],
    [
      ['Decision trees', `${G}machine-learning/decision-tree-introduction-example/`],
      ['Random forest', `${G}machine-learning/random-forest-algorithm-in-machine-learning/`],
      ['Bagging vs boosting', `${G}machine-learning/bagging-vs-boosting-in-machine-learning/`],
    ],
  ),
  'ml:neural-networks-and-backpropagation': d(
    'A neural network stacks layers of weighted sums and non-linear activations. Backpropagation uses the chain rule to get each weight’s gradient.',
    [
      'Activations: ReLU (default for hidden layers), sigmoid, tanh, softmax (output for classes)',
      'Without non-linear activations, stacked layers collapse into one linear model',
      'Forward pass computes the loss. Backward pass computes gradients layer by layer',
      'Vanishing gradients: fixed by ReLU, good initialization, normalization, residual connections',
    ],
    ['Why do we need activation functions?', 'What is the vanishing gradient problem?'],
    [
      ['Neural networks (Google)', `${MLCC}neural-networks`],
      ['Backpropagation', `${G}machine-learning/backpropagation-in-neural-network/`],
    ],
  ),
  'ml:cnns': d(
    'Convolutional networks slide small learned filters over an image, so they find local patterns anywhere with far fewer weights than dense layers.',
    [
      'Convolution layers detect features. Pooling shrinks the size',
      'Early layers find edges. Deeper ones find shapes and objects',
      'Weight sharing makes CNNs efficient and translation-tolerant',
      'Transfer learning: start from a pretrained model like ResNet and fine-tune',
    ],
    ['Why CNNs over fully connected layers for images?', 'What does pooling do?'],
    [['Convolutional neural networks', `${G}machine-learning/introduction-convolution-neural-network/`]],
  ),
  'ml:transformers-and-attention': d(
    'Transformers process a sequence with self-attention, so every token can look at every other token. They power LLMs.',
    [
      'Attention(Q, K, V) = softmax(QKᵀ / √d) V',
      'Multi-head attention learns several kinds of relationship at once',
      'Positional encodings add word order, since attention alone has none',
      'Encoder-only (BERT) for understanding. Decoder-only (GPT) for generation',
      'Attention costs O(n²) in sequence length',
    ],
    ['Explain self-attention', 'Why divide by √d?', 'BERT vs GPT?'],
    [
      ['The Illustrated Transformer', 'https://jalammar.github.io/illustrated-transformer/'],
      ['Large language models (Google)', `${MLCC}llm`],
    ],
  ),
  'ml:embeddings-and-vector-search': d(
    'An embedding maps an item like a word or document to a vector, so similar items land close together. Vector search finds the nearest vectors fast.',
    [
      'Similarity: cosine similarity or dot product',
      'Exact search is slow at scale. Approximate search (HNSW, IVF) trades a little accuracy for speed',
      'Vector databases: Chroma, FAISS, Pinecone, pgvector',
      'Your IBM course covers Chroma DB',
    ],
    ['How does semantic search differ from keyword search?'],
    [['Embeddings (Google)', `${MLCC}embeddings`]],
  ),
  'ml:rag': d(
    'Retrieval-augmented generation fetches relevant documents and puts them in the prompt, so an LLM answers from your data and makes fewer things up.',
    [
      'Pipeline: chunk documents → embed → store in a vector DB → retrieve top-k → generate',
      'Chunk size and overlap matter a lot',
      'Improvements: hybrid search (keyword + vector), reranking, query rewriting',
      'Evaluate retrieval (recall@k) and answers (faithfulness, relevance) separately',
    ],
    ['Walk through a RAG system you built', 'How would you reduce hallucinations?'],
    [
      ['What is RAG?', `${G}nlp/what-is-retrieval-augmented-generation-rag/`],
      ['Your IBM RAG course', 'https://www.coursera.org/learn/build-rag-applications-get-started'],
    ],
  ),
  'ml:imbalanced-data': d(
    'When one class is rare, a model can score high accuracy by ignoring it. You need the right metric and a way to rebalance.',
    [
      'Use precision, recall, F1 or PR-AUC, not accuracy',
      'Resample: oversample the rare class (SMOTE) or undersample the common one',
      'Class weights make mistakes on the rare class cost more',
      'Tune the decision threshold instead of using 0.5',
    ],
    ['You have 1% fraud cases. How do you train and evaluate?'],
    [['Handling imbalanced data', `${G}machine-learning/handling-imbalanced-data-for-classification/`]],
  ),
  'ml:models-in-production': d(
    'A trained model is only useful once it serves predictions reliably and is watched for decay.',
    [
      'Serving: batch jobs or a real-time API (FastAPI, Flask)',
      'Data drift: inputs change. Concept drift: the relationship changes',
      'Monitor inputs, prediction distribution and business metrics. Retrain on a schedule or trigger',
      'Version data, code and models together (MLOps)',
    ],
    ['How would you know your deployed model has gone stale?'],
    [
      ['Production ML systems (Google)', `${MLCC}production-ml-systems`],
      ['What is MLOps?', `${G}machine-learning/what-is-mlops/`],
      ['Your ML in Production course', 'https://www.coursera.org/learn/introduction-to-machine-learning-in-production'],
    ],
  ),
};
