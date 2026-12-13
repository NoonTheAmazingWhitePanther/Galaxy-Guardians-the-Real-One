#!/usr/bin/env node
/**
 * scripts/split-file.mjs
 *
 * THE SPLITTER, as one tool. GG437 wrote its extractor three times before it
 * wrote it once (S.61, THE SECOND COPY), and five of that session's seven
 * self-inflicted bugs came from the copies disagreeing. This is the one copy.
 *
 * It does not guess seams. It executes a PLAN — a JSON file naming the exact
 * line ranges that move and where they land — and then refuses to write
 * unless every check passes.
 *
 *   node scripts/split-file.mjs scripts/plans/<name>.plan.json          # dry run
 *   node scripts/split-file.mjs scripts/plans/<name>.plan.json --write  # commit
 *
 * THE CHECKS, in the order GG437 S.6 said they should run:
 *   1 COVERAGE        every non-blank source line lands in exactly one place
 *   2 BYTE-IDENTITY   every moved range is byte-identical to its origin
 *   3 PARITY          the barrel re-exports exactly the source's export set
 *   4 IMPORTS         every relative path in every output resolves on disk
 *   5 UNBOUND         every capitalised/known name used is declared or imported
 *   5b DROPPED-IMPORT  a name the SOURCE imported, still used, no longer imported
 *   6 PARSE           every output parses as a real ES module
 *
 * A range may be adjusted by `prepend`/`append`. Those strings are declared in
 * the plan and printed in the report, so a transform is never invisible.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const planPath = process.argv[2];
const WRITE = process.argv.includes('--write');

if (!planPath) {
  console.error('usage: node scripts/split-file.mjs <plan.json> [--write]');
  process.exit(2);
}

const plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));
const srcPath = plan.source;
const srcText = fs.readFileSync(path.join(ROOT, srcPath), 'utf8');
const srcLines = srcText.split('\n');
const N = srcLines.length;

// A plan is ONE SHOT. Re-run it after it has been applied and `source` is the
// barrel, the line ranges name nothing, and the report is noise. The hash is
// the guard: record it once, and the script refuses a source it does not know.
const srcSha = crypto.createHash('sha256').update(srcText).digest('hex').slice(0, 12);

const problems = [];
const notes = [];
const fail = (check, msg) => problems.push(`[${check}] ${msg}`);

if (plan.sourceSha && plan.sourceSha !== srcSha) {
  console.error(`\n  REFUSED. ${srcPath} is sha ${srcSha}; the plan was written against ${plan.sourceSha}.`);
  console.error(`  If this plan has already been applied, it is spent — do not re-run it.`);
  console.error(`  If the source changed on purpose, re-cut the ranges and update sourceSha.\n`);
  process.exit(3);
}
if (!plan.sourceSha) notes.push(`sourceSha not set — add "sourceSha": "${srcSha}" to the plan to make it one-shot`);

// ── helpers ────────────────────────────────────────────────────────────────

/** 1-based inclusive slice, joined. Never trimmed — bytes travel as written. */
function slice([a, b]) {
  if (a < 1 || b > N || a > b) { fail('RANGE', `${srcPath}:${a}-${b} out of bounds (file is ${N} lines)`); return ''; }
  return srcLines.slice(a - 1, b).join('\n');
}

/** Strip COMMENTS ONLY. Import paths live inside string literals, so a scan
 *  that also strips strings sees no imports at all. */
function commentsOnly(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ');
}

/** Strip comments and string/template literals so a scan reads code, not prose. */
function codeOnly(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1 ')
    // Template literals: keep the ${...} INTERPOLATIONS, drop the text. They
    // are code. Nuking the whole template hid `${_mapW}×${_mapH}` in
    // am_debug.js from the unbound check, and the split shipped a module that
    // threw ReferenceError on first read (2026-08-02).
    .replace(/`(?:\\[\s\S]|[^\\`])*`/g, (t) => ' ' + [...t.matchAll(/\$\{([^{}]*)\}/g)].map((m) => m[1]).join(' ; ') + ' ')
    .replace(/'(?:\\.|[^\\'])*'/g, "' '")
    .replace(/"(?:\\.|[^\\"])*"/g, '" "');
}

/** Top-level export names declared in a chunk of source. */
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

function exportsOf(text) {
  const out = new Set();
  // `async function` and `function*` are exports too. Leaving them out made
  // check 4b report three false MISSINGs on 2026-08-02 before it had found a
  // single real one — a checker that cries wolf gets switched off.
  // NOT line-anchored. ph_creation.js line 85 reads `};export const makeBody`
  // with no newline between, and a ^-anchored regex called that unexported —
  // the second false MISSING in ten minutes. Anchor on the statement boundary.
  for (const m of text.matchAll(/(?:^|[;}])\s*export\s+(?:async\s+)?(?:function\*?|class)\s+([A-Za-z_$][\w$]*)/gm)) out.add(m[1]);
  for (const m of text.matchAll(/(?:^|[;}])\s*export\s+(?:const|let|var)\s+([^;]*)/gm)) for (const n of declaratorsIn(m[1])) out.add(n);
  if (/^export\s*\*/m.test(text)) out.add('*');
  for (const m of text.matchAll(/(?:^|[;}])\s*export\s+default\s/gm)) out.add('default');
  for (const m of text.matchAll(/(?:^|[;}])\s*export\s*\{([^}]*)\}/gm)) {
    for (const part of m[1].split(',')) {
      const as = part.split(/\s+as\s+/);
      const name = (as[1] || as[0] || '').trim();
      if (name) out.add(name);
    }
  }
  return out;
}

/** Names a chunk declares for itself: imports, top-level bindings, params-free. */
function declaredIn(text) {
  const c = codeOnly(text);
  const out = new Set();
  for (const m of c.matchAll(/import\s+([^;]*?)\s+from\s+'[^']*'/gs)) {
    for (const part of m[1].replace(/[{}]/g, ' ').split(',')) {
      const as = part.split(/\s+as\s+/);
      const name = (as[1] || as[0] || '').trim();
      if (name && name !== '*') out.add(name);
    }
  }
  // `async` was missing here after it was fixed in exportsOf — the same blind
  // spot, half repaired. It reported bt_world.js as not declaring bootWorld,
  // which is the very function it opens with (2026-08-02).
  for (const m of c.matchAll(/(?:^|\n)\s*(?:export\s+)?(?:async\s+)?(?:const|let|var|function\*?|class)\s+([A-Za-z_$][\w$]*)/g)) out.add(m[1]);
  return out;
}

// ── build every part in memory first; nothing touches disk until all pass ──

const outDir = plan.outDir;
const files = new Map();          // repo-relative path -> text
const claimed = new Map();        // source line number -> part name

function ranges(items) { return (items || []).filter(Array.isArray); }

function claim(items, owner) {
  for (const [a, b] of ranges(items)) {
    for (let n = a; n <= b; n++) {
      if (claimed.has(n)) fail('COVERAGE', `line ${n} claimed twice: ${claimed.get(n)} and ${owner}`);
      claimed.set(n, owner);
    }
  }
}

for (const part of plan.parts) {
  claim(part.lines, part.file);

  const head = [];
  head.push('/**');
  head.push(` * ${outDir}/${part.file}`);
  head.push(` * ${part.role}`);
  head.push(` * Split from ${srcPath} (${ranges(part.lines).map(([a, b]) => `${a}-${b}`).join(', ')}) by scripts/split-file.mjs.`);
  head.push(' */');
  head.push(`// @role: ${part.role}`);
  head.push('');

  for (const imp of part.imports || []) {
    head.push(`import { ${imp.names.join(', ')} } from '${imp.from}';`);
  }
  if ((part.imports || []).length) head.push('');

  // An item is either a [a,b] source range or { text } — a declared insertion.
  // Insertions are printed in the report so no transform is ever invisible.
  const body = part.lines.map((it) => (Array.isArray(it) ? slice(it) : it.text));

  files.set(`${outDir}/${part.file}`, head.join('\n') + body.join('\n') + '\n');
}

// the barrel keeps the original path, the original name, the original exports
const barrelRanges = [];
{
  const b = [];
  if (plan.barrelHeader) b.push(slice(plan.barrelHeader));
  claim(plan.barrelHeader ? [plan.barrelHeader] : [], '(barrel header)');
  b.push('');
  b.push(plan.barrelNote || '');
  b.push('');
  for (const imp of plan.barrel.imports || []) b.push(`import { ${imp.names.join(', ')} } from '${imp.from}';`);
  if ((plan.barrel.imports || []).length) b.push('');
  // A literal barrel body — used by THE CLASS technique, where the barrel must
  // declare the class and define the parts onto its prototype rather than
  // re-export them.
  // `@@RANGE a b` in a barrel body pulls source lines in verbatim — the
  // constructor cannot leave the class, so it travels this way and is still
  // covered and byte-checked like any other moved range.
  for (const line of plan.barrel.body || []) {
    const m = /^@@RANGE\s+(\d+)\s+(\d+)$/.exec(line);
    if (m) {
      const r = [Number(m[1]), Number(m[2])];
      barrelRanges.push(r);
      b.push(slice(r));
    } else {
      b.push(line);
    }
  }
  for (const r of plan.barrel.reexport || []) {
    b.push(`export { ${r.names.join(', ')} } from '${r.from}';`);
  }
  if (plan.barrel.default) {
    const d = plan.barrel.default;
    b.push('');
    if (d.from) b.push(`import { ${d.name} } from '${d.from}';`);
    b.push(`export default ${d.name};`);
  }
  claim(barrelRanges, '(barrel body)');
  files.set(srcPath, b.join('\n') + '\n');
}

// ── CHECK 1 · COVERAGE ─────────────────────────────────────────────────────
const lost = [];
for (let n = 1; n <= N; n++) {
  if (claimed.has(n)) continue;
  if (srcLines[n - 1].trim() === '') continue;
  if ((plan.dropLines || []).includes(n)) { notes.push(`dropped by plan: ${n}| ${srcLines[n - 1]}`); continue; }
  lost.push(`${n}| ${srcLines[n - 1]}`);
}
if (lost.length) fail('COVERAGE', `${lost.length} non-blank source lines land nowhere:\n    ` + lost.join('\n    '));

// ── CHECK 2 · BYTE-IDENTITY ────────────────────────────────────────────────
for (const part of plan.parts) {
  const text = files.get(`${outDir}/${part.file}`);
  for (const [a, b] of ranges(part.lines)) {
    if (!text.includes(slice([a, b]))) fail('BYTE-IDENTITY', `${part.file} does not contain ${srcPath}:${a}-${b} verbatim`);
  }
}

for (const r of barrelRanges) {
  if (!files.get(srcPath).includes(slice(r))) fail('BYTE-IDENTITY', `barrel does not contain ${srcPath}:${r[0]}-${r[1]} verbatim`);
}

// ── CHECK 3 · PARITY ───────────────────────────────────────────────────────
const srcExports = exportsOf(srcText);
const barrelExports = exportsOf(files.get(srcPath));
for (const e of srcExports) if (!barrelExports.has(e)) fail('PARITY', `export "${e}" existed before the split and is not on the barrel`);
for (const e of barrelExports) if (!srcExports.has(e)) fail('PARITY', `export "${e}" is new — the barrel must not grow a surface`);
notes.push(`exports before ${srcExports.size} · exports after ${barrelExports.size}`);

// also: every name the plan says a part exports must actually be exported there
for (const part of plan.parts) {
  const has = exportsOf(files.get(`${outDir}/${part.file}`));
  for (const e of part.exports || []) if (!has.has(e)) fail('PARITY', `${part.file} was planned to export "${e}" and does not`);
}

// ── CHECK 4 · IMPORTS RESOLVE ──────────────────────────────────────────────
for (const [p, text] of files) {
  // commentsOnly, NOT codeOnly. Two bugs, one line:
  //   ma_aims.js's header JSDoc shows an example `import ... from './...'`
  //   line, and the raw text made check 4 report it as unresolvable. So it
  //   was switched to codeOnly — which strips STRING LITERALS, and an import
  //   path IS a string literal, so the check then saw no imports at all and
  //   passed everything. It shipped cv_report.js importing ../de_ai-plan.js
  //   from one folder too deep (2026-08-02).
  // Strip comments. Keep strings. That is the whole requirement.
  for (const m of commentsOnly(text).matchAll(/from\s+'(\.[^']*)'/g)) {
    const target = path.resolve(ROOT, path.dirname(p), m[1]);
    const rel = path.relative(ROOT, target);
    // A planned sibling counts as existing: the check is "does this path resolve
    // once the split lands", not "does it resolve before it lands".
    if (!fs.existsSync(target) && !files.has(rel)) fail('IMPORTS', `${p} imports ${m[1]} — does not exist from that depth`);
  }
}

// ── CHECK 4b · NAMED IMPORTS EXIST AT THE OTHER END ───────────────────────
// Check 4 asks "does this path resolve". That is not the question. A part can
// import { BTN_W } from a sibling that declares BTN_W without `export`, and
// the path resolves fine while the module throws at load. Ask for the NAME.
for (const [p, text] of files) {
  for (const m of text.matchAll(/import\s*\{([^}]*)\}\s*from\s+'(\.[^']*)'/g)) {
    const rel = path.relative(ROOT, path.resolve(ROOT, path.dirname(p), m[2]));
    const targetText = files.get(rel) || (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8') : null);
    if (targetText === null) continue;               // check 4 already reported it
    const have = exportsOf(targetText);
    for (const raw of m[1].split(',')) {
      const name = raw.split(/\s+as\s+/)[0].trim();
      if (name && !have.has(name)) fail('IMPORTS', `${p} imports { ${name} } from ${m[2]} — that file does not export it`);
    }
  }
}

// ── CHECK 5 · UNBOUND REFERENCES ───────────────────────────────────────────
// Only over the names this split moves. A general unbound scan needs a parser;
// this one asks the narrow question that actually bit GG437: did a moved body
// keep a reference to a sibling it no longer has?
const movedNames = new Set();
for (const part of plan.parts) for (const e of [...(part.exports || []), ...(part.privates || [])]) movedNames.add(e);
for (const part of plan.parts) {
  const p = `${outDir}/${part.file}`;
  const text = files.get(p);
  const mine = declaredIn(text);
  const code = codeOnly(text);
  for (const name of movedNames) {
    if (mine.has(name)) continue;
    if (new RegExp(`\\b${name.replace('$', '\\$')}\\b`).test(code)) {
      fail('UNBOUND', `${part.file} uses "${name}" and neither declares nor imports it`);
    }
  }
}

// ── CHECK 5b · A DROPPED IMPORT STILL IN USE ──────────────────────────────
// Check 5 only knows names the PLAN moves. An IMPORTED name is not a moved
// name, so dropping `import { TetrisFan }` while keeping `window._TetrisFan =
// TetrisFan` was invisible to every gate — and threw ReferenceError at boot on
// the device, 2026-08-03. Six files shipped broken.
//
// The question: every name the SOURCE imported, that an OUTPUT still uses as a
// FREE VARIABLE, must be imported by that output.
{
  const srcImports = new Map();
  for (const m of commentsOnly(srcText).matchAll(/import\s+([^;]*?)\s+from\s+'([^']*)'/gs)) {
    for (const part of m[1].replace(/[{}]/g, ' ').split(',')) {
      const as = part.split(/\s+as\s+/);
      const nm = (as[1] || as[0] || '').trim();
      if (/^[A-Za-z_$][\w$]*$/.test(nm)) srcImports.set(nm, m[2]);
    }
  }
  for (const [p, text] of files) {
    const have = new Set();
    for (const m of commentsOnly(text).matchAll(/import\s+([^;]*?)\s+from\s+'([^']*)'/gs)) {
      for (const part of m[1].replace(/[{}]/g, ' ').split(',')) {
        const as = part.split(/\s+as\s+/);
        const nm = (as[1] || as[0] || '').trim();
        if (nm) have.add(nm);
      }
    }
    // free variable, not any occurrence: no leading dot, not an object key,
    // not inside a string, not on the import/export lines themselves
    const code = codeOnly(text)
      .replace(/^\s*import\s[^;]*;?$/gm, ' ')
      .replace(/^\s*export\s*\{[^}]*\}\s*from[^;]*;?$/gm, ' ');
    for (const [nm, from] of srcImports) {
      if (have.has(nm)) continue;
      const re = new RegExp(`(^|[^.\\w$])${nm.replace(/\$/g, '\\$')}\\b(?!\\s*:)`);
      if (re.test(code)) fail('DROPPED-IMPORT', `${p} uses "${nm}" as a free variable — the source imported it from ${from}, this file does not`);
    }
  }
}

// ── CHECK 6 · PARSE ────────────────────────────────────────────────────────
//
// THE TEMP DIRECTORY IS GONE, AND IT WAS NEVER READ. This block used to
// mkdtemp under a hardcoded temp prefix, write every output file into it,
// and then parse `text` FROM STDIN — so the files on disk were never opened by
// anything. Three costs for no benefit: check-gate-paths failed on the literal
// path in it, the directory was never removed so every run leaked one, and a
// reader could reasonably believe the parse was checking a file on disk.
//
// The stdin form is the honest gate anyway: `node --check` alone parses as a
// SCRIPT and lets real module errors through (GG432's ESM parse law), which is
// why --input-type=module is passed here and why no file is needed.
for (const [p, text] of files) {
  try {
    execFileSync('node', ['--input-type=module', '--check'], { stdio: 'pipe', input: text });
  } catch (e) {
    fail('PARSE', `${p}: ${String(e.stderr || e.message).split('\n').slice(0, 4).join(' ')}`);
  }
}

// ── report ─────────────────────────────────────────────────────────────────
const srcTok = Math.round(Buffer.byteLength(srcText) / 2.9);
console.log(`\nSPLIT PLAN · ${srcPath} · ${N} lines · ~${srcTok} tok`);
console.log(`  into ${outDir}/ · ${plan.parts.length} parts + barrel\n`);
console.log('  part                        lines  ~tok  transform');
console.log('  ' + '-'.repeat(64));
for (const part of plan.parts) {
  const text = files.get(`${outDir}/${part.file}`);
  const ln = text.split('\n').length;
  const tk = Math.round(Buffer.byteLength(text) / 2.9);
  const ins = part.lines.filter((it) => !Array.isArray(it));
  const tf = ins.length ? ins.map((i) => JSON.stringify(i.text.split('\n')[0])).join(' ') : '-';
  console.log(`  ${part.file.padEnd(26)} ${String(ln).padStart(5)} ${String(tk).padStart(5)}  ${tf}`);
}
{
  const text = files.get(srcPath);
  console.log(`  ${(path.basename(srcPath) + ' (barrel)').padEnd(26)} ${String(text.split('\n').length).padStart(5)} ${String(Math.round(Buffer.byteLength(text) / 2.9)).padStart(5)}  -`);
}
const biggest = Math.max(...[...files.values()].map((t) => Math.round(Buffer.byteLength(t) / 2.9)));
console.log(`\n  largest part: ~${biggest} tok  (was ~${srcTok})`);
for (const n of notes) console.log(`  note: ${n}`);

if (problems.length) {
  console.log(`\n  ${problems.length} PROBLEM(S) — nothing written.\n`);
  for (const p of problems) console.log('  ' + p);
  process.exit(1);
}

console.log('\n  8/8 checks pass.');
if (!WRITE) {
  console.log('  dry run — pass --write to commit.\n');
  process.exit(0);
}

/* → split-file.md#archive
 * THE ORIGINAL IS ARCHIVED BEFORE IT IS OVERWRITTEN, AND THAT IS NEW.
 *
 * check-dropped-imports.mjs compares each split output against the file it was
 * split FROM. Twenty-five plans in scripts/plans/ have no original to compare
 * against, and neither did the sixteen *-surface gates, because every one of
 * those splits kept its original in /tmp — a scratch directory that does not
 * survive a reboot and was never going to.
 *
 * ru_03 SAYS MAXIMUM IS ORPHANAGE, NEVER DELETION. It could not apply, because
 * nothing ever moved the original anywhere the rule could reach. So the split
 * that consumes a file is now the thing that files it, and no future split can
 * make an unanswerable gate.
 *
 * FULL js/ PATH INSIDE THE TREE, not a flat name. check-dropped-imports learned
 * that the hard way: the pre-split trees have never been flat, and a flat name
 * made every plan report "no archived original" while the gate exited zero.
 *
 * WRITTEN BEFORE THE OUTPUTS. If the archive write fails, nothing is
 * overwritten — an original lost to a full disk halfway through a split is the
 * one failure this whole mechanism exists to make impossible. */
const stamp = new Date().toISOString().slice(0, 10);
const preTree = path.join(ROOT, 'archive/2026', `${stamp}_${path.basename(srcPath, '.js')}-preSplit`);
const preDest = path.join(preTree, srcPath);
fs.mkdirSync(path.dirname(preDest), { recursive: true });
fs.writeFileSync(preDest, srcText);
console.log(`  archived original -> ${path.relative(ROOT, preDest)}`);

fs.mkdirSync(path.join(ROOT, outDir), { recursive: true });
for (const [p, text] of files) fs.writeFileSync(path.join(ROOT, p), text);
console.log(`  written: ${files.size} files.\n`);
