#!/usr/bin/env node
// @role: THE EXTRACTION GATE — four stylesheets now exist twice, once in a JS literal and once in css/widgets/. Until the rewire flips authority this gate is the only thing stopping them from drifting apart, and drifting apart silently is exactly how a signature grows a second producer

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const OPEN = '/* @gg-stamp';
const CLOSE = '@gg-stamp */';

let pass = 0, fail = 0;
const claim = (ok, msg) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// TWO COPIES IS A TEMPORARY STATE AND IS DECLARED AS ONE. Each entry names the
// JS file that still OWNS the bytes at runtime, the pattern that lifts them,
// and the css/ part that mirrors them. When index.html loads css/widgets/, the
// owner column moves and this table becomes the rewire checklist.
const PAIRS = [
  { css: 'css/widgets/console-view.css',       js: 'js/debug/console-view/cv_util.js',
    head: 'export const CSS =',   id: 'gg-console-css' },
  { css: 'css/widgets/memos.css',              js: 'js/debug/de_memos.js',
    head: 's.textContent =',      id: '(no id — guarded by the _styled flag)' },
  { css: 'css/widgets/gui-mode-keyframes.css', js: 'js/ui/maps/gui-mode/gm_keyframes.js',
    head: 'const KEYFRAMES_CSS =', id: 'gg-gui-mode-css' },
  { css: 'css/widgets/menubar.css',            js: 'js/ui/maps/menubar/mb_mount.js',
    head: 's.textContent =',      id: 'gg-mb-css' },
];

// ONE LIFT PATTERN, because after the injection build all four assignments are
// template literals. mb_mount used to concatenate quoted fragments and was the
// only dialect; folding it in removed the second pattern rather than teaching
// this gate to read both forever.
const LIT = /^\s*`([\s\S]*?)`;/;

function fromJs(p) {
  const src = readFileSync(join(ROOT, p.js), 'utf8');
  const at = src.indexOf(p.head);
  if (at < 0) return null;
  const m = src.slice(at + p.head.length).match(LIT);
  return m ? m[1].replace(/^\n/, '') : null;
}

function fromCss(p) {
  const t = readFileSync(join(ROOT, p.css), 'utf8');
  if (!t.startsWith(OPEN)) { claim(false, `${p.css} does not open with a stamp block`); return t; }
  const e = t.indexOf(CLOSE);
  return e < 0 ? t : t.slice(e + CLOSE.length + 1);
}

for (const p of PAIRS) {
  if (!existsSync(join(ROOT, p.js)))  { claim(false, `${p.js} exists`); continue; }
  if (!existsSync(join(ROOT, p.css))) { claim(false, `${p.css} exists`); continue; }

  const a = fromJs(p);
  // A PATTERN THAT STOPS MATCHING IS A FAILURE, NOT A SKIP. If someone renames
  // the export or hand-edits the assignment into another shape, the honest
  // outcome is a red line naming the file — never a silently green run over a
  // pair this gate can no longer see.
  claim(a !== null, `${p.js} still yields its stylesheet to the lift pattern`);
  if (a === null) continue;

  const b = fromCss(p);
  const same = a === b;
  if (!same) {
    const x = a.split('\n'), y = b.split('\n');
    let i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i++;
    console.log(`      diverges at line ${i + 1}:`);
    console.log(`        js  : ${JSON.stringify((x[i] ?? '<eof>').slice(0, 88))}`);
    console.log(`        css : ${JSON.stringify((y[i] ?? '<eof>').slice(0, 88))}`);
    console.log(`      run: node scripts/gen-css-inject.mjs`);
  }
  claim(same, `${p.js} literal equals ${p.css} (${a.length} chars, <style id=${p.id}>)`);
}

// STATIC IS WHAT MAKES THE ARRANGEMENT POSSIBLE. A block that gains a ${...}
// cannot be a plain .css file, so the property is checked rather than
// remembered — the injection build refuses such a file and this says why.
for (const p of PAIRS) {
  const a = fromJs(p);
  if (a === null) continue;
  claim(!a.includes('${') && !a.includes('\\'),
        `${p.css} is static — nothing that would need escaping to cross into the literal`);
}

// WHAT THIS DOES NOT PROVE, every run. It proves the file and the literal agree
// and that the injection build is current. It does not prove either is correct,
// and no browser has rendered any of the four.
console.log('\n  proves: css/widgets/ and the shipped JS literals agree, and the build is current.');
console.log('  does NOT prove any of the four renders. The JS still ships the bytes at runtime.\n');

console.log(`${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
