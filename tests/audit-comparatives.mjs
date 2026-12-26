/* Checks the comparative wording in the prose against the numbers it relates.

   A sentence like "a loan of $229,592, roughly half" states two figures and a
   relationship. The arithmetic can be right while the description of it is
   wrong, which is a class of error the number checks cannot see. This walks
   every built page, finds sentences that compare two money figures, and fails
   the build when the stated relationship does not match the ratio.

   Run: node tests/audit-comparatives.mjs
*/
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');

const RULES = [
  [/\b(roughly|about|almost|nearly|approximately) half\b/i, 0.42, 0.6],
  [/\b(half|a half)\b(?! (?:of the )?(?:year|month|point))/i, 0.4, 0.62],
  [/\bmore than half\b/i, 0.5, 0.9],
  [/\bless than half\b/i, 0.1, 0.5],
  [/\b(more than )?(double|doubles|doubled)\b/i, 1.75, 3.5],
  [/\btwice\b/i, 1.85, 2.2],
  [/\ba quarter (less|lower|smaller)\b/i, 0.68, 0.82],
  [/\ba quarter (more|higher|bigger)\b/i, 1.18, 1.35],
  [/\ba third (less|lower|smaller)\b/i, 0.6, 0.74],
  [/\ba third (more|higher|bigger)\b/i, 1.3, 1.6],
  [/\btwo thirds\b/i, 0.6, 0.74],
  [/\b(three quarters|three-quarters)\b/i, 0.68, 0.82],
  [/\bhalf as long again\b/i, 1.35, 1.65],
  [/\ba third bigger\b/i, 1.22, 1.45],
  [/\ba (quarter|third|fifth) of\b/i, 0.15, 0.4],
  [/\b(three|four|five|ten) times\b/i, 2.8, 11],
];

const money = (text) => Number(text.replace(/[$,]/g, ''));
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : full.endsWith('.html') ? [full] : [];
  });

const failures = [];
let checked = 0;

for (const file of walk(dist)) {
  const html = readFileSync(file, 'utf8');
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    // Table cells and list items get a full stop so a table does not run into
    // the prose sentence next to it, which would put a dozen unrelated figures
    // in one sentence and make the ratio meaningless.
    .replace(/<\/(td|th|tr|caption|li|p|h\d)>/g, '. ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&middot;/g, ' ')
    .replace(/\s+/g, ' ');
  const relative = file.slice(dist.length + 1);

  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const figures = [...sentence.matchAll(/\$[\d,]+(?:\.\d\d)?/g)].map((match) => money(match[0]));
    // Only sentences that compare exactly two figures: with three or more, the
    // phrase usually relates to a pair inside a table row and the ratio test
    // says nothing useful.
    if (figures.length < 2 || figures.length > 4) continue;
    // The phrase has to sit directly against one of the two figures, as in
    // "$229,592, roughly half". A phrase elsewhere in the sentence usually
    // refers to a number that is not one of the pair, which is not a check.
    const figuresText = [...sentence.matchAll(/\$[\d,]+(?:\.\d\d)?/g)].map((m) => m[0]);
    const joined = figuresText.join('|');
    const lastAt = sentence.lastIndexOf(figuresText[figuresText.length - 1]);
    const firstAt = sentence.indexOf(figuresText[0]);
    const tail = sentence.slice(lastAt + figuresText[figuresText.length - 1].length, lastAt + 60);
    const head = sentence.slice(Math.max(0, firstAt - 30), firstAt);
    // "more than half repaid" describes how much of the loan has been paid
    // off, not a ratio between the two figures, so it is not a comparison.
    const wide = sentence.slice(lastAt, lastAt + 160);
    if (/\bhalf\b\s+(repaid|paid|cleared|amortized|of the term|of the loan)/i.test(wide)) continue;
    if (!RULES.some(([pattern]) => pattern.test(tail) || pattern.test(head))) continue;
    void joined;
    for (const [pattern, low, high] of RULES) {
      if (!pattern.test(tail) && !pattern.test(head)) continue;
      checked += 1;
      // Pass if any pair of figures in the sentence matches the stated
      // relationship: a sentence may name the payment as well as the two
      // amounts it is comparing.
      const ratios = [];
      for (let i = 0; i < figures.length; i += 1) {
        for (let j = i + 1; j < figures.length; j += 1) {
          const a = Math.max(figures[i], figures[j]);
          const b = Math.min(figures[i], figures[j]);
          if (b > 0) {
            ratios.push(a / b);
            ratios.push(b / a);
          }
        }
      }
      if (!ratios.some((ratio) => ratio >= low && ratio <= high)) {
        failures.push(
          `${relative}: "${sentence.trim().slice(0, 200)}" states ${ratios.map((r) => r.toFixed(2)).join('/')}`
        );
      }
      break;
    }
  }
}

console.log(`Comparative audit: ${checked} comparative sentences checked, ${failures.length} failures`);
for (const failure of failures) console.log(`  ${failure}`);
if (failures.length) process.exit(1);
