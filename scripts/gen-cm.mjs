#!/usr/bin/env node
/**
 * scripts/gen-cm.mjs — Galaxy Guardians COMMENT STORE (brain/cm/).
 *
 * Moves comments out of source into a symbol-anchored store, reversibly.
 * ONE file per prefix shard is both the readable index AND the lossless
 * archive — there is no second copy to drift (rules §43).
 *
 * Anchors are SYMBOLS, never line numbers: the strip itself renumbers every
 * line, so a line-keyed store is dead the moment it is used.
 *
 *   node scripts/gen-cm.mjs                 extract -> brain/cm/   (source untouched)
 *   node scripts/gen-cm.mjs --verify        extract, inject to temp, compare sha1
 *   node scripts/gen-cm.mjs --strip         extract THEN delete from source
 *   node scripts/gen-cm.mjs --inject        put every comment back (production day)
 *   node scripts/gen-cm.mjs --jsdoc-only    restrict to /** blocks (the safe 85k)
 *
 * --strip refuses to run unless --verify passed in the same invocation.
 * Nothing is deleted that cannot be put back.
 *
 * KEPT IN SOURCE, never moved: //! (load-bearing), //~ (MsProbe stamp),
 * // @role: (navigation), and the #! shebang.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { join, relative, basename } from 'node:path';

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

import { createHash } from 'node:crypto';

const SRC    = 'js';
const CMDIR  = join('brain', 'cm');
const ARG    = new Set(process.argv.slice(2));
const VERIFY = ARG.has('--verify');
const STRIP  = ARG.has('--strip');
const INJECT = ARG.has('--inject');
const JSDOC  = ARG.has('--jsdoc-only');
const CAP_TOK = 1000;              // §45: no store file exceeds this. above it, .2 .3 …
const CPT     = 3.44;

const sha = s => createHash('sha1').update(s).digest('hex');

// A symbol is a function, class, arrow/function const, or a MEMBER at indent
// 2-4. Two bugs made this list explicit: a loose `(?:const|let|var) X =` matched
// locals (`const alpha =` claimed 26 MsProbe labels), and an uncapped member
// pattern matched nested callbacks (`fn: () =>` at ph_tick.js:837 claimed 4).
// Deeper than 4 spaces is a callback inside a body, never the enclosing symbol.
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

function prefixOf(file) {
  const m = basename(file).match(/^([a-z]{2})_/);
  return m ? m[1] : 'misc';
}

/* ── find comment blocks, anchor each to a symbol ─────────────────────── */
function blocksOf(src) {
  const lines = src.split('\n');
  const out = [];
  let cur = null;                    // enclosing symbol, for floaters
  const ordinal = new Map();         // symbol -> how many floaters seen

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const t = raw.trim();

    // never move these
    if (t.startsWith('#!') || t.startsWith('//!') || t.startsWith('//~') || /^\/\/\s*@role:/.test(t)) {
      continue;
    }

    const isBlock = t.startsWith('/*');
    const isLine  = t.startsWith('//');
    if (!isBlock && !isLine) {
      const s = symOf(raw);
      if (s) cur = s;
      continue;
    }
    if (JSDOC && !t.startsWith('/**')) continue;

    const start = i;
    if (isBlock) {
      while (i < lines.length && !lines[i].includes('*/')) i++;
    } else {
      while (i + 1 < lines.length && lines[i + 1].trim().startsWith('//')) {
        const nt = lines[i + 1].trim();
        if (nt.startsWith('//!') || nt.startsWith('//~')) break;
        i++;
      }
    }
    const end = i;

    // anchor: the next real symbol below, else enclosing symbol + ordinal
    let anchor = null;
    for (let j = end + 1; j < Math.min(end + 4, lines.length); j++) {
      const nt = lines[j].trim();
      if (!nt || nt.startsWith('//') || nt.startsWith('*')) continue;
      const s = symOf(lines[j]);
      if (s) anchor = s;
      break;
    }
    if (!anchor) {
      const base = cur || '(top)';
      const n = (ordinal.get(base) || 0) + 1;
      ordinal.set(base, n);
      anchor = `${base}+${n}`;
    }
    out.push({ start, end, anchor, text: lines.slice(start, end + 1) });
  }
  return out;
}

/* ── store format ─────────────────────────────────────────────────────── */
// #file <name> <path> <sha1-of-source>
// @<anchor> L<start>-<end>
// >   <verbatim line>            ('> ' prefix, removed on inject)
function render(entries) {
  let s = '';
  for (const e of entries) {
    s += `#file ${e.name} ${e.path} ${e.hash}\n`;
    for (const b of e.blocks) {
      const span = b.start === b.end ? `L${b.start + 1}` : `L${b.start + 1}-${b.end + 1}`;
      s += `@${b.anchor} ${span}\n`;
      for (const L of b.text) s += `> ${L}\n`;
    }
  }
  return s;
}

function parseStore(txt) {
  const byFile = new Map();
  let cur = null, blk = null;
  for (const L of txt.split('\n')) {
    if (L.startsWith('#file ')) {
      const [, name, path, hash] = L.split(' ');
      cur = { name, path, hash, blocks: [] };
      byFile.set(name, cur);
      blk = null;
    } else if (L.startsWith('@') && cur) {
      const m = L.match(/^@(\S+)\s+L(\d+)(?:-(\d+))?$/);
      if (!m) continue;
      blk = { anchor: m[1], start: +m[2] - 1, end: (+(m[3] || m[2])) - 1, text: [] };
      cur.blocks.push(blk);
    } else if (L.startsWith('> ') && blk) {
      blk.text.push(L.slice(2));
    }
  }
  return byFile;
}

function stripSource(src, blocks) {
  const lines = src.split('\n');
  for (const b of [...blocks].sort((a, z) => z.start - a.start)) {
    lines.splice(b.start, b.end - b.start + 1);
  }
  return lines.join('\n');
}

function injectSource(stripped, blocks) {
  const lines = stripped.split('\n');
  for (const b of [...blocks].sort((a, z) => a.start - z.start)) {
    lines.splice(b.start, 0, ...b.text);
  }
  return lines.join('\n');
}

/* ── INJECT mode: read the store, restore source ─────────────────────── */
if (INJECT) {
  if (!existsSync(CMDIR)) { console.error('no brain/cm/ — nothing to inject'); process.exit(1); }
  let files = 0, restored = 0;
  const all = [];
  for (const sub of readdirSync(CMDIR)) {
    const d = join(CMDIR, sub);
    if (statSync(d).isDirectory()) for (const f of readdirSync(d)) if (f.endsWith('.cm')) all.push(join(sub, f));
  }
  for (const f of all) {
    for (const [name, e] of parseStore(readFileSync(join(CMDIR, f), 'utf8'))) {
      if (!existsSync(e.path)) { console.error(`  MISSING ${e.path}`); continue; }
      const out = injectSource(readFileSync(e.path, 'utf8'), e.blocks);
      const ok = sha(out) === e.hash;
      writeFileSync(e.path, out);
      files++; restored += e.blocks.length;
      if (!ok) console.error(`  HASH MISMATCH after inject: ${name} (source changed since extract)`);
    }
  }
  console.log(`injected ${restored} blocks into ${files} files`);
  process.exit(0);
}

/* ── EXTRACT ──────────────────────────────────────────────────────────── */
const shards = new Map();   // one entry PER MODULE — a "why" is always file-scoped
let nBlocks = 0, nBytes = 0, nFloat = 0;
const perFile = [];

for (const p of walk(SRC)) {
  const src = readFileSync(p, 'utf8');
  const blocks = blocksOf(src);
  if (!blocks.length) continue;
  const e = {
    name: basename(p),
    path: p.split('\\').join('/'),
    hash: sha(src),
    blocks,
    src,
  };
  perFile.push(e);
  nBlocks += blocks.length;
  nFloat  += blocks.filter(b => b.anchor.includes('+')).length;
  nBytes  += blocks.reduce((n, b) => n + b.text.join('\n').length, 0);
  shards.set(e.name.replace(/\.js$/, ''), [e]);
}

/* ── VERIFY: strip then inject in memory, compare to original ────────── */
let verified = false;
if (VERIFY || STRIP) {
  let bad = 0;
  for (const e of perFile) {
    const round = injectSource(stripSource(e.src, e.blocks), e.blocks);
    if (sha(round) !== e.hash) { bad++; console.error(`  ROUND-TRIP FAIL ${e.name}`); }
  }
  verified = bad === 0;
  console.log(verified
    ? `round-trip OK: ${perFile.length}/${perFile.length} files byte-identical`
    : `round-trip FAILED on ${bad} file(s)`);
}

/* ── write the store ─────────────────────────────────────────────────── */
mkdirSync(CMDIR, { recursive: true });
// files land in cm/<prefix>/ so no single directory holds hundreds (Acode)
const written = new Set();
let storeChars = 0;
const idx = [];
for (const [mod, entries] of [...shards].sort()) {
  const e = entries[0];
  // pack blocks into parts, none over CAP_TOK
  const parts = [[]];
  let run = 0;
  for (const b of e.blocks) {
    const cost = Math.round((b.text.join('\n').length + b.anchor.length + 12) / CPT);
    if (run + cost > CAP_TOK && parts[parts.length - 1].length) { parts.push([]); run = 0; }
    parts[parts.length - 1].push(b);
    run += cost;
  }
  const many = parts.length > 1;
  parts.forEach((blocks, i) => {
    const suffix = many ? `.${i + 1}` : '';
    const first = blocks[0].anchor, last = blocks[blocks.length - 1].anchor;
    const head = `#part ${i + 1}/${parts.length}  @${first} … @${last}  (${blocks.length} blocks)\n`;
    const body = head + render([{ ...e, blocks }]);
    storeChars += body.length;
    const sub = prefixOf(e.name);
    mkdirSync(join(CMDIR, sub), { recursive: true });
    const rel = `${sub}/${mod}${suffix}.cm`;
    writeFileSync(join(CMDIR, rel), body);
    written.add(rel);
    idx.push(`${rel}|${blocks.length}|${Math.round(body.length / CPT)}|${first}..${last}`);
  });
}
// retire any .cm whose module no longer exists — moved, never removed
const stale = [];
for (const sub of readdirSync(CMDIR)) {
  const dir = join(CMDIR, sub);
  if (!statSync(dir).isDirectory()) continue;
  for (const f of readdirSync(dir)) {
    if (f.endsWith('.cm') && !written.has(`${sub}/${f}`)) stale.push(join(dir, f));
  }
}
retire(stale, 'cm');
const over = idx.filter(r => +r.split('|')[2] > CAP_TOK);
idx.sort();
writeFileSync(join(CMDIR, 'bx_cm_index.list'),
  `# CAP ${CAP_TOK} tok/file. module[.part].cm | blocks | ~tok | anchor range\n` +
  `# open exactly ONE, on "why". ${idx.length} files, ${over.length} over cap\n` +
  idx.join('\n') + '\n');

console.log(`extracted ${nBlocks} blocks (${nFloat} floating) from ${perFile.length} files`);
console.log(`  store: ${shards.size} per-module files, ~${Math.round(storeChars / 3.44)} tok total`);
const costs = idx.map(r => +r.split('|')[2]);
console.log(`  ${idx.length} files, cap ${CAP_TOK}: avg ~${Math.round(costs.reduce((a,b)=>a+b,0)/costs.length)} tok, worst ~${Math.max(...costs)} tok`);
console.log(`  source bytes freed: ${nBytes.toLocaleString()}`);

/* ── STRIP: only with a passing verify in the same run ───────────────── */
if (STRIP) {
  if (!verified) { console.error('REFUSING to strip: round-trip did not pass'); process.exit(1); }
  if (!VERIFY)   { console.error('REFUSING to strip: pass --verify --strip together'); process.exit(1); }
  for (const e of perFile) writeFileSync(e.path, stripSource(e.src, e.blocks));
  console.log(`stripped ${perFile.length} files. reverse with:  node scripts/gen-cm.mjs --inject`);
}
