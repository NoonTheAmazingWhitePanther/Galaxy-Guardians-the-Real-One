#!/usr/bin/env node
/**
 * scripts/split-ledger.mjs
 *
 * THE PRIME LEDGER. Where THE REFACTOR stands, derived from the tree.
 *
 *   node scripts/split-ledger.mjs          # the default gate, 400 lines
 *   node scripts/split-ledger.mjs 300      # a tighter gate
 *
 * It is a SCRIPT, not a document, because a hand-kept progress table is the
 * second copy of a fact the tree already holds (S.61) and it would be wrong
 * within a week. Nothing here is typed; everything is counted.
 *
 * A file is SPLIT when a folder sits beside it named after it, minus the
 * two-letter prefix — the barrel convention of S.64. That is the same test a
 * human applies by looking, so the ledger and the eye cannot disagree.
 *
 * FENCED files are listed and excluded from the count, with the reason. A
 * fence is a decision, not an omission, so it is printed rather than filtered
 * out silently.
 */

import fs from 'node:fs';
import path from 'node:path';

const GATE = Number(process.argv[2]) || 400;

// Fenced by decision, not by oversight. Each needs a reason that survives.
const FENCED = {
  'js/debug/de_benchmark.js':
    'slated for RECREATION, not refactor (Noon, 2026-08-02). Splitting a file that is about to be rewritten spends the work twice and freezes a shape nobody wants. Unfence if the rewrite is dropped.',
  'js/debug/panel/pn_build.js':
    'the file IS one method: buildLines, 407 lines, of which 389 are a SINGLE loop — `for (const line of this.config.lines)`. Phase extraction (S.66) needs depth-zero blank lines and there are three; s, lines and _cfgIdx span the whole body; and four `continue` statements inside the loop cannot survive being moved into a function, where they would have to become `return` plus caller handling. That is a rewrite. The honest end state is one small builder per control kind, dispatched by the loop. See docs/todo/js/to_pn-build-is-407-lines-of-one-method-and-that-is-the_2026-08-02.md.',
  'js/main/mn_loop.js':
    'the file IS one function: mainLoop, 417 of its 452 lines (Noon, 2026-08-02). No barrel reaches a function. Phase extraction (S.66) is not attempted here because mainLoop is the frame budget itself — the before/after that every performance reading is measured against — and cutting it into called phases adds call frames to the one place where that is the measurement. Decompose on purpose, with a frame reading either side. See docs/todo/js/to_mn-loop-is-417-lines-of-one-function-and-that-is_2026-08-02.md.',
  'js/input/debug/id_down.js':
    'the file IS one method: handleDown, 479 of its 560 lines. A barrel does not reach a method, and phase extraction (S.66) does not either — 32 returns exit handleDown from inside nested blocks, so each phase would need a propagation wrapper, and pt/x/y span lines 71-486 so they would all become parameters. That is a rewrite whose only proof is a device test. Unfence when handleDown is decomposed on purpose.',
  'js/physics/ph_tick.js':
    'holds physics.tick.gravity, measured GG439 at 3.06us x particles, LINEAR. Splitting it destroys the before/after the optimisation needs. GG439 grew it 885 -> 995 by adding the four sampled brackets: instrumentation, not restructuring, and the fence forbids the MOVE. Unfence when the gravity number moves.',
};

/**
 * A barrel is a file that imports from a SIBLING FOLDER. Not a file whose name
 * matches a folder — GG437 named two folders differently from their barrel
 * (de_ai-console.js -> ai/, ma_html-gui-editor.js -> gui-editor/), and a
 * name-matching test reported 10 barrels where there are 12. Ask the question
 * that is actually true of a barrel, not the one that is easy to spell.
 */
function barrelOf(f) {
  const dir = path.dirname(f);
  const src = fs.readFileSync(f, 'utf8');
  const hits = new Set();
  for (const m of src.matchAll(/from\s+'\.\/([A-Za-z0-9-]+)\//g)) {
    const folder = path.join(dir, m[1]);
    if (fs.existsSync(folder) && fs.statSync(folder).isDirectory()) hits.add(folder);
  }
  if (hits.size !== 1) return null;          // 0 = not a barrel, 2+ = a consumer
  const folder = [...hits][0];
  // and it must import MOST of what it exports from there, or it is just a
  // module that happens to use one neighbouring folder.
  const n = [...src.matchAll(new RegExp(`from '\\./${path.basename(folder)}/`, 'g'))].length;
  return n >= 3 ? folder : null;
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.js')) out.push(p);
  }
  return out;
}

const files = walk('js');
const rows = [];
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split('\n').length;
  if (lines <= GATE) continue;
  const b = barrelOf(f);
  const isBarrel = Boolean(b);
  const parts = b ? fs.readdirSync(b).filter((x) => x.endsWith('.js')).length : 0;
  // A file inside a folder that is itself a barrel's folder is a PART.
  const parentBarrel = files.find((x) => barrelOf(x) === path.dirname(f));
  rows.push({ f, lines, isBarrel, parts, isPart: Boolean(parentBarrel), fenced: FENCED[f] });
}
rows.sort((a, b) => b.lines - a.lines);

const waiting = rows.filter((r) => !r.isBarrel && !r.fenced);
const done = rows.filter((r) => r.isBarrel);
const fenced = rows.filter((r) => r.fenced);

console.log(`\nTHE PRIME · split ledger · gate ${GATE} lines · ${files.length} modules in js/\n`);
console.log(`  ${waiting.length} waiting · ${done.length} split · ${fenced.length} fenced\n`);

console.log('  WAITING');
console.log('  ' + '-'.repeat(72));
for (const r of waiting) {
  console.log(`  ${String(r.lines).padStart(5)}  ${r.f}${r.isPart ? '   (already a part of an earlier split)' : ''}`);
}

if (fenced.length) {
  console.log('\n  FENCED — a decision, not an omission');
  console.log('  ' + '-'.repeat(72));
  for (const r of fenced) {
    console.log(`  ${String(r.lines).padStart(5)}  ${r.f}`);
    console.log(`         ${r.fenced}`);
  }
}

if (done.length) {
  console.log('\n  SPLIT — barrel kept the path, parts in the folder');
  console.log('  ' + '-'.repeat(72));
  for (const r of done) console.log(`  ${String(r.lines).padStart(5)}  ${r.f}  → ${r.parts} parts`);
}

// There was a "N barrels exist in total" line here. It was wrong twice — it
// counted js/rendering/re_bodies.js, a CONSUMER of three effect modules, and
// missed main.js. A metric that keeps needing a patch to stay true is not
// measuring the thing you care about. WAITING is, and WAITING is exact:
// a line count and a folder test, both checkable by eye.

process.exitCode = waiting.length === 0 ? 0 : 1;
