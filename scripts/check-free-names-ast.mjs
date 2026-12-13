/**
 * scripts/check-free-names-ast.mjs
 * THE FREE-NAME CHECKER, WITH A REAL PARSER.
 *
 * WHY THIS EXISTS, AND WHY IT DOES NOT REPLACE check-free-names.mjs
 * -----------------------------------------------------------------
 * `check-free-names.mjs` is a regex checker and answers a narrower question:
 * "does this file use a name that a SIBLING exports, without importing it?"
 * It has two blind spots, both deliberate, both stated in its own comments:
 *
 *   PASS 1 sees same-folder siblings only. `core/co_state.js` is not a sibling
 *          of `debug/ai/ai_say.js`, so a lost import across folders is invisible.
 *   PASS 2 sees only names exported by EXACTLY ONE file, and filters to
 *          DISTINCTIVE identifiers, because a bare `state` or `config` matching
 *          somewhere in the tree would be coincidence more often than not.
 *
 * On 2026-08-03 the ms-85 run died at its first instruction with
 * `ReferenceError: state is not defined` in `js/debug/ai/ai_say.js`. `state` is
 * exported by FOUR files, so pass 2 dropped it; `co_state.js` is in another
 * folder, so pass 1 never saw it. Both passes were working as designed and the
 * app was unbootable through the entire AI console.
 *
 * The regex checker cannot fix this by widening, because the thing it lacks is
 * SCOPE. `state` is a free variable in one file and a bound parameter in nine
 * others, and only a parser knows which is which.
 *
 * WHAT THIS DOES
 * --------------
 * Parses every file in `js/` with acorn as an ES module, walks the real scope
 * chain — module scope, function scope, block scope, catch bindings, for-loop
 * heads, destructuring patterns, parameters, closures — and reports every
 * identifier READ that resolves to no binding and is not a browser or Node
 * global.
 *
 * There is no baseline, no sibling heuristic and no name filter. A free
 * variable is a fact about the file, not a guess about the tree.
 *
 * PRECISION. The first draft reported 12 names, of which 5 were false: three
 * `const fn = () => {}` declared later in the same scope and only CALLED from a
 * deferred callback (settle / rebuild / paintLive), and `innerHeight`, a real
 * browser global. Both classes are fixed here — declarations are hoisted per
 * scope before the scope is walked, and the globals table carries the browser
 * surface this project actually uses. Second draft reported 43, of which 35
 * were `export { X } from '...'` re-export specifiers in barrels; those name a
 * binding in ANOTHER module and are excluded.
 *
 * The one remaining exclusion is by design and is named below.
 *
 * COST. acorn is a new dependency. `package.json` already carries
 * `gpt-tokenizer` and `jsdom`, so a parser in `scripts/` is not a new KIND of
 * cost — but it is a new one, and `js/` remains dependency-free. Nothing in the
 * engine imports this.
 *
 *   npm install acorn
 *   node scripts/check-free-names-ast.mjs
 *
 * Exits 1 on any finding.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { freeNames } from './lib/free-names.mjs';

// ── GLOBALS ───────────────────────────────────────────────────────────────
// Everything the engine legitimately reads without importing. A name missing
// here is reported as a false positive, so the list grows by measurement: add
// a name only when a real run proves it is a genuine global.

// ── DELIBERATE EXCLUSIONS ─────────────────────────────────────────────────
/* → free-names.mjs
 * THE SCOPE WALK MOVED TO scripts/lib/free-names.mjs so check-free-names.mjs
 * can share it. That gate was answering the same question with regexes and
 * getting it wrong four times; two gates disagreeing about whether the tree is
 * clean is worse than either answer, because the sweep prints both and neither
 * wins (ru_08). This file keeps the whole-tree report; that one keeps the
 * cross-reference to whichever module exports the name. */
const analyse = freeNames;

const walk = (d, o = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, o);
    else if (e.name.endsWith('.js')) o.push(p);
  }
  return o;
};

const files = walk('js');
const agg = new Map();
let parseFails = 0;

for (const f of files) {
  const r = analyse(f);
  if (r.err) { console.log(`  PARSE FAIL  ${f}\n              ${r.err}`); parseFails++; continue; }
  for (const x of r.out) {
    if (!agg.has(x.name)) agg.set(x.name, []);
    agg.get(x.name).push(`${f}:${x.line}`);
  }
}

const names = [...agg.keys()].sort((a, b) => agg.get(b).length - agg.get(a).length);
console.log('');
for (const n of names) {
  console.log(`  FREE  ${n}  \u00d7${agg.get(n).length}`);
  for (const w of agg.get(n)) console.log(`        ${w}`);
}
console.log(`\n  ${files.length} files scanned \u00b7 ${names.length} free name(s) \u00b7 ${parseFails} parse failure(s)\n`);
if (names.length || parseFails) {
  console.log('  A free variable is a ReferenceError with a delay on it. It is valid');
  console.log('  syntax, it survives a parse, it survives an import graph, and it');
  console.log('  throws the first time that line is reached.\n');
  process.exit(1);
}
