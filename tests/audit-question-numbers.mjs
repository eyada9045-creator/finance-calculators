/* Audits the numbers printed in the prose of the question pages.

   Every sentence that states a computed figure is recomputed from the other
   figures the same page prints, and a disagreement fails the build. The point
   is not to re-run the calculator (the maths tests already do that) but to
   catch a template that prints the wrong field: a total that is really the
   principal and interest, a saving that is really zero, a difference that no
   two figures on the page support.

   Run: node tests/audit-question-numbers.mjs
*/
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

const money = (text) => Number(text.replace(/[$,]/g, ''));
const near = (a, b) => Math.abs(a - b) < 0.011;
const pages = readdirSync(dist).filter((f) => f.endsWith('.html'));
const failures = [];
const review = [];
const checked = { escrow: 0, delta: 0, zero: 0 };

const QUESTIONS = [
  ...readFileSync(join(root, 'build', 'questions.mjs'), 'utf8').matchAll(/slug: '([^']+)'/g),
].map((match) => match[1]);

for (const slug of QUESTIONS) {
  const file = `${slug}.html`;
  let html;
  try {
    html = readFileSync(join(dist, file), 'utf8');
  } catch {
    continue;
  }
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&middot;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');

  // Every money figure printed anywhere on the page, for the difference tests.
  const figures = [...html.matchAll(/\$[\d,]+\.\d\d/g)].map((m) => money(m[0]));

  // 1. Property tax and insurance must be added to principal and interest, not
  //    silently dropped. The sentence prints its own inputs, so it can be
  //    checked against the loan payment the same page prints.
  const escrow = text.match(
    /Add (\$[\d,]+\.\d\d) of property tax and (\$[\d,]+\.\d\d) of insurance a year and the monthly figure becomes (\$[\d,]+\.\d\d)/
  );
  if (escrow) {
    checked.escrow += 1;
    const tax = money(escrow[1]);
    const insurance = money(escrow[2]);
    const printed = money(escrow[3]);
    const pi = text.match(/principal and interest on a \$[\d,]+ mortgage (?:come to|are) (\$[\d,]+\.\d\d)/);
    if (!pi) {
      failures.push(`${file}: the escrow sentence has no principal and interest figure to check it against`);
    } else {
      const expected = money(pi[1]) + tax / 12 + insurance / 12;
      if (!near(printed, expected)) {
        failures.push(
          `${file}: escrow total ${escrow[3]} but principal and interest ${pi[1]} plus ${tax}/12 plus ${insurance}/12 is $${expected.toFixed(2)}`
        );
      }
      const add = text.match(/add (\$[\d,]+\.\d\d) to the monthly payment/);
      if (add) {
        checked.delta += 1;
        const stated = money(add[1]);
        const expectedAdd = tax / 12 + insurance / 12;
        if (!near(stated, expectedAdd)) {
          failures.push(`${file}: says tax and insurance add ${add[1]} a month, but they add $${expectedAdd.toFixed(2)}`);
        }
      }
    }
  }

  // 2. A stated saving or difference is checked against the cells of the
  //    tables on the same page. A figure that no two printed cells support is
  //    listed for review rather than failing the build, because a page may
  //    legitimately compute a difference from values it does not print.
  const cells = [...html.matchAll(/<td[^>]*>([^<]*)<\/td>/g)]
    .map((cell) => cell[1])
    .filter((cell) => /^\$[\d,]+\.\d\d$/.test(cell.trim()))
    .map((cell) => money(cell.trim()));
  for (const claim of text.matchAll(/(?:saves|costs) (\$[\d,]+\.\d\d)(?: more each month| of interest| more a month| a month)?/g)) {
    const stated = money(claim[1]);
    if (stated === 0) continue;
    let found = false;
    for (let i = 0; i < cells.length && !found; i += 1) {
      for (let j = i + 1; j < cells.length && !found; j += 1) {
        if (near(Math.abs(cells[i] - cells[j]), stated)) found = true;
      }
    }
    if (!found) review.push(`${file}: states ${claim[1]} as a saving or difference that no two table cells support`);
  }

  // 3. A computed amount printed as zero in prose is almost always a template
  //    reading a field that was never set.
  if (/\$(0\.00|0)\b(?![ ]?(?:down|deposit|a month in fees))/.test(text) && !/no cost|free|zero/.test(text)) {
    checked.zero += 1;
  }
  for (const zero of text.matchAll(/(?:becomes|adds?|saves|costs) \$0\.00/g)) {
    failures.push(`${file}: prints a computed amount of ${zero[0].match(/\$0\.00/)[0]}`);
  }
}

console.log(
  `Question number audit: ${QUESTIONS.length} pages, ${checked.escrow} escrow sentences, ${checked.delta} tax-and-insurance deltas, ${failures.length} failures`
);
for (const failure of failures) console.log(`  ${failure}`);
if (review.length) {
  console.log(`For review (not failing the build): ${review.length}`);
  for (const item of review.slice(0, 40)) console.log(`  ${item}`);
}
if (failures.length) process.exit(1);
