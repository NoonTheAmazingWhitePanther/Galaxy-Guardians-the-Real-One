#!/usr/bin/env node
/**
 * scripts/check-free-names.mjs
 *
 * THE TREE-WIDE VERSION, written after the second device failure.
 *
 * `check-dropped-imports.mjs` compares a split output against its pre-split
 * ORIGINAL. That only covers files with a plan — GG438's. GG437 split nine
 * files with no plans, and one of them shipped `ww_life.js` using `LS_PREFIX`
 * while `ww_util.js` exported it. `ReferenceError: LS_PREFIX is not defined`,
 * on the device, eleven days later.
 *
 * THE QUESTION HERE NEEDS NO BASELINE:
 *   if a file uses a name as a FREE VARIABLE, and a SIBLING FILE IN THE SAME
 *   FOLDER exports that exact name, and this file does not import or declare
 *   it — that is a split that lost an import.
 *
 * Restricting the search to same-folder siblings is what keeps it precise: a
 * bare `state` or `config` matching something across the tree would be noise,
 * but a name a neighbour exports is almost never a coincidence.
 *
 *   node scripts/check-free-names.mjs
 *
 * ═══ DETECTION MOVED OUT, DIAGNOSIS STAYED ═══════════════════════════════
 *
 * This file used to decide "is this name free" with regexes, and it got four
 * answers wrong at once: a local `const SETTLE = 6`, a local
 * `const SETTLE_MS = 2000`, the string literal 'todo', and the word "frame"
 * inside a COMMENT. Meanwhile check-free-names-ast.mjs asked the same question
 * with a real scope walk and answered zero.
 *
 * Two gates disagreeing about whether the tree is clean is worse than either
 * answer, because the sweep prints both and neither wins (ru_08). And judging
 * JavaScript by looking at characters is the same blind spot as the bug being
 * hunted (ru_06) — a scope walk cannot mistake a comment for a read.
 *
 * So detection comes from scripts/lib/free-names.mjs now. What stays here is
 * the part the AST gate never had: given a genuinely free name, WHICH MODULE
 * EXPORTS IT. That is the line that turns a device ReferenceError into a
 * one-line fix.
 */

import fs from 'node:fs';
import { freeNames } from './lib/free-names.mjs';
import path from 'node:path';

const walk = (d, o = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    e.isDirectory() ? walk(p, o) : e.name.endsWith('.js') && o.push(p);
  }
  return o;
};

const commentsOnly = (t) => t
  .replace(/\/\*[\s\S]*?\*\//g, ' ')
  .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');

/** comments gone, string BODIES gone, ${...} interpolations kept as code */
const codeOnly = (t) => commentsOnly(t)
  .replace(/`(?:\\[\s\S]|[^\\`])*`/g, (x) => ' ' + [...x.matchAll(/\$\{([^{}]*)\}/g)].map((m) => m[1]).join(' ; ') + ' ')
  .replace(/'(?:\\.|[^\\'])*'/g, "' '")
  .replace(/"(?:\\.|[^\\"])*"/g, '" "');

/**
 * Every declarator, not just the first. `export const VIEW_MS_MIN = 25,
 * VIEW_MS_MAX = 250;` declares TWO names, and a regex that stops at the first
 * one reported VIEW_MS_MAX as not-exported — so nothing noticed that
 * ge_shell.js used it without importing it, and the Materializer threw
 * `ReferenceError: VIEW_MS_MAX is not defined` on every widget tick
 * (2026-08-03). 24 declarations in the tree have this shape.
 */
function declaratorsIn(decl) {
  const out = [];
  let depth = 0, start = 0;
  const parts = [];
  for (let i = 0; i < decl.length; i++) {
    const c = decl[i];
    if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (c === ',' && depth === 0) { parts.push(decl.slice(start, i)); start = i + 1; }
  }
  parts.push(decl.slice(start));
  for (const p of parts) {
    const m = /^\s*([A-Za-z_$][\w$]*)\s*(=|$)/.exec(p);
    if (m) out.push(m[1]);
  }
  return out;
}

function exportsOf(t) {
  const o = new Set();
  for (const m of t.matchAll(/(?:^|[;}])\s*export\s+(?:async\s+)?(?:function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)) o.add(m[1]);
  for (const m of t.matchAll(/(?:^|[;}])\s*export\s+(?:const|let|var)\s+([^;]*)/gm)) for (const n of declaratorsIn(m[1])) o.add(n);
  for (const m of t.matchAll(/(?:^|[;}])\s*export\s*\{([^}]*)\}/gm)) {
    for (const p of m[1].split(',')) {
      const a = p.split(/\s+as\s+/);
      const n = (a[1] || a[0] || '').trim();
      if (/^[A-Za-z_$][\w$]*$/.test(n)) o.add(n);
    }
  }
  return o;
}

function boundIn(t) {
  const c = commentsOnly(t), o = new Set();
  for (const m of c.matchAll(/import\s+([^;]*?)\s+from\s+'[^']*'/gs)) {
    for (const p of m[1].replace(/[{}]/g, ' ').split(',')) {
      const a = p.split(/\s+as\s+/);
      const n = (a[1] || a[0] || '').trim();
      if (n) o.add(n);
    }
  }
  for (const m of c.matchAll(/(?:^|[\s;{(,])(?:export\s+)?(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/g)) o.add(m[1]);
  // PARAMETERS ARE BOUND TOO. Without this, `init(canvas, InputState, InUI)`
  // and `_drawAimCursor(ctx)` were reported as free uses of a sibling's export
  // — 2 of the first 9 findings were parameter names, and a checker at 78%
  // precision is one someone stops reading.
  for (const m of c.matchAll(/(?:function\s*\*?\s*[A-Za-z_$][\w$]*|\b[A-Za-z_$][\w$]*)\s*\(([^()]*)\)\s*(?:\{|=>)/g)) {
    for (const p of m[1].split(',')) {
      const n = p.trim().replace(/[=[{].*$/s, '').replace(/^\.\.\./, '').trim();
      if (/^[A-Za-z_$][\w$]*$/.test(n)) o.add(n);
    }
  }
  for (const m of c.matchAll(/(?:^|[\s(,=])([A-Za-z_$][\w$]*)\s*=>/g)) o.add(m[1]);
  for (const m of c.matchAll(/catch\s*\(\s*([A-Za-z_$][\w$]*)/g)) o.add(m[1]);
  // `static MODES = new Set(...)` DECLARES MODES. Without this, gv_class.js was
  // reported as freely using a name it defines.
  for (const m of c.matchAll(/\bstatic\s+([A-Za-z_$][\w$]*)\s*[=(]/g)) o.add(m[1]);
  // `typeof X !== 'undefined'` is a deliberate guard on a name that may not
  // exist. It cannot throw, so it is not a lost import — am_debug.js does this
  // on purpose with DEBUG_STATE.
  for (const m of c.matchAll(/typeof\s+([A-Za-z_$][\w$]*)\s*[!=]==?\s*["']undefined["']/g)) o.add(m[1]);
  return o;
}

const files = walk('js');
const exportsByFile = new Map(files.map((f) => [f, exportsOf(fs.readFileSync(f, 'utf8'))]));

let findings = 0;
// THE FREE SET, ONCE PER FILE, FROM THE SCOPE WALK. Every regex that used to
// stand in for this is gone: bound-name collection, the property/accessor
// lookarounds, the comment stripper. A name is free here only if acorn says
// nothing in its scope chain binds it.
const freeByFile = new Map();
let parseFails = 0;
for (const f of files) {
  const r = freeNames(f);
  if (r.err) { console.log(`  PARSE FAIL  ${f}\n              ${r.err}`); parseFails++; continue; }
  freeByFile.set(f, new Set(r.out.map((x) => x.name)));
}

for (const f of files) {
  const free = freeByFile.get(f);
  if (!free || !free.size) continue;

  const siblings = files.filter((x) => path.dirname(x) === path.dirname(f) && x !== f);
  const offered = new Map();
  for (const s of siblings) for (const n of exportsByFile.get(s)) if (!offered.has(n)) offered.set(n, s);

  for (const [name, from] of offered) {
    if (!free.has(name)) continue;
    console.log(`  FREE  ${f}`);
    console.log(`        uses "${name}" — exported by ${path.basename(from)}, not imported here`);
    findings++;
  }
}

// ── PASS 2 · THE WHOLE TREE ───────────────────────────────────────────────
// Pass 1 only sees a sibling in the same folder. VIEW_MS_MAX was a sibling and
// still slipped through for a different reason; LS_PREFIX was a sibling too.
// But a lost import can point anywhere, so pass 2 widens to any name exported
// by EXACTLY ONE file in the tree — unique enough that a match is unlikely to
// be a coincidence, which a name like `state` or `config` would be.
const uniq = new Map();
const seenTwice = new Set();
for (const [f, ex] of exportsByFile) for (const n of ex) {
  if (uniq.has(n)) seenTwice.add(n); else uniq.set(n, f);
}
for (const n of seenTwice) uniq.delete(n);

// DISTINCTIVE NAMES ONLY. Across the whole tree, a free `ctx`, `move`, `down`
// or `_frame` matching some module's export is a coincidence, not a lost
// import — the unfiltered pass reported 59 findings of which ~50 were exactly
// that. Requiring UPPER_SNAKE or CamelCase and five characters keeps the ones
// that mean something: KnobList, KEY_ORDER, GuiEditor.
for (const n of [...uniq.keys()]) {
  const distinctive = n.length >= 5 && (/^[A-Z][A-Za-z0-9]*[a-z]/.test(n) || /^_?[A-Z][A-Z0-9_]+$/.test(n));
  if (!distinctive) uniq.delete(n);
}

let wide = 0;
for (const f of files) {
  const free = freeByFile.get(f);
  if (!free || !free.size) continue;
  for (const [name, from] of uniq) {
    if (from === f || !free.has(name)) continue;
    if (path.dirname(from) === path.dirname(f)) continue;      // pass 1 covered it
    console.log(`  FREE  ${f}`);
    console.log(`        uses "${name}" — exported ONLY by ${from}, not imported here`);
    wide++;
  }
}
findings += wide;

console.log(`\n  ${files.length} files scanned \u00b7 ${findings} finding(s) \u00b7 ${parseFails} parse failure(s)  (folder pass + whole-tree unique-export pass)\n`);
process.exit(findings || parseFails ? 1 : 0);
