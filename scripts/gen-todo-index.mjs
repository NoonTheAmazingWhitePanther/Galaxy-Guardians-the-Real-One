#!/usr/bin/env node
/**
 * scripts/gen-todo-index.mjs
 * THE TODO INDEX — every open item, and the files it actually lives in.
 *
 * LAW. A todo that does not name its destination costs a search every time
 * it is read. The index removes that search. It is GENERATED — never hand
 * written, never hand corrected (nr_01 O.5: a registry beats a list).
 *
 * COST. One pass over `docs/todo/**\/*.md`. Sub-second on the whole tree.
 * Run it at the zip, step six-and-a-half, before the code index.
 *
 * MECHANISM. Every `- [ ]` line opens an item and consumes its indented
 * continuation lines. Every backticked token inside that block that looks
 * like a path is a candidate destination, and each is resolved against the
 * filesystem. Found paths are the destination; unfound ones are reported
 * separately, because a todo pointing at a file that does not exist is
 * either a rename nobody followed or work that has not started.
 *
 * TRAP. A todo naming no file at all is not an error — some work is a
 * decision, not an edit. Those are listed under NO DESTINATION so they are
 * visible rather than silently absent.
 *
 * TEST. Re-run after any file move. A rising UNRESOLVED count means the
 * tree drifted from the code, which is exactly the drift nr_03 S.61 exists
 * to catch.
 *
 * Usage:  node scripts/gen-todo-index.mjs [--check]
 *         --check  exits non-zero if anything is unresolved (CI gate)
 */
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

const ROOT     = process.cwd();
const TODO_DIR = join(ROOT, 'docs', 'todo');
const OUT      = join(TODO_DIR, 'to_index.md');
const TREE     = join(TODO_DIR, 'to_tree.txt');
const DONE_OUT = join(TODO_DIR, 'to_done.md');
const CHECK    = process.argv.includes('--check');

// Looks like a path we could resolve: has a slash or a known extension.
const PATHY = /^[\w./@-]+\.(js|mjs|json|md|html|css|txt)$|^[\w./@-]+\/$/;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.md')) out.push(p);
  }
  return out;
}

// Resolve a bare filename anywhere in the repo — the tree names files, not paths.
let FILE_MAP = null;
function buildFileMap() {
  const map = new Map();
  const skip = new Set(['node_modules', '.git', 'archive', 'SDocs']);
  (function rec(dir) {
    for (const name of readdirSync(dir)) {
      if (skip.has(name)) continue;
      const p = join(dir, name);
      let st; try { st = statSync(p); } catch { continue; }
      if (st.isDirectory()) rec(p);
      else {
        const rel = relative(ROOT, p);
        if (!map.has(name)) map.set(name, []);
        map.get(name).push(rel);
      }
    }
  })(ROOT);
  return map;
}

function resolveToken(tok) {
  const clean = tok.replace(/^\.\//, '').replace(/^`|`$/g, '').trim();
  if (!clean) return null;
  // direct path from root
  if (existsSync(join(ROOT, clean))) return clean;
  // bare filename anywhere
  const base = clean.split('/').pop();
  const hits = FILE_MAP.get(base);
  if (hits && hits.length) return hits.length === 1 ? hits[0] : hits.join(' · ');
  return null;
}

function parse(file) {
  const src   = readFileSync(file, 'utf8').split('\n');
  const items = [];
  let cur = null;
  for (const line of src) {
    const open = line.match(/^\s*-\s*\[( |x|X)\]\s*(.+)$/);
    if (open) {
      if (cur) items.push(cur);
      cur = { done: open[1].toLowerCase() === 'x', title: open[2].trim(), body: [] };
      continue;
    }
    if (cur) {
      if (/^\s+\S/.test(line)) { cur.body.push(line); continue; }
      if (line.trim() === '')  { continue; }
      items.push(cur); cur = null;
    }
  }
  if (cur) items.push(cur);

  /* ── ONE TODO, ONE FILE ────────────────────────────────────────────────
   * A split file has no `- [ ]` at all: its title is the H1 and its whole body
   * is the description. If the checkbox parser found nothing, the FILE is the
   * item. Multi-item files still parse the old way, so both shapes coexist and
   * no migration flag is needed.
   */
  if (items.length === 0) {
    const h1 = src.find(l => /^#\s+\S/.test(l));
    if (h1) {
      return [{
        done: false,
        title: h1.replace(/^#\s+/, '').trim(),
        // The provenance line names the file this item was SPLIT FROM, which
        // now lives in archive/ — reading it as a destination reported 241
        // false unresolveds on the first run. Provenance is not a destination.
        body: src.filter(l => !/^#\s+/.test(l) && !/split from/.test(l)),
      }];
    }
  }
  return items;
}

function tidyTitle(t) {
  return t.replace(/\*\*/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim().slice(0, 96);
}

/* ── THE CLOSURE HOLE (2026-07-30) ─────────────────────────────────────────
 * Timestamped todo files are append-only: a file written last month is never
 * edited again, so an item finished today CANNOT be re-marked `- [x]` at its
 * origin. Left alone, the index accumulates zombies — items long done that
 * still read as open. That is the real failure mode of an append-only backlog,
 * and it is the opposite of losing something: it is keeping it forever.
 *
 * So `to_done.md` is the CLOSURE AUTHORITY (nr_05 C.8 already makes it the
 * ledger of every closed item). Any open item whose title matches a closed
 * entry is FLAGGED, never suppressed. A false match that hides a live item is
 * exactly the loss this is meant to prevent, so the index reports and a human
 * decides — nr_01 O.9b, the generator only ever reports.
 */
const DONE_FILE = join(TODO_DIR, 'to_done.md');
const norm = t => t.replace(/\*\*/g, '').replace(/`/g, '')
                   .replace(/[^a-z0-9 ]/gi, ' ').replace(/\s+/g, ' ')
                   .trim().toLowerCase();
let CLOSED = [];
try {
  for (const line of readFileSync(DONE_FILE, 'utf8').split('\n')) {
    const m = line.match(/^\s*\|([^|]+)\|/);
    if (!m) continue;
    const t = norm(m[1]);
    if (t && t !== 'item' && !/^-+$/.test(t)) CLOSED.push(t);
  }
} catch { /* no ledger yet */ }

function closedMatch(title) {
  const t = norm(title);
  if (!t) return null;
  for (const c of CLOSED) {
    if (c.length < 12) continue;                 // too short to match safely
    if (t === c || t.startsWith(c) || c.startsWith(t)) return c;
  }
  return null;
}

FILE_MAP = buildFileMap();

/* ── ONE TODO, ONE FILE (2026-07-30) ───────────────────────────────────────
 * State lives in the filename. `to_x_DATE.md` is open; `to_x_DATE.done.md` is
 * closed. Closing is a rename, so no stale `- [ ]` is ever left behind in a
 * file nobody edits — the zombie case the previous design had to flag can no
 * longer occur. `.done.md` stays markdown so it renders and greps.
 */
const ALL   = walk(TODO_DIR).filter(f => !f.endsWith('to_index.md') && !f.endsWith('to_done.md'));
const DONE  = ALL.filter(f => f.endsWith('.done.md'));
const files = ALL.filter(f => !f.endsWith('.done.md'));
const rows = [];
let open = 0, resolved = 0, unresolved = 0, none = 0, zombie = 0;

for (const file of files) {
  const rel = relative(ROOT, file);
  for (const item of parse(file)) {
    if (item.done) continue;
    open++;
    const blob = [item.title, ...item.body].join('\n');
    const toks = [...blob.matchAll(/`([^`\n]+)`/g)].map(m => m[1]);
    const found = new Set(), missing = new Set();
    for (const t of toks) {
      if (!PATHY.test(t.trim())) continue;
      const r = resolveToken(t);
      if (r) found.add(r); else missing.add(t.trim());
    }
    if (found.size) resolved++;
    else if (missing.size) unresolved++;
    else none++;
    const z = closedMatch(item.title);
    if (z) zombie++;
    rows.push({ src: rel, title: tidyTitle(item.title), found: [...found], missing: [...missing], closed: z });
  }
}

const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
const out = [];
out.push('# to_index — WHERE EVERY TODO LIVES');
out.push('');
out.push(`*GENERATED by \`scripts/gen-todo-index.mjs\` — ${stamp}. Do not hand-edit.*`);
out.push('*Regenerated at the zip, before the code index. See nr_05 C.5.*');
out.push('');
out.push(`**${open} open · ${resolved} with a destination · ${unresolved} unresolved · ${none} no destination**`);
if (zombie) {
  out.push('');
  out.push(`**${zombie} flagged CLOSED ELSEWHERE** — still \`- [ ]\` at origin but present in \`to_done.md\`.`);
  out.push('Append-only files cannot be re-ticked. Flagged, never removed — see the section below.');
}
out.push('');
out.push('---');
out.push('');
out.push('## WITH A DESTINATION');
out.push('');
out.push('| item | goes to | declared in |');
out.push('|---|---|---|');
for (const r of rows.filter(r => r.found.length)) {
  out.push(`| ${r.title} | ${r.found.map(f => '`' + f + '`').join('<br>')} | ${r.src} |`);
}
out.push('');
if (rows.some(r => !r.found.length && r.missing.length)) {
  out.push('## UNRESOLVED — named a file that is not on disk');
  out.push('');
  out.push('*A rename nobody followed, or work that has not started. Both want a look.*');
  out.push('');
  out.push('| item | named | declared in |');
  out.push('|---|---|---|');
  for (const r of rows.filter(r => !r.found.length && r.missing.length)) {
    out.push(`| ${r.title} | ${r.missing.map(f => '`' + f + '`').join('<br>')} | ${r.src} |`);
  }
  out.push('');
}
if (zombie) {
  out.push('## CLOSED ELSEWHERE — flagged, not removed');
  out.push('');
  out.push('*Open at origin, closed in `to_done.md`. A timestamped file is never edited again,');
  out.push('so this is expected, not an error. Confirm each; a wrong match here would hide live work.*');
  out.push('');
  out.push('| item | matched closed entry | declared in |');
  out.push('|---|---|---|');
  for (const r of rows.filter(r => r.closed)) {
    out.push(`| ${r.title} | ${r.closed} | ${r.src} |`);
  }
  out.push('');
}
out.push('## NO DESTINATION');
out.push('');
out.push('*Not an error. Some work is a decision, not an edit — but it should be visible.*');
out.push('');
for (const r of rows.filter(r => !r.found.length && !r.missing.length)) {
  out.push(`- ${r.title}  *(${r.src})*`);
}
out.push('');

writeFileSync(OUT, out.join('\n'));

/* ── to_tree.txt — THE CHEAPEST INDEX ─────────────────────────────────────
 * Filenames only, no content. The filename carries the problem, so this file
 * answers "what is open" for a few hundred tokens instead of thousands. Read
 * this, pick three, open exactly those three.
 */
const tree = [];
tree.push(`# to_tree — FILENAMES ONLY. generated ${stamp}. do not hand-edit.`);
tree.push(`# ${files.length} open · ${DONE.length} done · one file per todo`);
tree.push('');
let lastDir = null;
for (const f of [...files].sort()) {
  const rel = relative(TODO_DIR, f);
  const d = rel.includes('/') ? rel.slice(0, rel.lastIndexOf('/')) : '.';
  if (d !== lastDir) { tree.push(''); tree.push(`[${d}]`); lastDir = d; }
  tree.push(`  ${basename(f)}`);
}
tree.push('');
writeFileSync(TREE, tree.join('\n'));

/* ── O.9 GUARD ────────────────────────────────────────────────────────────
 * to_done.md was hand-written until 2026-07-30 and holds real session history.
 * It is now generated, and generating over it would destroy that history — so
 * the hand-written one is MOVED to archive/ the first time this runs, before a
 * single byte is written. A generated file carries the marker below; a file
 * without it has never been generated and is therefore somebody's work.
 */
const GEN_MARK = 'GENERATED by `scripts/gen-todo-index.mjs`';
if (existsSync(DONE_OUT) && !readFileSync(DONE_OUT, 'utf8').includes(GEN_MARK)) {
  const day = new Date().toISOString().slice(0, 10);
  const bin = join('archive', '2026', `${day}_todo-preSplit`);
  mkdirSync(bin, { recursive: true });
  renameSync(DONE_OUT, join(bin, 'to_done_handwritten.md'));
  console.log(`[todo-index] archived the hand-written to_done.md -> ${bin}/to_done_handwritten.md`);
}

/* ── to_done.md — GENERATED from *.done.md, never hand-written (O.5) ────── */
const doneRows = [];
for (const f of [...DONE].sort()) {
  const src = readFileSync(f, 'utf8');
  const title = (src.match(/^#\s+(.+)$/m) || [, basename(f)])[1].trim();
  const vm = src.match(/##\s*verdict\s*\n+([\s\S]*?)(?:\n##|$)/i);
  let verdict = '—';
  if (vm) {
    const t = vm[1].replace(/\*/g, '').trim();
    if (/REVERSED/i.test(t)) verdict = '**REVERSED**';
    else if (/HELD/i.test(t)) verdict = '**HELD**';
    else if (t && !/^Filled at close/i.test(t)) verdict = t.split('\n')[0].slice(0, 80);
  }
  doneRows.push(`| ${title.slice(0, 90)} | \`${relative(TODO_DIR, f)}\` | ${verdict} |`);
}
const done = [];
done.push('# to_done — THE CLOSED LEDGER');
done.push('');
done.push(`*GENERATED by \`scripts/gen-todo-index.mjs\` from every \`*.done.md\` — ${stamp}. Do not hand-edit.*`);
done.push('*Verdict has exactly two values: **HELD** or **REVERSED** — nr_05 C.8.*');
done.push('');
done.push(`**${DONE.length} closed**`);
done.push('');
done.push('| item | file | verdict |');
done.push('|---|---|---|');
done.push(...doneRows);
done.push('');
writeFileSync(DONE_OUT, done.join('\n'));
console.log(`[todo-index] ${DONE.length} done · ${open} open · ${resolved} placed · ${unresolved} unresolved · ${none} unplaced · ${zombie} closed-elsewhere → ${relative(ROOT, OUT)}`);
if (CHECK && unresolved > 0) { console.error(`[todo-index] FAIL — ${unresolved} unresolved`); process.exit(1); }
