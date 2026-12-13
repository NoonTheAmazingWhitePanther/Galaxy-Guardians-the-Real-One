#!/usr/bin/env node
/**
 * scripts/gen-stamp.mjs — Galaxy Guardians MsProbe STAMPER (§46 + §44.4).
 *
 * Writes measured milliseconds into source as a //~ line directly above the
 * anchored symbol, and writes the full per-label detail into brain/ms/.
 *
 *   //~ render.drawAll  work 8.412  idle 6.203  bench 19.884 ms · POCO-C71 · 2026-07-30 · n=60 · +30 more in brain/ms
 *
 * SAFETY, by construction:
 *   · It owns exactly one line shape. It only ever inserts, replaces or removes
 *     lines whose first non-space characters are `//~`. It never parses code,
 *     so the worst possible failure is a wrong number in a comment it already
 *     owns — never a broken file.
 *   · Dry by default. --write is required to touch source.
 *   · THIN ROWS ARE REFUSED. A window that never filled is not a measurement,
 *     and a stale number in source reads as current forever (HONESTY LAW).
 *   · Every stamp carries device + date + n. A number without provenance is a
 *     claim, not a reading.
 *
 * INPUT: the JSON array from MsProbe.exportAnchored(), saved from the app —
 * dev console, or the EXPORT button in de_ai-console.
 *
 *   node scripts/gen-stamp.mjs brain/ms/ms_export.json --device POCO-C71
 *   node scripts/gen-stamp.mjs brain/ms/ms_export.json --device POCO-C71 --write
 *   node scripts/gen-stamp.mjs --clean --write        remove every //~ line
 *   node scripts/gen-stamp.mjs <json> --top 3         stamp 3 labels per anchor
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { join, basename } from 'node:path';

/* ── O.9 THE ARCHIVE LAW ───────────────────────────────────────────────────
 * Nothing is deleted. Ever. A generated file is REWRITTEN in place (an update,
 * not a deletion). A generated file whose source no longer exists is MOVED to
 * brain/_stale/<date>/ and kept. No script in this repo calls rmSync.
 */
function retire(paths, label) {
  if (!paths.length) return 0;
  const day = new Date().toISOString().slice(0, 10);
  const bin = join('brain', '_stale', day, label);
  mkdirSync(bin, { recursive: true });
  for (const p of paths) renameSync(p, join(bin, basename(p)));
  console.log(`  retired ${paths.length} stale file(s) -> ${bin}`);
  return paths.length;
}


const SRC   = 'js';
let   MSDIR = join('brain', 'ms');   // becomes brain/ms/L<load> once LOAD is known
const argv  = process.argv.slice(2);
const ARG   = new Set(argv);
const WRITE = ARG.has('--write');
const CLEAN = ARG.has('--clean');
const flag  = (name, def) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : def; };
const TOP    = +flag('--top', 1);
const DEVICE = flag('--device', 'unknown-device');
const LOAD_FLAG = flag('--load', null);
const jsonPath = argv.find(a => !a.startsWith('--') && a.endsWith('.json'));

const CPT = 3.44;
const STAMP = /^(\s*)\/\/~/;
// A stamp must be READABLE, not just writable. Without this the stamper
// cannot tell its own previous lines apart and has to delete them all.
const STAMP_META = /^\s*\/\/~\s+(\S+)\s+@(\d+)\b/;
const metaOf = (line) => {
  const m = line.match(STAMP_META);
  return m ? { label: m[1], load: +m[2] } : null;
};

/* ── symbol detection: identical rules to gen-brain / gen-cm ──────────── */
const RE_SYMS = [
  /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/,
  /^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/,
  /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function/,
  /^\s{2,4}(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?\*?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/,
  /^\s{2,4}([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>)/,
];
const KW = new Set(['if','for','while','switch','catch','return','else','do','try',
  'finally','with','await','typeof','new','delete','void','yield','case','function',
  'constructor','super']);
function symOf(line) {
  for (const re of RE_SYMS) {
    const m = line.match(re);
    if (m && !KW.has(m[1])) return m[1];
  }
  return null;
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.js')) out.push(p);
  }
  return out;
}

const files = new Map();                       // basename -> path
for (const p of walk(SRC)) files.set(basename(p), p.split('\\').join('/'));

/* ── --clean: strip every stamp, touch nothing else ──────────────────── */
if (CLEAN) {
  let removed = 0, touched = 0;
  for (const [, p] of files) {
    const lines = readFileSync(p, 'utf8').split('\n');
    const kept = lines.filter(l => !STAMP.test(l));
    if (kept.length !== lines.length) {
      removed += lines.length - kept.length; touched++;
      if (WRITE) writeFileSync(p, kept.join('\n'));
    }
  }
  console.log(`${WRITE ? 'removed' : 'would remove'} ${removed} //~ line(s) from ${touched} file(s)`);
  process.exit(0);
}

if (!jsonPath) {
  console.error('usage: node scripts/gen-stamp.mjs <export.json> --device NAME [--write] [--top N]');
  console.error('       node scripts/gen-stamp.mjs --clean --write');
  process.exit(1);
}
if (!existsSync(jsonPath)) { console.error(`no such file: ${jsonPath}`); process.exit(1); }

let rows;
try { rows = JSON.parse(readFileSync(jsonPath, 'utf8')); }
catch (e) { console.error(`bad JSON in ${jsonPath}: ${e.message}`); process.exit(1); }
if (!Array.isArray(rows)) { console.error('expected an array from MsProbe.exportAnchored()'); process.exit(1); }

/* ── O.10 THE LOAD LAW ─────────────────────────────────────────
 * A duration without the load it was taken at is not a measurement.
 * Three battery legs (0 / 85 / 140) produce three exports with identical
 * shapes; filed without a load they overwrite each other and the survivor
 * cannot say which leg it is. So LOAD is required, it is taken from the
 * export itself where present, and --load must agree with it or we stop.
 */
const rowLoads = [...new Set(rows.map(r => r && r.load).filter(v => Number.isFinite(v)))];
if (rowLoads.length > 1) {
  console.error(`export mixes loads (${rowLoads.join(', ')}) — one leg per file`);
  process.exit(1);
}
const LOAD = LOAD_FLAG !== null ? +LOAD_FLAG : (rowLoads.length ? rowLoads[0] : null);
if (!Number.isFinite(LOAD)) {
  console.error('no load in this export and no --load N given.');
  console.error('  re-export from a build that stamps load, or pass --load 140 explicitly.');
  process.exit(1);
}
if (rowLoads.length && LOAD_FLAG !== null && +LOAD_FLAG !== rowLoads[0]) {
  console.error(`--load ${LOAD_FLAG} contradicts the export's own load ${rowLoads[0]}`);
  process.exit(1);
}
MSDIR = join('brain', 'ms', `L${LOAD}`);
const HOLD = rows.find(r => r && Number.isFinite(r.holdSec))?.holdSec ?? null;

/* ── gate: thin, unanchored, malformed ───────────────────────────────── */
const date = new Date().toISOString().slice(0, 10);
const num = v => (typeof v === 'number' && isFinite(v)) ? v : null;

const thin = [], bad = [], good = [];
for (const r of rows) {
  if (!r || !r.anchor || !r.anchor.includes('@')) { bad.push(r); continue; }
  if (num(r.work) === null || num(r.idle) === null || num(r.bench) === null) { bad.push(r); continue; }
  if (r.thin) { thin.push(r); continue; }
  good.push(r);
}

/* ── group by anchor; one symbol may host many labels ────────────────── */
const byAnchor = new Map();
for (const r of good) {
  if (!byAnchor.has(r.anchor)) byAnchor.set(r.anchor, []);
  byAnchor.get(r.anchor).push(r);
}
for (const list of byAnchor.values()) list.sort((a, b) => b.work - a.work);

const fx = v => v.toFixed(4);
function stampFor(list) {
  const shown = list.slice(0, TOP);
  const rest  = list.length - shown.length;
  return shown.map((r, i) => {
    const tail = (i === 0 && rest > 0) ? `  ·  +${rest} more in brain/ms/L${LOAD}` : '';
    const hold = HOLD ? `${HOLD.toFixed(0)}s  ·  ` : '';
    // @LOAD sits next to the label so a reader of the SOURCE, who has no
    // export in front of them, can still see which run this was.
    return `//~ ${r.label} @${LOAD}  idle ${fx(r.idle)}  work ${fx(r.work)}  bench ${fx(r.bench)} ms` +
           `  ·  ${DEVICE}  ·  ${date}  ·  ${hold}n=${r.n}${tail}`;
  });
}

/* ── apply, per file ─────────────────────────────────────────────────── */
const missingFile = [], missingSym = [];
let inserted = 0, replaced = 0, touchedFiles = 0, droppedLegacy = 0;
const plan = new Map();                        // path -> new content

const byFile = new Map();
for (const [anchor, list] of byAnchor) {
  const [file, sym] = anchor.split('@');
  if (!byFile.has(file)) byFile.set(file, []);
  byFile.get(file).push({ sym, list });
}

for (const [file, items] of byFile) {
  const p = files.get(file);
  if (!p) { missingFile.push(file); continue; }
  let lines = readFileSync(p, 'utf8').split('\n');

  for (const { sym, list } of items) {
    // locate the symbol's declaration line
    let at = -1;
    for (let i = 0; i < lines.length; i++) {
      if (symOf(lines[i]) === sym) { at = i; break; }
    }
    if (at < 0) { missingSym.push(`${file}@${sym}`); continue; }

    const indent = (lines[at].match(/^\s*/) || [''])[0];
    const text = stampFor(list).map(s => indent + s);

    // MERGE, DO NOT FLATTEN. The old line deleted every //~ above the symbol
    // and wrote this run's lines in their place, so stamping ms-140 erased
    // ms-0 and ms-85. Each load owns its own line: this run replaces only the
    // lines bearing ITS load, and the other legs survive untouched. What
    // accumulates above the symbol is the scaling curve — the thing that
    // answers linear-or-quadratic, sitting at the call site where it is read.
    let start = at;
    while (start > 0 && STAMP.test(lines[start - 1])) start--;
    const had = at - start;
    const keep = [];
    for (const l of lines.slice(start, at)) {
      const m = metaOf(l);
      // A load-less stamp predates the load law and cannot be placed on the
      // curve. It is not evidence, so it does not survive the merge.
      if (!m) { droppedLegacy++; continue; }
      if (m.load === LOAD) continue;              // this leg, superseded
      keep.push(l);
    }
    const merged = [...keep, ...text]
      .map(l => ({ l, m: metaOf(l) }))
      .sort((a, b) => (a.m.label < b.m.label ? -1 : a.m.label > b.m.label ? 1 : 0)
                   || (a.m.load - b.m.load))
      .map(x => x.l);
    lines.splice(start, had, ...merged);
    if (had) replaced += had; else inserted += merged.length;
  }
  plan.set(p, lines.join('\n'));
  touchedFiles++;
}

/* ── brain/ms/ store: every label, full detail, addressed by anchor ──── */
mkdirSync(MSDIR, { recursive: true });
const msWritten = new Set();

const storeByMod = new Map();
for (const r of [...good, ...thin]) {
  const mod = (r.anchor || '@').split('@')[0].replace(/\.js$/, '') || 'unanchored';
  if (!storeByMod.has(mod)) storeByMod.set(mod, []);
  storeByMod.get(mod).push(r);
}
const idx = [];
for (const [mod, list] of [...storeByMod].sort()) {
  list.sort((a, b) => b.work - a.work);
  let body = `#device ${DEVICE}  #date ${date}  #load ${LOAD}  #hold ${HOLD ?? '?'}s  #labels ${list.length}\n`;
  body += `# anchor | label | idle | work | bench | calls | n | thin\n`;
  for (const r of list) {
    body += `${r.anchor}|${r.label}|${fx(r.idle)}|${fx(r.work)}|${fx(r.bench)}|${r.calls}|${r.n}|${r.thin ? 'THIN' : '-'}\n`;
  }
  writeFileSync(join(MSDIR, `${mod}.ms`), body);
  msWritten.add(`${mod}.ms`);
  idx.push(`${mod}.ms|${list.length}|${Math.round(body.length / CPT)}`);
}
retire(readdirSync(MSDIR).filter(f => f.endsWith('.ms') && !msWritten.has(f)).map(f => join(MSDIR, f)), 'ms');
writeFileSync(join(MSDIR, 'bx_ms_index.list'),
  `#device ${DEVICE}  #date ${date}  #load ${LOAD}  #hold ${HOLD ?? '?'}s\n` +
  `# module.ms | labels | ~tok   (open ONE, on "cost")\n` + idx.join('\n') + '\n');

/* \u2500\u2500 the battery roll-up: which legs exist, so the set is visible at a glance
 * without opening any of them. A battery you cannot see the shape of is a
 * pile of runs. */
const legs = readdirSync(join('brain', 'ms'))
  .filter(d => /^L\d+$/.test(d))
  .map(d => ({ d, load: +d.slice(1) }))
  .sort((a, b) => a.load - b.load);
writeFileSync(join('brain', 'ms', 'bx_ms_loads.list'),
  `#device ${DEVICE}  #date ${date}  #legs ${legs.length}\n` +
  `# dir | load | modules\n` +
  legs.map(({ d, load }) => {
    const n = readdirSync(join('brain', 'ms', d)).filter(f => f.endsWith('.ms')).length;
    return `${d}|${load}|${n}`;
  }).join('\n') + '\n');

/* ── report ──────────────────────────────────────────────────────────── */
console.log(`${WRITE ? 'STAMPED' : 'DRY RUN'}  device ${DEVICE}  ${date}  load ${LOAD}${HOLD ? `  hold ${HOLD}s` : ''}`);
console.log(`  rows in      ${rows.length}`);
console.log(`  stampable    ${good.length} across ${byAnchor.size} anchor(s) in ${byFile.size} file(s)`);
console.log(`  ${WRITE ? 'inserted' : 'would insert'} ${inserted}, ${WRITE ? 'replaced' : 'would replace'} ${replaced}`);
if (thin.length)        console.log(`  REFUSED thin ${thin.length}: ${thin.slice(0, 6).map(r => r.label).join(' ')}${thin.length > 6 ? ' …' : ''}`);
if (bad.length)         console.log(`  REFUSED malformed ${bad.length}`);
if (missingFile.length) console.log(`  anchor file not found: ${[...new Set(missingFile)].join(' ')}`);
if (missingSym.length)  console.log(`  anchor symbol not found: ${missingSym.join(' ')}`);
if (droppedLegacy)      console.log(`  dropped ${droppedLegacy} load-less legacy stamp(s) \u2014 not placeable on a curve`);
console.log(`  brain/ms/L${LOAD}: ${idx.length} file(s)  \u00b7  battery legs on disk: ${legs.map(l => l.load).join(', ')}`);

if (!WRITE) { console.log('\n  nothing written. add --write to apply.'); process.exit(0); }
for (const [p, content] of plan) writeFileSync(p, content);
console.log(`  wrote ${touchedFiles} file(s). undo with:  node scripts/gen-stamp.mjs --clean --write`);
