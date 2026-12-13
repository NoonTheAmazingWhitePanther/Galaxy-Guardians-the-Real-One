#!/usr/bin/env node
/**
 * scripts/check-dropped-imports.mjs
 *
 * THE CHECK THAT WAS MISSING, written the day it cost a boot.
 *
 * GG438 split main.js by dropping every `^import` line and moving the rest.
 * Lines 24-25 of the original were:
 *
 *     import { TetrisFan } from './debug/de_tetris-fan.js';
 *     window._TetrisFan = TetrisFan;
 *
 * The first is an import and was dropped. The second is a STATEMENT and
 * travelled into the barrel. So the USE survived and the DECLARATION did not,
 * and the app threw `ReferenceError: TetrisFan is not defined` at boot — on the
 * device, after seven mechanical gates had passed it.
 *
 * Why nothing caught it: split-file.mjs check 5 only scans names the PLAN
 * moves. An imported name is not a moved name, so it was invisible. That gap
 * was written down as a todo and left open, and this is what leaving it open
 * cost.
 *
 * THE QUESTION THIS ASKS, for every split file against its pre-split original:
 *   every name the ORIGINAL imported, that any OUTPUT still uses,
 *   must be imported by that output.
 *
 *   node scripts/check-dropped-imports.mjs
 *
 * Exits non-zero on any finding.
 */

import fs from 'node:fs';
import path from 'node:path';

const PLANS = 'scripts/plans';

/** Comments removed, strings KEPT — an import path is a string literal. */
const commentsOnly = (t) => t
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');

/** name -> source path, for every named/default/namespace import. */
function importsOf(text) {
  const out = new Map();
  const src = commentsOnly(text);   // else `import` in prose starts a match
  for (const m of src.matchAll(/import\s+([^;]*?)\s+from\s+'([^']*)'/gs)) {
    for (const part of m[1].replace(/[{}]/g, ' ').split(',')) {
      const as = part.split(/\s+as\s+/);
      const name = (as[1] || as[0] || '').trim();
      if (/^[A-Za-z_$][\w$]*$/.test(name)) out.set(name, m[2]);
    }
  }
  return out;
}

// W.12, FOUND CRASHING FOR FOUR ARTIFACTS. This read a hardcoded
// `archive/2026/2026-08-02_presplit`, which is not a directory that exists —
// the pre-split trees are named `2026-08-09_comments-preSplit` and
// `2026-08-10_tick-and-input-preSplit`. readdirSync threw ENOENT before the
// first plan was opened.
//
// THE FAULT WAS NOT THE WRONG PATH. It was that a wrong path produced a STACK
// TRACE. ru_05 names this class: a crash reads as a broken environment, so any
// real finding inside the gate is invisible, and the gate looks like someone
// else's problem. It ran green-by-crashing while holding whatever it holds.
//
// Two changes. The pre-split trees are DISCOVERED rather than spelled, so a
// rename cannot silence this again. And a missing tree is a stated SKIP with
// the paths that were searched — never an exception.
const PRESPLIT_ROOT = 'archive/2026';
const presplitDirs = (() => {
  try {
    return fs.readdirSync(PRESPLIT_ROOT, { withFileTypes: true })
      .filter((e) => e.isDirectory() && /presplit/i.test(e.name))
      .map((e) => path.join(PRESPLIT_ROOT, e.name));
  } catch (_) { return []; }
})();

if (!presplitDirs.length) {
  console.log(`  SKIPPED — no pre-split tree under ${PRESPLIT_ROOT}/.`);
  console.log('  This gate compares each split output against its pre-split original.');
  console.log('  With no original it has nothing to compare and says so, rather than');
  console.log('  throwing ENOENT and reading as a broken machine (ru_05, W.12).');
  process.exit(0);
}
console.log(`  pre-split trees: ${presplitDirs.map((d) => path.basename(d)).join(', ')}\n`);

// AND THE SECOND FAULT, WHICH WAS WORSE THAN THE CRASH. This looked for a FLAT
// name — `ai_curve_*.js` sitting directly in the archive folder. The pre-split
// trees have never been flat: they are whole `js/` trees, so the original of
// `js/debug/ai/ai_curve.js` is at `<tree>/js/debug/ai/ai_curve.js`.
//
// So even with the directory found, every plan would have reported "no archived
// original — skipped" and the gate would have printed `0 output files checked ·
// 0 finding(s)` AND EXITED ZERO. A gate that checks nothing and passes is worse
// than a gate that crashes: the crash at least looks wrong.
//
// This gate was written the day a dropped import cost a boot on the device,
// after seven mechanical gates had passed it. It has been unable to catch that
// class again ever since.
const findOriginal = (sourceRel) => {
  const base = path.basename(sourceRel, '.js');
  for (const dir of presplitDirs) {
    // The tree keeps the repo's own layout — ask for the same path.
    const direct = path.join(dir, sourceRel);
    if (fs.existsSync(direct)) return direct;
  }
  // Fallback: the file moved between the split and now, so look it up by name.
  const byName = (root, rel = '') => {
    let entries;
    try { entries = fs.readdirSync(path.join(root, rel), { withFileTypes: true }); } catch (_) { return null; }
    for (const e of entries) {
      const r = rel ? path.join(rel, e.name) : e.name;
      if (e.isDirectory()) { const hit = byName(root, r); if (hit) return hit; }
      else if (e.name === base + '.js' || e.name.startsWith(base + '_')) return path.join(root, r);
    }
    return null;
  };
  for (const dir of presplitDirs) { const hit = byName(dir); if (hit) return hit; }
  return null;
};

let checked = 0, findings = 0, skipped = 0;

for (const f of fs.readdirSync(PLANS).filter((x) => x.endsWith('.plan.json'))) {
  const plan = JSON.parse(fs.readFileSync(path.join(PLANS, f), 'utf8'));
  const base = path.basename(plan.source, '.js');
  const original = findOriginal(plan.source);
  if (!original) { skipped++; console.log(`  no archived original for ${plan.source} — skipped`); continue; }

  const had = importsOf(fs.readFileSync(original, 'utf8'));
  const outputs = [plan.source, ...plan.parts.map((p) => `${plan.outDir}/${p.file}`)];

  for (const out of outputs) {
    if (!fs.existsSync(out)) { console.log(`  MISSING FILE ${out}`); findings++; continue; }
    checked++;
    const text = fs.readFileSync(out, 'utf8');
    const have = new Set(importsOf(text).keys());
    // A FREE VARIABLE, not any occurrence of the word. Excluded:
    //   · comments and string bodies (but ${...} interpolations are code)
    //   · the import/export lines themselves
    //   · property access  x.config
    //   · object keys      { config: 1 }
    // Without these the check reports 9 findings of which 7 are `MODE:` keys
    // and `.config` reads — and a checker that cries wolf gets switched off.
    const code = commentsOnly(text)
      .replace(/`(?:\\[\s\S]|[^\\`])*`/g, (t) => ' ' + [...t.matchAll(/\$\{([^{}]*)\}/g)].map((m) => m[1]).join(' ; ') + ' ')
      .replace(/'(?:\\.|[^\\'])*'/g, "' '")
      .replace(/"(?:\\.|[^\\"])*"/g, '" "')
      .replace(/^\s*import\s[^;]*;?$/gm, ' ')
      .replace(/^\s*export\s*\{[^}]*\}\s*from[^;]*;?$/gm, ' ');
    const isFree = (name) => {
      const re = new RegExp(`(^|[^.\\w$])${name.replace(/\$/g, '\\$')}\\b(?!\\s*:)`, 'g');
      return re.test(code);
    };
    for (const [name, from] of had) {
      if (have.has(name)) continue;
      if (!isFree(name)) continue;
      console.log(`  DROPPED  ${out}`);
      console.log(`           uses "${name}" — the original imported it from ${from}`);
      findings++;
    }
  }
}

console.log(`\n  ${checked} output files checked against their pre-split originals · ${findings} finding(s)`);
if (skipped) console.log(`  ${skipped} plan(s) skipped — no pre-split original found`);

// A GATE THAT CHECKED NOTHING DOES NOT PASS. This printed `0 checked · 0
// findings` and exited zero for four artifacts, which is the quietest way a
// check can fail: it reports the shape of a result while holding none. Zero
// checked is now an explicit non-zero exit, so the next person to run it is
// told the gate is inert rather than told everything is fine.
if (checked === 0) {
  console.log('\n  NOTHING WAS CHECKED. This is not a pass. Every plan resolved to no');
  console.log('  pre-split original, so the question this gate asks was never asked.\n');
  process.exit(1);
}
console.log('');
process.exit(findings ? 1 : 0);
