// check-boot-tokens.mjs — the boot contract has a ceiling, and it is measured.
//
// "Keep the token count low" is a wish until something can fail. This counts
// real tokens in the files read on every single session and refuses above a
// declared ceiling.
//
// THE HISTORY THIS EXISTS TO PREVENT: the rule surface reached 111,221 bytes
// across eight files — one of them 36 kB — and roughly 4,400 tokens were spent
// on rules before a line of code was looked at. Nobody noticed, because a
// document growing by 3 kB a session never looks like the problem.
//
//   node scripts/check-boot-tokens.mjs
import { readFileSync, existsSync } from 'node:fs';
import { encode } from 'gpt-tokenizer';
import { BUDGET } from './lib/budgets.mjs';

// EVERY FILE READ ON EVERY SESSION, and nothing else. A file that is read on
// demand does not belong here, however large it is — that is the whole reason
// docs/rules/ was split out.
const BOOT = ['CLAUDE.md'];

/* → budgets.mjs — THE CEILING IS NOT DECLARED HERE ANY MORE.
 *
 * It used to be `const CEILING = 1200`, while check-budget.mjs declared 1800 for
 * the same file. Neither knew about the other, so CLAUDE.md at 1,415 tokens was
 * legal and illegal at once — one gate green, one gate red, same file, same
 * reason, and nothing to tell a reader which number was the rule.
 *
 * That is ru_08. A budget is a value and it had two producers, which never even
 * agreed on the day they were written.
 *
 * NOTHING WAS RENUMBERED TO CLOSE THIS. The ceiling below is whatever the budget
 * table says, unchanged. What changed is that there is now one place to change
 * it — and the number itself is a ruling, not a gate's business to hold. */
const CEILING = BOOT.reduce((n, f) => n + (BUDGET[f]?.[0] ?? 0), 0);

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

let total = 0;
for (const f of BOOT) {
  if (!existsSync(f)) { bad.push(`${f} is missing — the boot contract has a hole`); continue; }
  const n = encode(readFileSync(f, 'utf8')).length;
  total += n;
  console.log(`  ${String(n).padStart(5)} tok  ${f}`);
}

claim(total <= CEILING, `boot reads ${total} tokens, ceiling ${CEILING}`);

// A boot file that has lost its delivery law or its load ritual is a boot file
// that will be silently ignored on the things that matter most.
if (existsSync('CLAUDE.md')) {
  const c = readFileSync('CLAUDE.md', 'utf8');
  for (const [needle, why] of [
    ['docs/rules/', 'points at the on-demand rules'],
    ['the whole platform', 'states what "the zip" means'],
    ['UNKNOWN', 'permits UNKNOWN as an answer'],
    ['archive', 'says nothing is deleted'],
    ['MAN', 'names the automation lock'],
  ]) claim(c.includes(needle), `CLAUDE.md ${why}`);
}

// The rules folder must stay OFF the boot path. If it ever gets cited as
// required reading, this ceiling becomes decorative.
claim(!readFileSync('CLAUDE.md', 'utf8').match(/read .*docs\/rules.* (first|always|at boot)/i),
  'docs/rules/ is on-demand, not required reading');

for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n  ${total} boot tokens / ${CEILING} ceiling \u00b7 ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log(`  ceiling is the sum of scripts/lib/budgets.mjs for: ${BOOT.join(', ')}\n`);
process.exit(bad.length ? 1 : 0);
