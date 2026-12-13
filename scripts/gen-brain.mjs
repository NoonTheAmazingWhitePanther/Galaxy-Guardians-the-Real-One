#!/usr/bin/env node
/**
 * scripts/gen-brain.mjs — Galaxy Guardians BRAIN generator.
 *
 * The brain is the index layer an AI reader loads instead of searching source.
 * Three tiers, by cost:
 *
 *   brain/bx_map.list      ~300 tok   ALWAYS loaded. prefix -> shard -> cost, + drift.
 *   brain/bx_files.list      ~3k tok  ALWAYS loaded. one line per module: role + hash.
 *   brain/fn/bx_fn_<p>.list  ~1k ea   ONE opened per task. symbols by prefix shard.
 *   brain/bx_anchors.list             flat anchor list. feeds MsProbe + the stamper.
 *
 * Shard key is the 2-char module prefix (re_, de_, co_ ...), NOT the first letter:
 * the prefix IS the namespace. A shard over BUDGET_TOK splits alphabetically
 * (de_a-l / de_m-z) — derived from a byte budget, not from a count (rules §41).
 *
 * Reads source. Writes only under brain/. Never modifies js/.
 *
 * Run from the repo root:   node scripts/gen-brain.mjs
 *   --check   parse + report, write nothing (use before trusting a big diff)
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

const ROOT       = process.cwd();
const SRC        = 'js';
const OUTDIR     = 'brain';
const FNDIR      = join(OUTDIR, 'fn');
const ANDIR      = join(OUTDIR, 'an');
const FIDIR      = join(OUTDIR, 'fi');
const RODIR      = join(OUTDIR, 'ro');
const BUDGET_TOK = 4000;          // shard splits above this
/* ONE RATIO CANNOT COVER THREE FILE KINDS.
 * Measured with the real BPE tokenizer over this repo, 2026-07-31:
 *     brain/*.list  2.283 chars/token   (pipes and short idents tokenize DENSE)
 *     js/           3.361
 *     docs/         3.422
 * The old flat 3.44 was fine for prose and wrong for the one thing this file
 * actually measures: its own .list output. At 3.44 a shard reports 66% of its
 * true cost \u2014 a 34% under-report, and under-reporting is the direction that
 * makes a context window overflow without warning. Estimate HIGH or measure.
 */
const CPT = { list: 2.28, code: 3.36, doc: 3.42 };
const DRY        = process.argv.includes('--check');

const KW = new Set(['if','for','while','switch','catch','function','return','else',
  'do','try','finally','with','await','typeof','new','delete','void','yield','case',
  'constructor','super','this','get','set','of','in']);

const tok = (s, kind = 'list') => Math.round(s.length / (CPT[kind] || CPT.list));

/* ── walk ─────────────────────────────────────────────────────────────── */
function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries.sort()) {
    if (name.startsWith('.') || name === 'node_modules') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.js')) out.push(p);
  }
  return out;
}

/* ── parse one module ─────────────────────────────────────────────────── */
const RE_FN     = /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/;
const RE_CLASS  = /^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/;
const RE_ARROW  = /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/;
const RE_FNEXPR = /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?function/;
const RE_METHOD = /^\s{2,}(?:static\s+)?(?:async\s+)?(?:get\s+|set\s+)?\*?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/;
const RE_OBJFN  = /^\s{2,}([A-Za-z_$][\w$]*)\s*:\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>)/;
const RE_ROLE   = /^\s*\/\/\s*@role:\s*(.+?)\s*$/;
const RE_KEEP   = /^\s*\/\/!\s*(.+?)\s*$/;
const RE_STAMP  = /^\s*\/\/~\s*(.+?)\s*$/;

function parse(src) {
  const lines = src.split('\n');
  const syms = [], keeps = [], stamps = [], exports = [];
  let role = null;

  for (let i = 0; i < lines.length; i++) {
    const L = lines[i];
    const n = i + 1;

    if (role === null && i < 8) {
      const r = L.match(RE_ROLE);
      if (r) { role = r[1]; continue; }
    }
    const k = L.match(RE_KEEP);   if (k) { keeps.push({ line: n, text: k[1] }); continue; }
    const s = L.match(RE_STAMP);  if (s) { stamps.push({ line: n, text: s[1] }); continue; }

    const t = L.trim();
    if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) continue;

    // EXPORTS — folded in from wi_code-index.md (O.4: one home per concern).
    // wi_ carried path + exports; bx_files carried hash + role. Neither was a
    // superset, so two files answered "what modules exist" on two schedules.
    // They are one file now and wi_ is archived.
    if (t.startsWith('export')) {
      let m;
      if ((m = t.match(/^export\s+default\b/)))                       exports.push('default');
      else if ((m = t.match(/^export\s*\{([^}]*)\}/)))
        for (const piece of m[1].split(','))
          { const n = piece.trim().split(/\s+as\s+/).pop().trim(); if (n) exports.push(n); }
      else if ((m = t.match(/^export\s+(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/))) exports.push(m[1]);
      else if ((m = t.match(/^export\s+class\s+([A-Za-z_$][\w$]*)/)))                        exports.push(m[1]);
      else if ((m = t.match(/^export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)/)))             exports.push(m[1]);
    }

    let m, kind = null, name = null;
    if      ((m = L.match(RE_FN)))     { kind = 'f'; name = m[1]; }
    else if ((m = L.match(RE_CLASS)))  { kind = 'c'; name = m[1]; }
    else if ((m = L.match(RE_ARROW)))  { kind = 'f'; name = m[1]; }
    else if ((m = L.match(RE_FNEXPR))) { kind = 'f'; name = m[1]; }
    else if ((m = L.match(RE_METHOD))) { kind = 'm'; name = m[1]; }
    else if ((m = L.match(RE_OBJFN)))  { kind = 'm'; name = m[1]; }
    if (name && !KW.has(name)) syms.push({ kind, name, line: n });
  }
  return { syms, keeps, stamps, role, exports: [...new Set(exports)], lines: lines.length };
}

/* ── shard key ────────────────────────────────────────────────────────── */
function prefixOf(file) {
  const b = basename(file);
  const m = b.match(/^([a-z]{2})_/);
  return m ? m[1] : 'misc';
}

/* ── collect ──────────────────────────────────────────────────────────── */
const files = walk(SRC);
const mods = [];
for (const p of files) {
  const raw  = readFileSync(p, 'utf8');
  const info = parse(raw);
  mods.push({
    path: relative(ROOT, p).split('\\').join('/'),
    name: basename(p),
    dir : relative(ROOT, p).split('\\').join('/').replace(/\/[^/]*$/, '') + '/',
    pfx : prefixOf(p),
    hash: createHash('sha1').update(raw).digest('hex').slice(0, 4),
    ...info,
  });
}

/* group by prefix, split any group over BUDGET_TOK */
const groups = new Map();
for (const m of mods) {
  if (!groups.has(m.pfx)) groups.set(m.pfx, []);
  groups.get(m.pfx).push(m);
}

function fnBody(list) {
  const byDir = new Map();
  for (const m of list) {
    if (!byDir.has(m.dir)) byDir.set(m.dir, []);
    byDir.get(m.dir).push(m);
  }
  let out = '';
  for (const [dir, ms] of [...byDir].sort()) {
    out += `#root ${dir}\n`;
    for (const m of ms.sort((a, b) => a.name.localeCompare(b.name))) {
      const syms = m.syms.map(s => `${s.line}:${s.name}`).join(' ');
      out += `${m.name} ${syms}\n`;
    }
  }
  return out;
}

const shards = [];
for (const [pfx, list] of [...groups].sort()) {
  list.sort((a, b) => a.name.localeCompare(b.name));
  const whole = fnBody(list);
  if (tok(whole) <= BUDGET_TOK || list.length < 2) {
    shards.push({ key: pfx, mods: list, body: whole });
    continue;
  }
  const half = Math.ceil(list.length / 2);
  const parts = [list.slice(0, half), list.slice(half)];
  for (const part of parts) {
    const a = part[0].name.replace(/^[a-z]{2}_/, '')[0] || 'a';
    const z = part[part.length - 1].name.replace(/^[a-z]{2}_/, '')[0] || 'z';
    shards.push({ key: `${pfx}_${a}-${z}`, mods: part, body: fnBody(part) });
  }
}

/* ── drift vs previous run ────────────────────────────────────────────── */
const prevPath = join(OUTDIR, 'bx_files.list');
const prev = new Map();
let prevStamp = null;

/* → gen-brain.md#drift
 * B16 moved the rows to fi/, so the previous hashes are no longer in the file
 * this loop used to read. IT MUST READ THE SHARDS TOO OR EVERY MODULE COMES
 * BACK NEW. That is not hypothetical: the shipped 1.007 bx_files.list is FIVE
 * columns, and the discriminator below accepts 6 or 4 — so it already matched
 * neither, already emptied `prev`, and #DRIFT has already been reporting 499
 * modules as new while reading as a normal line of a normal generated file.
 * A drift line that cannot say what drifted is the quietest failure here.
 */
/* → gen-brain.md#drift-once
 * fi/ IS THIS SCRIPT'S OWN OUTPUT. Reading it back as "previous" is only true
 * on the FIRST run of an artifact; on every run after, prev is what this run
 * just wrote and drift comes back 0/0/0 while ten new modules sit in the tree.
 * gen-readme1st.mjs already refuses to run after gen-brain for exactly this
 * reason, one tier up — a generated file read as evidence about the state
 * before it was generated.
 *
 * It is read anyway, because after B16 the hashes live nowhere else. The guard
 * is that a #DRIFT line is only trustworthy from the first gen-brain of an
 * artifact, and the close order (brain LAST, once) is what makes that true. */
const prevLines = [];
if (existsSync(prevPath)) prevLines.push(...readFileSync(prevPath, 'utf8').split('\n'));
if (existsSync(FIDIR)) {
  for (const f of readdirSync(FIDIR).filter(f => /^bx_fi_.*\.list$/.test(f))) {
    prevLines.push(...readFileSync(join(FIDIR, f), 'utf8').split('\n'));
  }
}
{
  for (const L of prevLines) {
    if (L.startsWith('#date ')) { prevStamp ??= L.slice(6).trim().split('  ')[0]; continue; }
    if (!L || L.startsWith('#')) continue;
    const c = L.split('|');
    if (c.length === 5 && /\.js$/.test(c[0])) { prev.set(c[0], c[3]); continue; }  // B16 shard row
    // Discriminate by COLUMN COUNT, not by ">= 4": the pre-GG436 row was
    // module|lines|hash|role — also four columns, whose c[3] is the ROLE. Reading
    // it as a hash reported all 148 modules changed on the format bump.
    if (c.length >= 6) prev.set(c[0], c[3]);          // module|path|lines|HASH|exports|role
    else if (c.length === 4) prev.set(c[0], c[2]);    // module|lines|HASH|role
  }
}
const now = new Set(mods.map(m => m.name));
const added   = mods.filter(m => !prev.has(m.name)).map(m => m.name);
const changed = mods.filter(m => prev.has(m.name) && prev.get(m.name) !== m.hash).map(m => m.name);
const deleted = [...prev.keys()].filter(n => !now.has(n));

/* ── emit ─────────────────────────────────────────────────────────────── */
const today = new Date().toISOString().slice(0, 10);

// → gen-brain.md#version
// Read from co_version.js, the one source of truth. Never from a filename, never
// from a zip stamp — those are labels somebody typed, and this is the number the
// knowledge bundle is held to by check-knowledge.mjs.
const _v = readFileSync(join(ROOT, 'js/core/co_version.js'), 'utf8');
const _n = (k) => Number((_v.match(new RegExp(k + '\\s*=\\s*(\\d+)')) || [])[1]);
const VERSION_STRING = `${_n('VERSION_MAJOR')}.${String(_n('VERSION_SERIAL')).padStart(_n('VERSION_PAD'), '0')}`;
const totalSyms   = mods.reduce((n, m) => n + m.syms.length, 0);
const totalStamps = mods.reduce((n, m) => n + m.stamps.length, 0);
const totalKeeps  = mods.reduce((n, m) => n + m.keeps.length, 0);
const noRole      = mods.filter(m => !m.role).map(m => m.name);

// → gen-brain.md#stamp
// #date says WHEN, never WHICH BUILD. These files ship in the knowledge zip and
// the zip is the boot file, so a listing from another version would boot a
// session with a wrong map of a repo that moved. The version goes in the header.
/* ── B16 — bx_files.list STOPS BEING THE PAYLOAD ───────────────────────────
 * check-budget: 43,242 tok against a 14,500 budget, over by 28,742, and the
 * single largest line item in a boot tier that is itself 72,677 against a
 * 35,478 ceiling. Roles had already been cut to ondemand/bx_ro_<pfx>.list and
 * it was still triple budget, because THE ROLES WERE NEVER THE BULK — 499
 * rows of pipe-delimited identifiers are. 31,471 bytes cost 43,242 tokens:
 * 0.73 bytes per token, because every `|`, every hash and every camelCase
 * export splits. THE FORMAT IS THE COST, NOT THE CONTENT.
 *
 * So bx_files shards by the SAME key as fn/, an/ and ondemand/bx_ro_, and
 * becomes an index to itself. This is B15 applied a second time to the file
 * B15 was measured against. One producer, one shape, four consumers.
 *
 * A session opens the ONE prefix it is working in. Nothing needs 499 rows to
 * edit one module, and nothing ever did.
 */
const fileShards = shards.map(sh => {
  let body = `#date ${today}  #version ${VERSION_STRING}  #shard ${sh.key}\n`;
  body += `# module | path | lines | hash | exports        ROLE IS NOT HERE:\n`;
  body += `# roles live in ondemand/bx_ro_${sh.key.split('_')[0]}.list\n`;
  for (const m of sh.mods.sort((a, b) => a.name.localeCompare(b.name))) {
    body += `${m.name}|${m.dir}|${m.lines}|${m.hash}|${m.exports.join(',') || '-'}\n`;
  }
  return { key: sh.key, body, count: sh.mods.length };
}).filter(sh => sh.count > 0);

/* → gen-brain.md#roles
 * B16 CUT THE ROLE COLUMN AND ALMOST CUT THE ROLES.
 *
 * The role prose used to ride in bx_files.list's sixth column, and
 * gen-knowledge.mjs re-sharded it into ondemand/bx_ro_<prefix>.list on its way
 * into the bundle. Dropping the column to shard bx_files meant gen-knowledge
 * had nothing to shard: the bundle came out with ONE on-demand file instead of
 * seventy, and every @role in the engine stopped being reachable from the
 * knowledge zip.
 *
 * Nothing errored. gen-knowledge read a five-column row, took the `< 6` branch
 * that exists for header lines, and reported a clean write.
 *
 * So the roles shard HERE, from the one producer that has them (ru_08).
 * gen-knowledge now copies ro/ instead of reconstructing it, which is the
 * arrangement that should have existed before B16 and did not. */
const roleShards = shards.map(sh => {
  let body = `#date ${today}  #version ${VERSION_STRING}  #shard ${sh.key}\n`;
  body += `# module | role\n`;
  const rows = sh.mods.filter(m => m.role);
  for (const m of rows.sort((a, b) => a.name.localeCompare(b.name))) {
    body += `${m.name}|${m.role}\n`;
  }
  return { key: sh.key, body, count: rows.length };
}).filter(sh => sh.count > 0);

let filesOut = `#date ${today}  #version ${VERSION_STRING}  #INDEX ONLY — the rows live in fi/\n`;
filesOut += `# shard | file | modules | ~tok | folders\n`;
for (const sh of fileShards) {
  const dirs = [...new Set(shards.find(s => s.key === sh.key).mods.map(m => m.dir))].join(' ');
  filesOut += `${sh.key}|fi/bx_fi_${sh.key}.list|${sh.count}|${tok(sh.body)}|${dirs}\n`;
}
filesOut += `#\n# open ONE shard, chosen by module prefix. never open them all.\n`;
filesOut += `# roles: ro/bx_ro_<prefix>.list (ondemand/ in the bundle)   symbols: an/   bodies: fn/\n`;

/* \u2500\u2500 B15 \u2014 THE SECOND COPY IS HOW ONE THING BECOMES TWO (\u00a743) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
 * bx_anchors.list was flat: 2,230 lines, ~57k tokens, 15x the file this repo
 * archived for being too big, and it crashes the app when opened as a chat
 * file. fn/ solved exactly this problem with prefix shards and was left
 * unapplied here. So anchors shard the SAME way, by the SAME key, and
 * bx_anchors.list stops being the payload and becomes the index to it.
 * Nothing reads it programmatically \u2014 MsProbe and the stamper address by
 * anchor STRING, not by this file \u2014 so the split costs nothing.
 */
const anchorShards = shards.map(sh => {
  let body = `#date ${today}  #shard ${sh.key}\n# anchor | file:line | kind\n`;
  let n = 0;
  for (const m of sh.mods) {
    for (const s of m.syms) { body += `${m.name}@${s.name}|${m.path}:${s.line}|${s.kind}\n`; n++; }
  }
  return { key: sh.key, body, count: n };
}).filter(sh => sh.count > 0);

let anchorsOut = `#date ${today}  #version ${VERSION_STRING}  #INDEX ONLY \u2014 the anchors live in an/\n`;
anchorsOut += `# shard | file | anchors | ~tok\n`;
for (const sh of anchorShards) {
  anchorsOut += `${sh.key}|an/bx_an_${sh.key}.list|${sh.count}|${tok(sh.body)}\n`;
}
anchorsOut += `#\n# open ONE shard, chosen by module prefix. never open them all.\n`;

let mapOut = '';
mapOut += `#BRAIN ${today}  #version ${VERSION_STRING}  modules ${mods.length}  symbols ${totalSyms}\n`;
const CAP2=12;
const cap2=(a)=>a.length<=CAP2?a.join(' '):a.slice(0,CAP2).join(' ')+` \u2026+${a.length-CAP2} more`;
mapOut += `#DRIFT since ${prevStamp || 'first run'}: ${changed.length} changed, ${added.length} new, ${deleted.length} deleted\n`;

const CAP = 12;
const capped = (arr) => arr.length <= CAP
  ? arr.join(' ')
  : arr.slice(0, CAP).join(' ') + ` …+${arr.length - CAP} more`;
if (changed.length) mapOut += `#CHANGED ${cap2(changed)}\n`;
if (added.length)   mapOut += `#NEW ${cap2(added)}\n`;
if (deleted.length) mapOut += `#GONE ${cap2(deleted)}\n`;
mapOut += `#ROLE missing on ${noRole.length} modules${noRole.length ? ': ' + cap2(noRole) : ''}\n`;
mapOut += `#MARKS //! ${totalKeeps}   //~ ${totalStamps}\n`;
mapOut += `#\n# prefix | shard | modules | syms | ~tok | folders\n`;
for (const sh of shards) {
  const dirs = [...new Set(sh.mods.map(m => m.dir))].join(' ');
  const sy = sh.mods.reduce((n, m) => n + m.syms.length, 0);
  mapOut += `${sh.key}|fn/bx_fn_${sh.key}.list|${sh.mods.length}|${sy}|${tok(sh.body)}|${dirs}\n`;
}
mapOut += `#\n# READ ORDER: bx_map.list -> bx_files.list -> ONE fn shard -> the module.\n`;
mapOut += `# cm/ holds moved comments (open on "why"). ms/ holds MsProbe by anchor (open on "cost").\n`;

if (DRY) {
  console.log(mapOut);
  console.log(`-- --check: nothing written. bx_files ~${tok(filesOut)} tok, anchors ~${tok(anchorsOut)} tok`);
} else {
  mkdirSync(FNDIR, { recursive: true });
  const keep = new Set(shards.map(sh => `bx_fn_${sh.key}.list`));
  retire(readdirSync(FNDIR).filter(f => /^bx_fn_.*\.list$/.test(f) && !keep.has(f))
                            .map(f => join(FNDIR, f)), 'fn');
  writeFileSync(join(OUTDIR, 'bx_map.list'), mapOut);
  writeFileSync(join(OUTDIR, 'bx_files.list'), filesOut);
  mkdirSync(FIDIR, { recursive: true });
  const keepFi = new Set(fileShards.map(sh => `bx_fi_${sh.key}.list`));
  retire(readdirSync(FIDIR).filter(f => /^bx_fi_.*\.list$/.test(f) && !keepFi.has(f))
                           .map(f => join(FIDIR, f)), 'fi');
  for (const sh of fileShards) writeFileSync(join(FIDIR, `bx_fi_${sh.key}.list`), sh.body);
  mkdirSync(RODIR, { recursive: true });
  const keepRo = new Set(roleShards.map(sh => `bx_ro_${sh.key}.list`));
  retire(readdirSync(RODIR).filter(f => /^bx_ro_.*\.list$/.test(f) && !keepRo.has(f))
                           .map(f => join(RODIR, f)), 'ro');
  for (const sh of roleShards) writeFileSync(join(RODIR, `bx_ro_${sh.key}.list`), sh.body);
  mkdirSync(ANDIR, { recursive: true });
  const keepAn = new Set(anchorShards.map(sh => `bx_an_${sh.key}.list`));
  retire(readdirSync(ANDIR).filter(f => /^bx_an_.*\.list$/.test(f) && !keepAn.has(f))
                           .map(f => join(ANDIR, f)), 'an');
  writeFileSync(join(OUTDIR, 'bx_anchors.list'), anchorsOut);
  for (const sh of anchorShards) writeFileSync(join(ANDIR, `bx_an_${sh.key}.list`), sh.body);
  for (const sh of shards) writeFileSync(join(FNDIR, `bx_fn_${sh.key}.list`), sh.body);
  console.log(`brain written: ${mods.length} modules, ${totalSyms} symbols, ${shards.length} shards`);
  console.log(`  bx_map      ~${tok(mapOut)} tok`);
  console.log(`  ro/ roles   ${roleShards.length} shard(s), ${roleShards.reduce((n,s2)=>n+s2.count,0)} role(s)`);
  console.log(`  bx_files    ~${tok(filesOut)} tok  (now carries path + exports; wi_code-index folded in)`);
  console.log(`  fn/ total   ~${shards.reduce((n, s) => n + tok(s.body), 0)} tok`);
  console.log(`  anchors     index ~${tok(anchorsOut)} tok  +  an/ ${anchorShards.length} shard(s) ~${anchorShards.reduce((n, s) => n + tok(s.body), 0)} tok total`);
  console.log(`              largest an/ shard ~${Math.max(...anchorShards.map(s => tok(s.body)))} tok  (was one flat file)`);
  console.log(`  drift: ${changed.length} changed, ${added.length} new, ${deleted.length} deleted`);
  if (noRole.length) console.log(`  @role missing on ${noRole.length} modules`);
}
