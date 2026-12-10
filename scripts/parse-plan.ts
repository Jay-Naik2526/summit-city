import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { parsePlan } from '../src/lib/parsePlan';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const plan = parsePlan(readFileSync(resolve(root, 'DSA_Plan.md'), 'utf8'));

if (plan.problems.length !== 150) {
  throw new Error(`Expected 150 problems, found ${plan.problems.length}`);
}

writeFileSync(resolve(root, 'src/data/plan.json'), JSON.stringify(plan, null, 2) + '\n');
console.log(
  `DSA_Plan.md → src/data/plan.json: ${plan.problems.length} problems, ${plan.weeks.length} weeks, ${plan.topics.length} topics`,
);
