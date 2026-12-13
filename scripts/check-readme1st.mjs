#!/usr/bin/env node
// check-readme1st.mjs — THE FIRST FILE READ IS THE LAST ONE ANYONE CHECKS.
//
// readme1st.md boots the session. If it is stale, everything downstream is
// answered from a wrong map and nothing looks different. `check-knowledge.mjs`
// proves the bundle is present and stamped; this proves the boot file's machine
// regions actually derive from their producers instead of merely resembling them.
//
// ru_06 — THE CHECK MUST NOT SHARE THE BUG. This does not ask the generator
// whether the generator ran. It recomputes the stamp from co_version.js, the
// open count from todo_claude.md and the seal from the rows on disk, and
// compares. A file hand-typed to look generated fails here.
//
//   node scripts/check-readme1st.mjs
//   node scripts/check-readme1st.mjs --mutate    prove the gate can fail
//
// Consecutive clean runs at 1.004: 3.  Mutations fired: 5 of 5.

import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const ROOT   = process.cwd();
const FILE   = join(ROOT, 'readme1st.md');
const ROUTER = join(ROOT, 'brain/bx_router.md');
const TODO   = join(ROOT, 'todo_claude.md');
const MUT    = process.argv.includes('--mutate');

const ok = [], bad = [], notes = [];

if (!existsSync(FILE)) { console.log('  FAIL  readme1st.md absent — the bundle has no boot file'); process.exit(1); }
let text = readFileSync(FILE, 'utf8');

/* MUTATIONS. Named, realistic, and each one is a thing that has actually
 * happened to a hand-carried file in this repo. A gate whose mutations go inert
 * after a rename is W.17 and is worthless. */
if (MUT) {
  const which = Number(process.argv[process.argv.indexOf('--mutate') + 1] || 1);
  const M = {
    1: ['stale stamp',   t => t.replace(/#version \d\.\d{3}/, '#version 1.002')],
    2: ['stale ordinal', t => t.replace(/#ordinal \d+/, '#ordinal 41002')],
    // W.17 CAUGHT AT WRITE TIME. The first form of this mutation was
    // t.replace(/^1\. .*$/m, ...) and it hit "1. This file." in THE ORDER prose
    // — twenty lines above the region it meant to corrupt — so the gate passed a
    // mutation and reported clean. An inert mutation is a gate that has never
    // been shown to fail. It must edit inside the sentinel or it proves nothing.
    3: ['open drift',    t => { const a = t.indexOf('<!--gen:open-->'), b = t.indexOf('<!--/gen:open-->');
                                return t.slice(0, a) + t.slice(a, b).replace(/^1\. .*$/m, '1. **Something nobody put in the todo.**') + t.slice(b); }],
    4: ['row rewritten', t => t.replace(/^\| (\d{4}-\d\d-\d\d) \|/m, '| 2020-01-01 |')],
    5: ['read order',    t => t.replace(/2 brain\/bx_router\.md/, '2 tree.txt')],
    6: ['carry drifts',  t => t.replace(/\*\*Item \d+\*\*/, '**Item 4**')],
    7: ['carry fresh lie',t => t.replace(/\*\*UNVERIFIED[^*]*\*\*/, '**REAL — opened at 41004, current is 41004.**')],
  }[which];
  if (!M) { console.log('  --mutate 1..7'); process.exit(2); }
  text = M[1](text);
  notes.push(`MUTATION ${which} applied: ${M[0]} — this run MUST fail`);
}

/* ── 1. the stamp is recomputed, never trusted ─────────────────────────── */
const vsrc   = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
const num    = (k) => Number((vsrc.match(new RegExp(`${k}\\s*=\\s*(\\d+)`)) || [])[1]);
const era    = num('VERSION_ERA'), major = num('VERSION_MAJOR');
const serial = num('VERSION_SERIAL'), pad = num('VERSION_PAD');
const VER    = `${major}.${String(serial).padStart(pad, '0')}`;
const ORD    = era * 10 ** (pad + 1) + major * 10 ** pad + serial;

const stampVer = (text.match(/#version\s+(\S+)/) || [])[1];
const stampOrd = Number((text.match(/#ordinal\s+(\d+)/) || [])[1]);
if (stampVer !== VER) bad.push(`stamp reads ${stampVer || '(none)'}, co_version.js says ${VER} — the boot file is stale`);
else ok.push(`stamp agrees with co_version.js: ${VER}`);
if (stampOrd !== ORD) bad.push(`ordinal reads ${stampOrd || '(none)'}, derived is ${ORD}`);
else ok.push(`ordinal agrees: ${ORD}`);

/* ── 2. sentinels present and non-empty ────────────────────────────────── */
for (const tag of ['stamp', 'carry', 'open', 'ledger']) {
  const a = text.indexOf(`<!--gen:${tag}-->`), b = text.indexOf(`<!--/gen:${tag}-->`);
  if (a < 0 || b < 0) { bad.push(`region <!--gen:${tag}--> missing — the generator cannot write this file`); continue; }
  if (!text.slice(a, b).replace(`<!--gen:${tag}-->`, '').trim()) bad.push(`region ${tag} is empty — generator never ran`);
}
if (!bad.length) ok.push('all four machine regions present and filled');

/* ── 3. OPEN mirrors the todo. one producer, or it is a second backlog ─── */
if (existsSync(TODO)) {
  const sec = readFileSync(TODO, 'utf8').split(/^##\s+Next, in order\s*$/m)[1] || '';
  const want = [...(sec.split(/^##\s/m)[0] || '').matchAll(/^\d+\.\s+(.+(?:\n\s{3,}.+)*)/gm)]
    .map(m => m[1].replace(/\s*\n\s+/g, ' ').trim());
  const openBlock = text.slice(text.indexOf('<!--gen:open-->'), text.indexOf('<!--/gen:open-->'));
  const got = [...openBlock.matchAll(/^\d+\.\s+(.+)$/gm)].map(m => m[1].trim());
  const declared = Number((text.match(/#COUNTS\s+open\s+(\d+)/) || [])[1]);
  if (got.length !== want.length) bad.push(`OPEN holds ${got.length} item(s), todo_claude.md holds ${want.length}`);
  else if (want.some((w, i) => w !== got[i])) bad.push(`OPEN item ${want.findIndex((w, i) => w !== got[i]) + 1} does not match todo_claude.md — two backlogs, one wrong`);
  else ok.push(`OPEN mirrors todo_claude.md exactly (${want.length} item${want.length === 1 ? '' : 's'})`);
  if (declared !== got.length) bad.push(`#COUNTS says open ${declared}, the block holds ${got.length}`);
} else notes.push('todo_claude.md absent — OPEN unverifiable');

/* ── 3b. THE CARRY IS RECOMPUTED FROM todo_claude.md, NOT BELIEVED ──────
 * The carry is the one hand-set fact in the bundle, so it is the one most able
 * to drift: the todo's order changes, the carry keeps pointing at index 1, and
 * the session starts fixing something nobody picked. And the freshness verdict
 * is a CLAIM about whether a docs folder was opened — a claim that, left
 * unchecked, always resolves in the direction that lets work proceed. */
if (existsSync(TODO)) {
  const todoText = readFileSync(TODO, 'utf8');
  const m = todoText.match(/#CARRY\s+item\s+(\d+)\s*·\s*docs\s+(\S+)\s*·\s*shards\s+(\S+)\s*·\s*opened\s+([^\s`]+)/);
  const block = text.slice(text.indexOf('<!--gen:carry-->'), text.indexOf('<!--/gen:carry-->'));
  if (!m) {
    if (/\*\*Item \d+\*\*/.test(block)) bad.push('CARRY names an item but todo_claude.md has no #CARRY line — the boot file is carrying something nobody picked');
    else notes.push('no carry set — nothing is picked');
  } else {
    const [, item, docs, shards, opened] = m;
    const shown = (block.match(/\*\*Item (\d+)\*\*/) || [])[1];
    if (shown !== item) bad.push(`CARRY shows item ${shown || '(none)'}, todo_claude.md picked item ${item}`);
    else ok.push(`CARRY mirrors the #CARRY line: item ${item}`);

    if (!block.includes(docs)) bad.push(`CARRY does not carry the docs pointer ${docs}`);
    for (const p of shards.split(',').map(x => x.trim()).filter(Boolean)) {
      if (!block.includes('bx_fn_' + p + '.list')) bad.push(`CARRY names shard ${p} in the todo but does not load it`);
      const mapPath = join(ROOT, 'brain/bx_map.list');
      if (existsSync(mapPath) && !new RegExp('^' + p + '\\|', 'm').test(readFileSync(mapPath, 'utf8')))
        bad.push(`carry shard "${p}" is not a prefix in bx_map.list — it resolves to no folder`);
    }
    const op = Number(opened);
    const real = /\*\*REAL/.test(block);
    const shouldBeReal = Number.isFinite(op) && op >= ORD - 1;
    if (real !== shouldBeReal) bad.push(`CARRY freshness reads ${real ? 'REAL' : 'UNVERIFIED'}; opened ${opened} against ordinal ${ORD} says ${shouldBeReal ? 'REAL' : 'UNVERIFIED'}`);
    else ok.push(`CARRY freshness verdict agrees with opened ${opened} at ordinal ${ORD}`);
  }
}

/* ── 4. the ledger seal. append-only is a rule until something checks it ─ */
const rows = text.slice(text.indexOf('<!--gen:ledger-->'), text.indexOf('<!--/gen:ledger-->'))
  .split('\n').filter(L => L.startsWith('| 2'));
const declaredSeal = (text.match(/#seal\s+([0-9a-f]{12})/) || [])[1];
const realSeal = createHash('sha1').update(rows.join('\n')).digest('hex').slice(0, 12);
if (!declaredSeal) bad.push('no #seal in the stamp — the ledger cannot be shown to be append-only');
else if (declaredSeal !== realSeal) bad.push(`seal ${declaredSeal} does not cover the ${rows.length} row(s) on disk (${realSeal}) — a row was rewritten by hand`);
else ok.push(`ledger seal covers all ${rows.length} row(s) — no row rewritten`);

const KIND = new Set(['NEW', 'EDIT', 'GONE', 'NONE', 'SEED']);
let shape = 0;
for (const L of rows) {
  const c = L.split('|').map(s => s.trim());
  if (c.length !== 8) { bad.push(`ledger row has ${c.length - 2} columns, expected 6: ${L.slice(0, 60)}`); shape++; continue; }
  if (!KIND.has(c[3])) { bad.push(`ledger row kind "${c[3]}" is not one of ${[...KIND].join('/')}`); shape++; }
  if (!/^\d{4}-\d\d-\d\d$/.test(c[1])) { bad.push(`ledger row date "${c[1]}" is not ISO`); shape++; }
  if (Number(c[2]) > ORD) { bad.push(`ledger row claims ordinal ${c[2]}, ahead of the repo's ${ORD}`); shape++; }
}
if (!shape && rows.length) ok.push(`all ${rows.length} ledger row(s) machine-shaped: date|ord|kind|pre|pointer|edit`);

/* ── 5. the reading order is stated in both files or it is not an order ── */
const readLine = (text.match(/#READ\s+(.+)/) || [])[1] || '';
if (!/1 readme1st\.md.*2 brain\/bx_router\.md/.test(readLine)) bad.push(`#READ does not declare readme1st first, bx_router second — it reads: ${readLine.trim() || '(absent)'}`);
else ok.push('#READ declares the order: readme1st, then bx_router');

if (existsSync(ROUTER)) {
  const head = readFileSync(ROUTER, 'utf8').split('\n').slice(0, 6).join('\n');
  if (/READ THIS FIRST/i.test(head)) bad.push('brain/bx_router.md still says READ THIS FIRST — two files claim first and one of them is lying');
  else if (!/readme1st/i.test(head)) bad.push('brain/bx_router.md header does not name readme1st — a reader who opens the router first is never sent back');
  else ok.push('bx_router.md header defers to readme1st and claims second');
} else bad.push('brain/bx_router.md absent');

for (const m of ok)    console.log('  PASS  ' + m);
for (const m of bad)   console.log('  FAIL  ' + m);
for (const m of notes) console.log('  NOTE  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
