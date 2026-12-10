import { G, type Detail } from './types';

const S = `${G}sql/`;

/** Concept pages, each checked to load */
const C = {
  select: ['SELECT', `${S}sql-select-query/`],
  where: ['WHERE', `${S}sql-where-clause/`],
  andOr: ['AND and OR', `${S}sql-and-and-or-operators/`],
  isNull: ['IS NULL', `${S}sql-is-null-operator/`],
  distinct: ['DISTINCT', `${S}sql-distinct-clause/`],
  orderBy: ['ORDER BY', `${S}sql-order-by/`],
  limit: ['LIMIT', `${S}sql-limit-clause/`],
  joins: ['Joins', `${S}sql-join-set-1-inner-left-right-and-full-joins/`],
  leftJoin: ['LEFT JOIN', `${S}sql-left-join/`],
  selfJoin: ['Self join', `${S}sql-self-join/`],
  crossJoin: ['CROSS JOIN', `${S}sql-cross-join/`],
  groupBy: ['GROUP BY', `${S}sql-group-by/`],
  having: ['HAVING', `${S}sql-having-clause-with-examples/`],
  aggregates: ['Aggregate functions', `${S}aggregate-functions-in-sql/`],
  count: ['COUNT', `${S}sql-count-function/`],
  caseWhen: ['CASE', `${S}sql-case-statement/`],
  subquery: ['Subqueries', `${S}sql-subquery/`],
  exists: ['EXISTS', `${S}sql-exists/`],
  inOp: ['IN', `${S}sql-in-operator/`],
  window: ['Window functions', `${S}window-functions-in-sql/`],
  rank: ['RANK and DENSE_RANK', `${G}sql-server/rank-and-dense-rank-in-sql-server/`],
  cte: ['Common table expressions (WITH)', `${S}cte-in-sql/`],
  union: ['UNION', `${S}sql-union-operator/`],
  unionAll: ['UNION ALL', `${S}sql-union-all/`],
  dates: ['Date functions', `${S}date-functions-in-sql/`],
  between: ['BETWEEN', `${S}sql-between/`],
  strings: ['String functions', `${S}sql-string-functions/`],
  like: ['LIKE', `${S}sql-like/`],
  regex: ['Regular expressions', `${S}regular-expressions-in-sql/`],
  deleteDup: ['Deleting duplicate rows', `${S}sql-query-to-delete-duplicate-rows/`],
  deleteJoin: ['DELETE with JOIN', `${S}sql-delete-join/`],
} satisfies Record<string, [string, string]>;

type Key = keyof typeof C;

const q = (summary: string, points: string[], concepts: Key[], pitfall?: string): Detail => ({
  summary,
  points,
  questions: pitfall ? [pitfall] : undefined,
  links: concepts.map((k) => C[k]),
});

/** Keyed by LeetCode slug, the same key the done box uses */
export const SQL_DETAILS: Record<string, Detail> = {
  /* Select */
  'recyclable-and-low-fat-products': q(
    'Return the products that are both low fat and recyclable.',
    ['Filter with WHERE and combine the two conditions with AND', "Flags are stored as 'Y' / 'N' strings"],
    ['where', 'andOr'],
  ),
  'find-customer-referee': q(
    'List customers who were not referred by customer 2.',
    ['`referee_id != 2` drops rows where referee_id is NULL, because NULL compared to anything is unknown', 'Use `referee_id != 2 OR referee_id IS NULL`'],
    ['where', 'isNull'],
    'Why does `WHERE referee_id <> 2` miss customers with no referee?',
  ),
  'big-countries': q(
    'Return countries that are big by area or by population.',
    ['Two conditions joined with OR', 'UNION of two queries also works and can use two indexes'],
    ['where', 'andOr', 'union'],
  ),
  'article-views-i': q(
    'Find authors who viewed at least one of their own articles.',
    ['Rows where author_id = viewer_id', 'DISTINCT removes repeats, then ORDER BY id'],
    ['distinct', 'orderBy'],
  ),
  'invalid-tweets': q(
    'Return tweets whose content is longer than 15 characters.',
    ['CHAR_LENGTH counts characters. LENGTH counts bytes, which differs for non-ASCII text'],
    ['strings', 'where'],
  ),

  /* Basic joins */
  'replace-employee-id-with-the-unique-identifier': q(
    'Show each employee’s unique ID, or NULL if they have none.',
    ['LEFT JOIN keeps every employee even without a match', 'An inner join would drop employees with no unique ID'],
    ['leftJoin'],
    'When do you need a LEFT JOIN instead of an INNER JOIN?',
  ),
  'product-sales-analysis-i': q(
    'Show product name, year and price for every sale.',
    ['Plain INNER JOIN on product_id'],
    ['joins'],
  ),
  'customer-who-visited-but-did-not-make-any-transactions': q(
    'Count, per customer, the visits that had no transaction.',
    ['LEFT JOIN visits to transactions, keep rows where the transaction side IS NULL', 'Then GROUP BY customer and COUNT'],
    ['leftJoin', 'isNull', 'groupBy'],
    'Write the anti-join pattern: rows in A with no match in B',
  ),
  'rising-temperature': q(
    'Find days warmer than the day before.',
    ['Self join the table on `DATEDIFF(w1.recordDate, w2.recordDate) = 1`', 'Do not compare ids: dates may not be in id order', 'LAG over ORDER BY date works too, but check the previous row is really yesterday'],
    ['selfJoin', 'dates', 'window'],
  ),
  'average-time-of-process-per-machine': q(
    'Average how long each machine takes per process, from start and end rows.',
    ['Self join start rows to end rows on machine and process', 'AVG(end − start), rounded to 3 places', 'Or conditional sums: SUM(CASE end THEN t ELSE −t END) / COUNT(DISTINCT process)'],
    ['selfJoin', 'aggregates', 'caseWhen'],
  ),
  'employee-bonus': q(
    'List employees with a bonus under 1000, including those with no bonus at all.',
    ['LEFT JOIN Bonus, then `bonus < 1000 OR bonus IS NULL`'],
    ['leftJoin', 'isNull'],
  ),
  'students-and-examinations': q(
    'Count how many times each student took each subject, showing zeros too.',
    ['CROSS JOIN students and subjects to get every pair', 'LEFT JOIN exams onto those pairs and COUNT the exam column (not *) so missing ones give 0'],
    ['crossJoin', 'leftJoin', 'count'],
    'Why COUNT(e.subject_name) and not COUNT(*) here?',
  ),
  'managers-with-at-least-5-direct-reports': q(
    'Find managers with five or more direct reports.',
    ['GROUP BY managerId HAVING COUNT(*) >= 5 in a subquery', 'Then join back to get the names'],
    ['groupBy', 'having', 'subquery'],
  ),
  'confirmation-rate': q(
    'Each user’s share of confirmation requests that were confirmed, 0 if they made none.',
    ["AVG(action = 'confirmed') gives the rate, since a true comparison is 1", 'LEFT JOIN from Signups so users without requests appear', 'IFNULL(…, 0) and ROUND to 2 places'],
    ['leftJoin', 'aggregates', 'caseWhen'],
  ),

  /* Aggregate functions */
  'not-boring-movies': q(
    'Movies with an odd id whose description is not “boring”, by rating.',
    ['id % 2 = 1', 'ORDER BY rating DESC'],
    ['where', 'orderBy'],
  ),
  'average-selling-price': q(
    'Average selling price per product, weighted by units sold in each price period.',
    ['LEFT JOIN UnitsSold to Prices where purchase_date is BETWEEN start and end', 'SUM(price × units) / SUM(units), rounded', 'IFNULL to 0 for products never sold'],
    ['leftJoin', 'between', 'aggregates'],
    'Why is a weighted average different from AVG(price)?',
  ),
  'project-employees-i': q(
    'Average experience of the employees on each project.',
    ['Join, GROUP BY project_id, ROUND(AVG(experience_years), 2)'],
    ['joins', 'groupBy', 'aggregates'],
  ),
  'percentage-of-users-attended-a-contest': q(
    'For each contest, the percentage of all users who registered.',
    ['COUNT per contest × 100 / (SELECT COUNT(*) FROM Users)', 'Order by percentage then contest id'],
    ['groupBy', 'subquery', 'orderBy'],
  ),
  'queries-quality-and-percentage': q(
    'Per query name: average of rating / position, and the percentage of poor ratings (below 3).',
    ['AVG(rating / position)', 'AVG(rating < 3) × 100 for the poor share', 'Round both to 2 places'],
    ['groupBy', 'aggregates'],
  ),
  'monthly-transactions-i': q(
    'Per month and country: transaction count, approved count, and both amounts.',
    ["DATE_FORMAT(trans_date, '%Y-%m') as the month", "SUM(state = 'approved') counts approved ones", "SUM(CASE WHEN state = 'approved' THEN amount ELSE 0 END)"],
    ['dates', 'groupBy', 'caseWhen'],
  ),
  'immediate-food-delivery-ii': q(
    'Share of customers whose first order was delivered on the preferred date.',
    ['Find each customer’s first order: (customer_id, MIN(order_date)) with a tuple IN', 'AVG(order_date = customer_pref_delivery_date) × 100'],
    ['subquery', 'inOp', 'aggregates'],
  ),
  'game-play-analysis-iv': q(
    'Fraction of players who logged in again the day after their first login.',
    ['First login per player with MIN(event_date)', 'Check for a row on first_login + 1 day', 'Divide by the number of distinct players, round to 2'],
    ['subquery', 'dates', 'aggregates'],
    'How would you find each user’s first event?',
  ),

  /* Sorting and grouping */
  'number-of-unique-subjects-taught-by-each-teacher': q(
    'How many different subjects each teacher teaches.',
    ['COUNT(DISTINCT subject_id) grouped by teacher'],
    ['count', 'distinct', 'groupBy'],
  ),
  'user-activity-for-the-past-30-days-i': q(
    'Daily active users for the 30 days ending 2019-07-27.',
    ['Date range with BETWEEN, careful to include exactly 30 days', 'COUNT(DISTINCT user_id) per day'],
    ['between', 'dates', 'count'],
  ),
  'product-sales-analysis-iii': q(
    'For each product, every sale from the first year it was sold.',
    ['(product_id, MIN(year)) per product in a subquery', 'Keep rows WHERE (product_id, year) IN that set, so ties in the first year all stay'],
    ['subquery', 'inOp'],
  ),
  'classes-with-at-least-5-students': q(
    'Classes that have at least five students.',
    ['GROUP BY class HAVING COUNT(student) >= 5'],
    ['groupBy', 'having'],
    'WHERE vs HAVING: which runs before grouping?',
  ),
  'find-followers-count': q(
    'Follower count for each user.',
    ['GROUP BY user_id, COUNT(follower_id), ORDER BY user_id'],
    ['groupBy', 'count'],
  ),
  'biggest-single-number': q(
    'The largest number that appears only once, or NULL if none.',
    ['Numbers with HAVING COUNT(*) = 1 in a subquery', 'MAX over that subquery returns NULL on an empty set, which the problem wants'],
    ['having', 'subquery', 'aggregates'],
  ),
  'customers-who-bought-all-products': q(
    'Customers who bought every product in the Product table.',
    ['GROUP BY customer HAVING COUNT(DISTINCT product_key) = (SELECT COUNT(*) FROM Product)', 'This is relational division'],
    ['having', 'count', 'subquery'],
  ),

  /* Advanced select and joins */
  'the-number-of-employees-which-report-to-each-employee': q(
    'For each manager: number of direct reports and their average age.',
    ['Self join employees to their manager', 'COUNT and ROUND(AVG(age))'],
    ['selfJoin', 'groupBy', 'aggregates'],
  ),
  'primary-department-for-each-employee': q(
    'Each employee’s primary department, or their only one.',
    ["Rows with primary_flag = 'Y', UNION rows of employees who have exactly one department"],
    ['union', 'having', 'subquery'],
  ),
  'triangle-judgement': q(
    'Say whether three lengths can form a triangle.',
    ['Triangle inequality: each pair sums to more than the third', "CASE WHEN … THEN 'Yes' ELSE 'No'"],
    ['caseWhen'],
  ),
  'consecutive-numbers': q(
    'Numbers that appear at least three times in a row.',
    ['Self join on id, id + 1, id + 2 with equal num', 'Or LAG(num, 1) and LAG(num, 2) in a window', 'DISTINCT in the output'],
    ['selfJoin', 'window', 'distinct'],
    'How would you find streaks with window functions?',
  ),
  'product-price-at-a-given-date': q(
    'Every product’s price on 2019-08-16. Default price is 10 before any change.',
    ['Latest change on or before the date per product', 'UNION products whose first change is after the date, at price 10'],
    ['subquery', 'union', 'dates'],
  ),
  'last-person-to-fit-in-the-bus': q(
    'The last person who can board before total weight passes 1000.',
    ['Running total: SUM(weight) OVER (ORDER BY turn)', 'Keep rows with running total ≤ 1000, take the last by turn'],
    ['window', 'orderBy', 'limit'],
    'How do you compute a running total in SQL?',
  ),
  'count-salary-categories': q(
    'Count accounts in low, average and high salary bands, showing all three even if zero.',
    ['Three SELECTs, one per band, glued with UNION ALL', 'A GROUP BY alone would drop empty bands'],
    ['unionAll', 'caseWhen', 'count'],
  ),

  /* Subqueries */
  'employees-whose-manager-left-the-company': q(
    'Employees earning under 30000 whose manager no longer exists in the table.',
    ['manager_id NOT IN (SELECT employee_id …)', 'Watch out: NOT IN with a NULL in the list returns nothing. NOT EXISTS is safer'],
    ['subquery', 'inOp', 'exists'],
    'NOT IN vs NOT EXISTS when NULLs are involved?',
  ),
  'exchange-seats': q(
    'Swap every two adjacent students’ seats. The last one stays if the count is odd.',
    ['CASE on id: odd ids take id + 1 unless last, even ids take id − 1', 'Or LEAD / LAG over ORDER BY id'],
    ['caseWhen', 'window'],
  ),
  'movie-rating': q(
    'The user who rated the most movies, and the movie with the best average in February 2020. Ties by name.',
    ['Two separate queries with ORDER BY … LIMIT 1, joined with UNION ALL', 'Wrap each in parentheses so ORDER BY and LIMIT apply to it'],
    ['unionAll', 'orderBy', 'limit'],
  ),
  'restaurant-growth': q(
    'Seven-day moving total and average of spending, for days that have six days before them.',
    ['First sum spending per day', 'SUM(…) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)', 'Skip the first six days'],
    ['window', 'groupBy', 'cte'],
    'How do you write a moving average?',
  ),
  'friend-requests-ii-who-has-the-most-friends': q(
    'The person with the most friends, counting both sides of each accepted request.',
    ['UNION ALL requester ids and accepter ids into one column', 'GROUP BY id, ORDER BY count DESC LIMIT 1'],
    ['unionAll', 'groupBy', 'limit'],
  ),
  'investments-in-2016': q(
    'Total 2016 value for policyholders who share their 2015 value with someone but share their location with nobody.',
    ['COUNT(*) OVER (PARTITION BY tiv_2015) > 1', 'COUNT(*) OVER (PARTITION BY lat, lon) = 1', 'Or two IN subqueries with GROUP BY and HAVING'],
    ['window', 'subquery', 'having'],
  ),
  'department-top-three-salaries': q(
    'Employees with one of the top three distinct salaries in their department.',
    ['DENSE_RANK() OVER (PARTITION BY department ORDER BY salary DESC) ≤ 3', 'DENSE_RANK, not RANK: tied salaries count as one place'],
    ['rank', 'window', 'cte'],
    'ROW_NUMBER vs RANK vs DENSE_RANK?',
  ),

  /* String functions, regex and clauses */
  'fix-names-in-a-table': q(
    'Capitalize the first letter of each name and lowercase the rest.',
    ['CONCAT(UPPER(LEFT(name, 1)), LOWER(SUBSTRING(name, 2)))'],
    ['strings'],
  ),
  'patients-with-a-condition': q(
    'Patients with a condition code starting with DIAB1.',
    ["The code can be first or after a space: `LIKE 'DIAB1%' OR LIKE '% DIAB1%'`", "Or a regex with a word boundary"],
    ['like', 'regex'],
  ),
  'delete-duplicate-emails': q(
    'Delete duplicate emails, keeping the row with the smallest id.',
    ['DELETE p1 FROM Person p1 JOIN Person p2 ON same email AND p1.id > p2.id', 'This is a DELETE, not a SELECT'],
    ['deleteJoin', 'deleteDup'],
    'How do you remove duplicate rows but keep one?',
  ),
  'second-highest-salary': q(
    'The second highest distinct salary, or NULL if there is none.',
    ['SELECT MAX(salary) WHERE salary < (SELECT MAX(salary))', 'Or DISTINCT … ORDER BY DESC LIMIT 1 OFFSET 1, wrapped so an empty result becomes NULL', 'A classic question in interviews, and the nth-highest version too'],
    ['subquery', 'limit', 'rank'],
    'Find the nth highest salary',
  ),
  'group-sold-products-by-the-date': q(
    'For each date: number of different products sold and their names in order.',
    ["COUNT(DISTINCT product) and GROUP_CONCAT(DISTINCT product ORDER BY product SEPARATOR ',')"],
    ['groupBy', 'strings', 'distinct'],
  ),
  'list-the-products-ordered-in-a-period': q(
    'Products with at least 100 units ordered in February 2020.',
    ['Filter dates to February 2020, GROUP BY product, HAVING SUM(unit) >= 100'],
    ['dates', 'having', 'joins'],
  ),
  'find-users-with-valid-e-mails': q(
    'Users whose email has a valid prefix and ends exactly in @leetcode.com.',
    ["REGEXP '^[A-Za-z][A-Za-z0-9_.-]*@leetcode[.]com$'", 'Anchor both ends and escape the dot'],
    ['regex'],
  ),
};
