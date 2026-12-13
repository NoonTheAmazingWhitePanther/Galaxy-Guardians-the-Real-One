#!/usr/bin/env node
/**
 * scripts/check-line-cap.mjs — THE 400-LINE LAW, enforced.
 *
 *   node scripts/check-line-cap.mjs
 *   node scripts/check-line-cap.mjs --mutate
 *   node scripts/check-line-cap.mjs --all      list every file, not just findings
 *
 * ═══ WHY ══════════════════════════════════════════════════════════════════
 *
 * readme_claude.md has said "No unfenced .js over 400 lines in js/" since the
 * law was written, and "The 400-line law has no gate" three lines below it.
 * Both were true when written. Only the second still is: at 1.007
 * js/debug/ai/ai_world.js is 537 lines and carries no fence. It crossed
 * quietly, because a law whose only instrument is a human reading a readme is
 * a law that measures how recently someone read the readme.
 *
 * Hand counts produce wrong numbers; gates produce correct ones.
 *
 * ═══ THE FENCE ════════════════════════════════════════════════════════════
 *
 * The readme named the blocker: the law needs a canonical fence marker before
 * it can be enforced, because some files are over on purpose. This is it:
 *
 *     // @fence <reason, 24 characters or more>
 *
 * In the first 25 lines. Nowhere else, and no other spelling. de_benchmark.js
 * today says "Fenced from the split: slated for recreation, not refactor"
 * inside its @role prose — that is a sentence, not a marker, and this gate
 * does not read sentences. Prose cannot be checked; that is the whole reason
 * the law had no gate.
 *
 * FENCED FILES ARE PRINTED EVERY RUN, always, even when everything is clean.
 * A fence that stops being visible stops being a decision and becomes the
 * shape of the tree.
 *
 * ═══ WHAT IT DOES NOT SEE, AND SAYS SO ════════════════════════════════════
 *
 * A line is not a unit of weight. js/debug/ai/ai_util.js is 107 lines and 17
 * kilobytes — 28 of its lines are over 200 characters. Every line cap in
 * every codebase blesses that file, and this one does too. So it prints a
 * WIDE note for any file averaging over 120 bytes per line. The note is not a
 * failure and must never become one: it exists so the gate states its own
 * blind spot out loud instead of leaving the reader to find it.
 *
 * ═══ ZONES ════════════════════════════════════════════════════════════════
 *
 *   js/        the law. Over cap and unfenced -> FAIL.
 *   scripts/   declared outside the convention by readme_claude.md. Counted
 *              and printed, never failed. Two files are over today.
 *   archive/   not walked. ru_03 — an orphanage is not a codebase.
 *
 * ═══ IT MUST BE ABLE TO FAIL ══════════════════════════════════════════════
 *
 * --mutate runs three named mutations in memory, writing nothing:
 *   M1  pad the largest passing js/ file past the cap        must FAIL
 *   M2  strip the fence from a fenced over-cap file          must FAIL
 *   M3  drop the cap below the largest passing file          must FAIL
 * A mutation that does not fire means the gate is decorative, and the run
 * exits 2 rather than 0 — the W.17 lesson, stated in code instead of in a
 * summary nobody rereads.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));

const CAP        = 400;
const NEAR       = 350;   // approaching. Not a failure, a warning shot.
const WIDE_BYTES = 120;   // mean bytes/line above which a line count lies

const ZONES = [
  { dir: 'js',      cap: CAP, enforce: true,  note: 'the law' },
  { dir: 'scripts', cap: CAP, enforce: false, note: 'outside the convention (readme_claude.md)' },
];

const SKIP  = new Set(['archive', 'node_modules', '.git']);
const EXT   = /\.m?js$/;
const FENCE = /^\s*\/\/\s*@fence\s+(.+)$/;
const FENCE_MIN_REASON = 24;

const MUTATE = process.argv.includes('--mutate');
const ALL    = process.argv.includes('--all');

/* ── reading ────────────────────────────────────────────────────────────── */

function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(join(ROOT, dir), { withFileTypes: true }); }
  catch { return out; }                       // a zone that is not here is not a crash
  for (const e of entries) {
    if (e.name.startsWith('.')) continue;
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(rel, out); }
    else if (EXT.test(e.name)) out.push(rel);
  }
  return out;
}

function measure(rel, srcOverride) {
  const src   = srcOverride ?? readFileSync(join(ROOT, rel), 'utf8');
  const lines = src.split('\n');
  if (lines.length && lines[lines.length - 1] === '') lines.pop();   // trailing \n
  let fence = null, badFence = null;
  for (const l of lines.slice(0, 25)) {
    const m = l.match(FENCE);
    if (!m) continue;
    const reason = m[1].trim();
    if (reason.length < FENCE_MIN_REASON) badFence = reason;
    else fence = reason;
    break;
  }
  return {
    rel,
    lines: lines.length,
    bytes: Buffer.byteLength(src, 'utf8'),
    perLine: lines.length ? Math.round(Buffer.byteLength(src, 'utf8') / lines.length) : 0,
    fence,
    badFence,
  };
}

/* ── judging ────────────────────────────────────────────────────────────── */

function run({ cap = CAP, drop = new Set(), pad = new Map(), silent = false } = {}) {
  const fail = [], over = [], near = [], fenced = [], wide = [];
  let counted = 0;

  for (const zone of ZONES) {
    for (const rel of walk(zone.dir)) {
      let f = measure(rel);
      if (pad.has(rel)) f = { ...f, lines: f.lines + pad.get(rel) };
      if (drop.has(rel)) f = { ...f, fence: null };
      counted++;
      const limit = Math.min(cap, zone.cap);

      if (f.badFence) fail.push({ ...f, why: `@fence reason is ${f.badFence.length} chars, needs ${FENCE_MIN_REASON}` });
      if (f.lines > limit) {
        if (f.fence) fenced.push({ ...f, limit });
        else if (zone.enforce) fail.push({ ...f, limit, why: `${f.lines} lines, cap ${limit}, no @fence` });
        else over.push({ ...f, limit, zone: zone.note });
      } else if (f.lines > NEAR) near.push(f);

      if (f.perLine > WIDE_BYTES) wide.push(f);
    }
  }

  if (!silent) {
    const row = (f, tag) => `  ${tag}  ${String(f.lines).padStart(4)}  ${f.rel}`;
    for (const f of fail)   console.log(row(f, 'FAIL  ') + `\n              ${f.why}`);
    for (const f of over)   console.log(row(f, 'OVER  ') + `\n              ${f.zone}`);
    for (const f of fenced) console.log(row(f, 'FENCED') + `\n              ${f.fence}`);
    for (const f of near)   console.log(row(f, 'NEAR  '));
    for (const f of wide)   console.log(row(f, 'WIDE  ') + `\n              ${f.perLine} bytes/line — a line count does not measure this file`);
    console.log(`\n  counted ${counted}   cap ${cap}   near ${NEAR}`);
    console.log(`  FAIL ${fail.length}   over-but-unenforced ${over.length}   fenced ${fenced.length}   near ${near.length}   wide ${wide.length}`);
  }

  return { fail, over, fenced, near, wide, counted };
}

/* ── mutations ──────────────────────────────────────────────────────────── */

function mutate() {
  const base = run({ silent: true });
  const all  = ZONES.flatMap(z => walk(z.dir)).map(r => measure(r));
  const jsOk = all.filter(f => f.rel.startsWith('js/') && f.lines <= CAP)
                  .sort((a, b) => b.lines - a.lines);
  const results = [];

  // M1 — pad the largest passing js/ file past the cap.
  const m1t = jsOk[0];
  results.push(['M1  pad ' + m1t.rel + ` ${m1t.lines} -> ${CAP + 1}`,
    run({ pad: new Map([[m1t.rel, CAP + 1 - m1t.lines]]), silent: true }).fail.length > base.fail.length]);

  // M2 — strip the fence from a fenced over-cap file.
  const m2t = base.fenced.find(f => f.rel.startsWith('js/'));
  results.push([m2t ? 'M2  strip @fence from ' + m2t.rel : 'M2  SKIPPED — no fenced js/ file exists yet',
    m2t ? run({ drop: new Set([m2t.rel]), silent: true }).fail.length > base.fail.length : null]);

  // M3 — drop the cap below the largest passing file.
  results.push([`M3  cap ${CAP} -> ${m1t.lines - 1}`,
    run({ cap: m1t.lines - 1, silent: true }).fail.length > base.fail.length]);

  console.log('\n  MUTATIONS');
  let inert = 0;
  for (const [name, fired] of results) {
    if (fired === null) { console.log(`    ....  ${name}`); continue; }
    if (!fired) inert++;
    console.log(`    ${fired ? 'FIRED' : 'INERT'}  ${name}`);
  }
  if (inert) {
    console.log(`\n  ${inert} INERT MUTATION(S). This gate is decorative until they fire.`);
    process.exit(2);
  }
  console.log('\n  all live mutations fired.');
}

/* ── main ───────────────────────────────────────────────────────────────── */

console.log(`\n  check-line-cap — the 400-line law\n`);
const r = run();
if (MUTATE) mutate();
if (ALL) {
  console.log('\n  EVERY FILE, longest first');
  for (const f of ZONES.flatMap(z => walk(z.dir)).map(x => measure(x)).sort((a, b) => b.lines - a.lines)) {
    console.log(`    ${String(f.lines).padStart(4)}  ${f.rel}`);
  }
}
process.exit(r.fail.length ? 1 : 0);
