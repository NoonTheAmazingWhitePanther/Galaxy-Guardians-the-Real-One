// check-css-parse.mjs — a sheet that joins is not a sheet that parses.
//
// WHY THIS EXISTS. check-css-identity proves the parts joined equal
// styles.css, byte for byte. That is a true statement about bytes and says
// nothing about CSS. In 1.017 the join was byte-perfect and the sheet was
// broken: a part had been authored with its own balanced comment instead of
// the split convention — opener at the PREVIOUS part's tail, closer at this
// part's head — which closed section 1's comment early and left the next part
// opening on an orphan `*/`. CSS error recovery does not stop at an invalid
// selector; it swallows the block that follows. The block that followed was
// `* { box-sizing: border-box; margin: 0; padding: 0 }`. The global reset was
// dropped from the page for a whole version and every gate stayed green.
//
// THE FAULT IS STRUCTURAL, NOT CLUMSY. The convention that splits a section
// header across two files makes APPENDING to a part a footgun: text added at
// the end of a part lands after the opener the next part is going to close.
// That will happen again. So it is checked rather than remembered.
//
// WHAT THIS DOES NOT CLAIM. It does not prove a rule is right, that a colour
// is good, or that anything renders. It proves the browser will not silently
// throw a rule away. Only the POCO votes on a screen.

import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, walk, generate } from 'css-tree';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = 'styles.css';
const WIDGETS = ['css/widgets/console-view.css', 'css/widgets/menubar.css'];

// RULES THAT MUST SURVIVE THE JOIN. Each is a rule whose loss is silent: the
// page still renders, it just renders wrong, and no console says anything.
// The reset is here because it is the one that was actually lost.
const MUST_SURVIVE = [
  { prelude: '*', contains: 'box-sizing:border-box', what: 'the global box-sizing reset' },
  { prelude: '.gg-win', contains: 'flex-direction:column', what: 'the base window' },
];

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}`); }
  return cond;
};

const read = (rel) => {
  const p = join(ROOT, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
};

console.log('\ncheck-css-parse — the joined sheet, read the way a browser reads it\n');

const css = read(SHEET);
if (!ok(css !== null, `${SHEET} exists`)) {
  console.log('\n  no sheet — nothing to parse.\n');
  process.exit(1);
}

// ── 1 · the join parses clean ──────────────────────────────────────────────
const errs = [];
const ast = parse(css, { positions: true, onParseError: (e) => errs.push(e) });
ok(errs.length === 0, `${SHEET} parses with no errors (found ${errs.length})`);
for (const e of errs) console.log(`        line ${e.line}: ${e.rawMessage || e.message}`);

// ── 2 · no orphan comment closer ───────────────────────────────────────────
// The specific shape of the 1.017 fault, named directly. css-tree reports it
// as one generic error; this says WHICH mistake it was, because the fix
// differs entirely from a missing brace.
let depth = 0, i = 0, line = 1, orphans = [];
while (i < css.length) {
  if (css.startsWith('/*', i)) {
    const j = css.indexOf('*/', i + 2);
    if (j < 0) { orphans.push(`unclosed comment opened at line ${line}`); break; }
    line += css.slice(i, j).split('\n').length - 1;
    i = j + 2;
    continue;
  }
  if (css.startsWith('*/', i)) { orphans.push(`orphan closer at line ${line}`); i += 2; continue; }
  if (css[i] === '\n') line++;
  i++;
}
ok(orphans.length === 0, `${SHEET} has no orphan comment markers`);
for (const o of orphans) console.log(`        ${o}`);

// ── 3 · the rules that must survive ────────────────────────────────────────
const found = new Set();
walk(ast, {
  visit: 'Rule',
  enter(node) {
    const p = generate(node.prelude);
    const b = generate(node.block);
    for (const m of MUST_SURVIVE) {
      if (p === m.prelude && b.includes(m.contains)) found.add(m.what);
    }
  },
});
for (const m of MUST_SURVIVE) {
  ok(found.has(m.what), `${m.what} survived the join`);
}

// ── 5 · no part carries content after its trailing section opener ─────────
// THE SILENT VARIANT, AND THE WORSE ONE. Section 2 catches a part that opens
// on an orphan closer — that at least produces a parse error. This catches the
// other half of the same footgun, which produces NONE: text appended to the
// end of a part lands AFTER the `/* ====` opener that belongs to the next
// part's header, so the next part's `==== */` closes a comment that has
// swallowed it. The rules vanish, the sheet parses clean, and nothing says a
// word. That is how a whole appended block can disappear.
//
// THE LAW IS ONE LINE: a section opener is the LAST thing in a part.
const order = (read('css/_order.txt') || '')
  .split('\n').map(s => s.trim()).filter(s => s && !s.startsWith('#'));
ok(order.length > 0, '_order.txt lists the parts');

for (const rel of order) {
  const raw = read(`css/${rel}`);
  if (!ok(raw !== null, `css/${rel} exists`)) continue;
  const CLOSE = '@gg-stamp */';
  const body = raw.slice(raw.indexOf(CLOSE) + CLOSE.length);
  const stripped = body.replace(/\/\*[\s\S]*?\*\//g, '');
  const openAt = stripped.indexOf('/*');
  const trailing = openAt < 0 ? '' : stripped.slice(openAt + 2);
  ok(openAt < 0 || /^[=\s]*$/.test(trailing),
    `css/${rel}: nothing follows its trailing section opener`);
}

// ── 4 · the widget sheets parse on their own ───────────────────────────────
// These are injected whole into a <style> at runtime, so unlike a part they
// ARE a complete sheet and must stand alone.
for (const rel of WIDGETS) {
  const src = read(rel);
  if (!ok(src !== null, `${rel} exists`)) continue;
  const we = [];
  parse(src, { onParseError: (e) => we.push(e) });
  ok(we.length === 0, `${rel} parses standalone (found ${we.length})`);
}

console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('\n  WHAT THIS DOES NOT PROVE: that any rule is correct, or that the');
console.log('  page looks right. It proves nothing was silently discarded.\n');

process.exit(fail ? 1 : 0);
