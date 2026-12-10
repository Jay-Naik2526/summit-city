import { G, d, type Detail } from './types';

const A = `${G}aptitude/`;

/** Aptitude topics. Each item already links to its IndiaBix practice page; these add the formulas and a solved set */
export const APTITUDE_DETAILS: Record<string, Detail> = {
  /* -------------------------------------------------------------- quant */
  'quant:number-system': d(
    'Divisibility, remainders, unit digits and factors. These show up on their own and inside almost every other topic.',
    [
      'Divisible by 3 or 9: digit sum is. By 11: alternate digit sums differ by a multiple of 11',
      'Unit digit of aⁿ repeats in a cycle of at most 4',
      'Number of factors of p^a · q^b = (a+1)(b+1)',
      'Sum of first n naturals = n(n+1)/2. Squares = n(n+1)(2n+1)/6',
    ],
    ['What is the unit digit of 7^95?'],
    [
      ['Numbers: concepts', `${A}numbers-in-aptitude/`],
      ['Numbers: solved questions', `${A}numbers-solved-questions-and-answers/`],
    ],
  ),
  'quant:hcf-and-lcm': d(
    'HCF is the largest number dividing all of them. LCM is the smallest number all of them divide.',
    [
      'HCF × LCM = product of the two numbers (only for two numbers)',
      'HCF of fractions = HCF of numerators / LCM of denominators. LCM of fractions = LCM of numerators / HCF of denominators',
      '“Bells ring together again” means LCM. “Largest tile that fits” means HCF',
    ],
    undefined,
    [['HCF and LCM: solved questions', `${A}hcf-and-lcm-aptitude-questions/`]],
  ),
  'quant:percentages': d(
    'Percentages are fractions out of 100. Learning fraction equivalents makes them mental math.',
    [
      '1/8 = 12.5%, 1/6 = 16.67%, 1/7 ≈ 14.28%, 1/9 ≈ 11.11%',
      'Successive changes a% and b%: a + b + ab/100',
      'If price rises r%, cut use by r/(100+r) × 100% to keep spending the same',
    ],
    ['A price rises 20% then falls 20%. Net change?'],
    [['Percentage: solved questions', `${A}percentage-aptitude-questions/`]],
  ),
  'quant:profit-and-loss': d(
    'Profit or loss is always a percentage of cost price unless the question says otherwise.',
    [
      'Profit % = (SP − CP) / CP × 100',
      'Marked price → discount → selling price. Discount is on marked price',
      'Selling two items at the same price, one at x% profit and one at x% loss, always loses x²/100 %',
      'False weights: gain % = error / (true value − error) × 100',
    ],
    undefined,
    [
      ['Profit and loss: concepts', `${A}profit-loss/`],
      ['Profit and loss: solved questions', `${A}profit-and-loss-questions-aptitude/`],
    ],
  ),
  'quant:simple-interest': d(
    'Interest only on the original principal, the same every year.',
    ['SI = P × R × T / 100', 'Amount = P + SI', 'If a sum doubles in T years, R = 100 / T'],
    undefined,
    [['Simple interest: solved questions', `${A}simple-interest-questions-aptitude/`]],
  ),
  'quant:compound-interest': d(
    'Interest is added to the principal, so each period earns interest on earlier interest.',
    [
      'A = P(1 + R/100)ⁿ',
      'Half-yearly: rate R/2, periods 2n',
      'CI − SI for 2 years = P(R/100)²',
      'Rule of 72: money doubles in about 72 / R years',
    ],
    ['Difference between CI and SI on ₹10,000 at 10% for 2 years?'],
    [['Compound interest on IndiaBix', 'https://www.indiabix.com/aptitude/compound-interest/']],
  ),
  'quant:ratio-and-proportion': d(
    'A ratio compares quantities. Most questions turn into “split this total in a ratio”.',
    [
      'Split S in a : b → aS/(a+b) and bS/(a+b)',
      'a : b = c : d means ad = bc',
      'Combine a : b and b : c by making the b terms equal',
    ],
    undefined,
    [['Ratio and proportion: solved questions', `${A}ratio-and-proportion-aptitude-questions/`]],
  ),
  'quant:partnership': d(
    'Profit is shared in the ratio of capital × time each partner invested.',
    ['Share ∝ capital × months', 'A working partner’s salary comes out first, then the rest is split'],
    undefined,
    [['Partnership on IndiaBix', 'https://www.indiabix.com/aptitude/partnership/']],
  ),
  'quant:averages': d(
    'Average = sum / count. Most questions are about how one value changing moves the average.',
    [
      'A new item changes the average by (new − old average) / new count',
      'Average of consecutive numbers = (first + last) / 2',
      'Average speed for equal distances = 2xy / (x + y), not (x + y) / 2',
    ],
    undefined,
    [
      ['Average: concepts', `${A}average/`],
      ['Average: solved questions', `${A}average-aptitude-questions-answers/`],
    ],
  ),
  'quant:mixtures-and-alligation': d(
    'Alligation finds the ratio to mix two things at different prices or strengths to get a target mean.',
    [
      '(cheaper) : (dearer) = (dearer − mean) : (mean − cheaper)',
      'Replacing x of n litres k times leaves original × (1 − x/n)ᵏ',
    ],
    undefined,
    [
      ['Mixtures and alligation: concepts', `${A}mixtures-and-alligation/`],
      ['Alligation: solved questions', `${A}alligation-or-mixture-aptitude-questions/`],
    ],
  ),
  'quant:problems-on-ages': d(
    'Set one unknown for the present age, write each statement as an equation, solve.',
    ['The age difference between two people never changes', 'Use ratios directly: present ages 3x and 5x'],
    undefined,
    [
      ['Ages: concepts', `${A}ages/`],
      ['Ages: solved questions', `${A}problems-on-ages-aptitude/`],
    ],
  ),
  'quant:time-and-work': d(
    'Think in work per day. If A finishes in a days, A does 1/a of the work each day.',
    [
      'Together: 1/a + 1/b per day, so time = ab / (a + b)',
      'LCM trick: take total work = LCM of the days, then work in whole units',
      'Wages are split in the ratio of work done',
      'M₁D₁H₁ / W₁ = M₂D₂H₂ / W₂',
    ],
    ['A does a job in 10 days, B in 15. Together?'],
    [
      ['Time, work and wages: concepts', `${A}time-work-and-wages/`],
      ['Work and wages: solved questions', `${A}work-and-wages-aptitude-questions-and-answers/`],
    ],
  ),
  'quant:pipes-and-cisterns': d(
    'Time and work in disguise. A filling pipe is positive work, a leak is negative.',
    ['Net rate = sum of filling rates − sum of emptying rates', 'Use the LCM trick for the tank’s capacity'],
    undefined,
    [['Pipes and cisterns: solved questions', `${A}pipes-and-cisterns-aptitude-questions-and-answers/`]],
  ),
  'quant:time-speed-and-distance': d(
    'Distance = speed × time. Convert units first.',
    [
      'km/h to m/s: × 5/18. m/s to km/h: × 18/5',
      'Same direction relative speed = difference. Opposite = sum',
      'At a fixed distance, speed and time are inversely proportional',
    ],
    undefined,
    [
      ['Speed, time and distance: concepts', `${A}speed-time-distance/`],
      ['Solved questions', `${A}speed-time-distance-aptitude-questions-and-answers/`],
    ],
  ),
  'quant:problems-on-trains': d(
    'Speed questions where the train’s own length counts as distance.',
    [
      'Passing a pole or person: distance = train length',
      'Passing a platform or bridge: distance = train + platform',
      'Two trains crossing: distance = sum of lengths, at relative speed',
    ],
    undefined,
    [['Problems on trains on IndiaBix', 'https://www.indiabix.com/aptitude/problems-on-trains/']],
  ),
  'quant:boats-and-streams': d(
    'The stream adds to the boat’s speed going down and subtracts going up.',
    ['Downstream = b + s. Upstream = b − s', 'b = (down + up) / 2, s = (down − up) / 2'],
    undefined,
    [
      ['Trains, boats and streams: concepts', `${A}boats-and-streams/`],
      ['Boats and streams: solved questions', `${A}boats-and-streams-aptitude-questions/`],
    ],
  ),
  'quant:permutations-and-combinations': d(
    'Permutations count arrangements where order matters. Combinations count selections where it does not.',
    [
      'nPr = n! / (n − r)!. nCr = n! / (r!(n − r)!)',
      'Circular arrangements: (n − 1)!',
      'Repeated letters: n! / (p! q! …)',
      'Things always together: glue them into one unit',
    ],
    ['How many ways to arrange the letters of LEADER?'],
    [['Permutation and combination: solved questions', `${A}permutation-and-combination-questions/`]],
  ),
  'quant:probability': d(
    'Probability = favourable outcomes / total outcomes, for equally likely outcomes.',
    [
      'P(A or B) = P(A) + P(B) − P(A and B)',
      'Independent events: P(A and B) = P(A) · P(B)',
      'P(at least one) = 1 − P(none)',
      'Two dice: 36 outcomes. A deck: 52 cards, 4 suits, 12 face cards',
    ],
    undefined,
    [['Probability: solved questions', `${A}probability-questions/`]],
  ),
  'quant:clocks': d(
    'The minute hand moves 6° a minute and the hour hand 0.5°, so the gap changes by 5.5° a minute.',
    ['Angle = |30H − 5.5M|', 'The hands overlap 11 times in 12 hours, every 65 5/11 minutes'],
    ['Angle between the hands at 3:40?'],
    [
      ['Clocks: concepts', `${A}clocks-aptitude/`],
      ['Clocks: solved questions', `${A}clock-questions-aptitude/`],
    ],
  ),
  'quant:calendars': d(
    'Count odd days, the days left over after whole weeks, to find a weekday.',
    [
      'Normal year = 1 odd day, leap year = 2',
      '100 years = 5 odd days, 200 = 3, 300 = 1, 400 = 0',
      'Century years are leap only if divisible by 400',
    ],
    undefined,
    [
      ['Calendars: concepts', `${A}calendars/`],
      ['Calendars: solved questions', `${A}calendar-questions-aptitude-and-reasoning/`],
    ],
  ),

  /* ------------------------------------------------------------ logical */
  'logical:number-series': d(
    'Find the rule that makes each term from the one before.',
    [
      'Check differences first, then differences of differences',
      'Then ratios, squares and cubes (n² ± 1), primes, alternating series',
      'If nothing fits, try two series interleaved',
    ],
    undefined,
    [
      ['Number series: concepts', `${A}number-series-in-quantitative-aptitude/`],
      ['Number series: solved questions', `${A}number-series-solved-questions-and-answers/`],
    ],
  ),
  'logical:letter-and-symbol-series': d(
    'Turn letters into their positions (A=1 … Z=26) and it becomes a number series.',
    ['Remember EJOTY: E=5, J=10, O=15, T=20, Y=25', 'Opposite letter: position 27 − n'],
    undefined,
    [
      ['Letter series', `${A}letter-series-reasoning-questions/`],
      ['Alphanumeric series', `${A}alphanumeric-series/`],
    ],
  ),
  'logical:analogies': d(
    'A is to B as C is to ?. Name the relationship between the first pair in words, then apply it.',
    ['Common links: part to whole, tool to worker, cause to effect, synonym, opposite, degree'],
    undefined,
    [
      ['Verbal analogies', `${A}verbal-analogies-types-with-examples/`],
      ['Analogy: solved questions', `${A}analogy-solved-questions-and-answers/`],
    ],
  ),
  'logical:blood-relations': d(
    'Draw a family tree with symbols as you read: + male, − female, = couple, a vertical line for generations.',
    ['Read from the end of the sentence backwards', 'Do not assume gender from a name or relation unless stated'],
    undefined,
    [
      ['Blood relations', `${A}blood-relation-reasoning/`],
      ['Blood relations: solved questions', `${A}blood-relation-solved-questions-and-answers/`],
    ],
  ),
  'logical:direction-sense': d(
    'Draw every move on paper, north up. Final distance usually needs Pythagoras.',
    ['A right turn while facing north means east', 'Shadows: morning sun in the east, so shadows fall west'],
    undefined,
    [
      ['Direction sense', `${A}puzzles-direction/`],
      ['Direction sense: solved questions', `${A}direction-sense-solved-questions-and-answers/`],
    ],
  ),
  'logical:seating-arrangement': d(
    'Linear or circular seating from clues. Place the definite clues first, then try the cases.',
    [
      'Circular facing centre: their left is your right as you look at the drawing',
      'Start with the clue that fixes a person’s position',
      'Keep two or three possible diagrams side by side and cross them out',
    ],
    undefined,
    [['Seating arrangement on IndiaBix', 'https://www.indiabix.com/verbal-reasoning/seating-arrangement/']],
  ),
  'logical:puzzles': d(
    'Grid puzzles: several people, several attributes. Build a table and fill it from the clues.',
    ['Use a table with people as rows and attributes as columns', 'Negative clues (“A is not …”) eliminate cells'],
    undefined,
    [
      ['Logical puzzles', `${A}puzzles/`],
      ['Top 100 interview puzzles', `${A}top-100-puzzles-asked-in-interviews/`],
    ],
  ),
  'logical:syllogisms': d(
    'Given statements like “All A are B”, decide which conclusions must follow. Venn diagrams settle it.',
    [
      'Draw the least overlap the statements allow, then test each conclusion',
      '“Some A are B” does not mean “some A are not B”',
      'Either-or: when two conclusions are complementary and neither follows alone',
    ],
    undefined,
    [
      ['Venn diagrams', `${A}venn-diagrams-verbal-reasoning-questions-and-answers/`],
      ['Syllogism on IndiaBix', 'https://www.indiabix.com/verbal-reasoning/syllogism/'],
    ],
  ),
  'logical:logical-deduction': d(
    'Decide what follows strictly from the given premises, without outside knowledge.',
    ['Contrapositive: “if P then Q” equals “if not Q then not P”', 'The converse does not follow'],
    undefined,
    [
      ['Logical deduction', `${A}logical-deduction-questions-and-answers/`],
      ['Solved questions', `${A}logical-deduction-solved-questions-and-answers/`],
    ],
  ),
  'logical:statements-and-assumptions': d(
    'An assumption is something the speaker takes for granted. Ask: would the statement make sense without it?',
    ['Extreme words (“only”, “always”) are rarely implicit', 'An advertisement assumes people will respond to it'],
    undefined,
    [
      ['Statement and assumption', `${A}statement-and-assumption/`],
      ['Statement and conclusion', `${A}statement-and-conclusion-analytical-and-logical-reasoning/`],
    ],
  ),
  'logical:data-sufficiency': d(
    'Do not solve. Only decide whether each statement, alone or together, gives enough to answer.',
    ['Test I alone, II alone, then both', 'A yes/no question is sufficient if the answer is a definite no too'],
    undefined,
    [['Data sufficiency on IndiaBix', 'https://www.indiabix.com/data-sufficiency/questions-and-answers/']],
  ),
  'logical:data-interpretation': d(
    'Read a table or chart and calculate fast. Approximate, because options are usually far apart.',
    ['Read the units and the base year first', 'Percentage change = change / old × 100'],
    undefined,
    [
      ['Data interpretation: concepts', `${A}data-interpretation-1/`],
      ['Solved questions', `${A}data-interpretation-questions-aptitude/`],
    ],
  ),

  /* ------------------------------------------------------------- verbal */
  'verbal:synonyms': d(
    'Pick the word closest in meaning. Learn words in groups by root, not one by one.',
    ['Roots help: bene (good), mal (bad), chron (time)', 'Check the part of speech matches'],
    undefined,
    [
      ['Synonyms', `${A}synonyms/`],
      ['Synonyms: solved questions', `${A}synonyms-solved-questions-and-answers/`],
    ],
  ),
  'verbal:antonyms': d(
    'Pick the word most opposite in meaning. Watch for options that are synonyms placed as traps.',
    ['Prefixes flip meaning: un-, in-, dis-, mis-'],
    undefined,
    [
      ['Antonyms', `${A}antonyms/`],
      ['Antonyms: solved questions', `${A}antonyms-solved-questions-and-answers/`],
    ],
  ),
  'verbal:spotting-errors': d(
    'Find the part of the sentence with a grammar mistake.',
    [
      'Check subject–verb agreement first, then tense, then pronouns, then prepositions',
      '“Each”, “every”, “either” take a singular verb',
      '“One of the …” takes a plural noun and a singular verb',
    ],
    undefined,
    [['Spotting errors: solved questions', `${A}spotting-errors-solved-questions-and-answers/`]],
  ),
  'verbal:sentence-correction': d(
    'Choose the version of the sentence that is grammatical and clear.',
    ['Eliminate options with the same error first', 'Shorter and parallel is usually right'],
    undefined,
    [
      ['Sentence correction', `${A}sentence-correction-verbal-ability/`],
      ['Sentence improvement', `${A}sentence-improvement/`],
    ],
  ),
  'verbal:sentence-completion': d(
    'Fill the blank so the sentence makes sense. Signal words tell you the direction.',
    ['“Although”, “but” signal contrast. “Because”, “so” signal agreement'],
    undefined,
    [['Sentence completion: solved questions', `${A}sentence-completion-solved-questions-and-answers/`]],
  ),
  'verbal:fill-in-the-blanks-cloze-test': d(
    'A passage with several blanks. Read the whole paragraph first for tone and tense.',
    ['Each blank must fit grammar and the passage’s meaning', 'Collocations matter: “make a decision”, not “do a decision”'],
    undefined,
    [
      ['Cloze test', `${A}cloze-test-verbal-ability-questions-and-answers/`],
      ['Cloze test: solved questions', `${A}cloze-test-solved-questions-and-answers/`],
    ],
  ),
  'verbal:para-jumbles': d(
    'Put shuffled sentences in order. Find the opening sentence and the pairs that must go together.',
    [
      'The opener introduces the topic and has no pronoun pointing back',
      'Pronouns, “however”, “this” link to a sentence before them',
      'Use the options to eliminate quickly',
    ],
    undefined,
    [
      ['Para jumbles', `${A}para-jumbles-verbal-ability-questions-and-answers/`],
      ['Para jumbles: solved questions', `${A}para-jumbles-solved-questions-and-answers/`],
    ],
  ),
  'verbal:reading-comprehension': d(
    'Read a passage and answer questions about it. Speed and accuracy both come from daily reading.',
    ['Read the questions first to know what to look for', 'Answer from the passage, not from what you know', 'Main idea questions: the answer covers the whole passage'],
    undefined,
    [['Reading comprehension: solved questions', `${A}reading-comprehension-solved-questions-and-answers/`]],
  ),
  'verbal:idioms-and-phrases': d(
    'Phrases whose meaning is not the sum of their words. Learn the common ones.',
    ['Examples: “bite the bullet”, “a blessing in disguise”, “call it a day”'],
    undefined,
    [['Idioms and phrases: solved questions', `${A}idioms-and-phrases-solved-questions-and-answers/`]],
  ),
};
