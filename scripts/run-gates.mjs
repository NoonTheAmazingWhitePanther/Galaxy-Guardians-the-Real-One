#!/usr/bin/env node
/**
 * scripts/run-gates.mjs — RUN THEM ALL, AND TELL CRASH FROM FINDING.
 *
 *   node scripts/run-gates.mjs              every check-*.mjs
 *   node scripts/run-gates.mjs --crash      only the ones that died
 *   node scripts/run-gates.mjs --fail       only the ones with findings
 *   node scripts/run-gates.mjs --quiet      tallies only
 *   node scripts/run-gates.mjs --mutate
 *
 * ═══ WHY ══════════════════════════════════════════════════════════════════
 *
 * 72 gates exist. 9 were registered in package.json. The other 63 were
 * invisible to anyone who had not grepped the folder, and 28 of them had
 * findings nobody had read.
 *
 * A LIST ROTS, A REGISTRY DOES NOT (nr_01 O.5). This file names no gate. It
 * discovers them, so a gate written on Tuesday is running on Tuesday and
 * cannot be forgotten into the tree.
 *
 * ═══ THE FAULT THIS FILE WAS WRITTEN AGAINST ══════════════════════════════
 *
 * `node x.mjs` exits 1 when x REPORTS A FINDING and exits 1 when x THROWS.
 * The same number. A first pass over these 72 read exit codes alone, called
 * 28 of them FAIL, and announced CRASH=0 — while seven of the twenty-eight
 * were dying on ENOENT against paths like `/tmp/orig_aims_src.js` and had
 * never checked anything at all.
 *
 * check-gate-paths.mjs already says it: A GATE THAT CRASHES IS NOT A RED
 * GATE. IT IS NO GATE. That gate reads the gates. This one runs them, and it
 * had to learn the same lesson at the next level up.
 *
 * SO CLASSIFICATION IS BY OUTPUT, NOT BY EXIT CODE. A Node stack trace, an
 * ERR_ code or a bare `SomethingError:` line means the process died. Anything
 * else that exits non-zero is a finding, which is a gate doing its job.
 *
 * ═══ THE THREE OUTCOMES ═══════════════════════════════════════════════════
 *
 *   PASS   ran, found nothing
 *   FAIL   ran, found something. THIS IS A GATE WORKING.
 *   CRASH  did not run. Reports nothing about its subject, and a tree full
 *          of these reads as red when it is actually UNKNOWN.
 *
 * CRASH is printed first and counted separately because it is the only one
 * of the three that is a lie. A FAIL tells you about your code. A CRASH
 * tells you about the gate, and until it is fixed the subject is unmeasured.
 *
 * ═══ TIMEOUT ══════════════════════════════════════════════════════════════
 *
 * A gate that hangs is a third kind of crash and is treated as one. 60s.
 */

import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const ROOT    = resolve(join(dirname(fileURLToPath(import.meta.url)), '..'));
const TIMEOUT = 60_000;

const argv    = process.argv.slice(2);
const QUIET   = argv.includes('--quiet');
const ONLY    = argv.includes('--crash') ? 'CRASH' : argv.includes('--fail') ? 'FAIL' : null;

/* A DIED, not a found. Any of these in the output means the process threw. */
const DEATH = [
  /^\s+at .*\(node:internal\//m,
  /\bERR_[A-Z_]+\b/,
  /^[A-Za-z]*Error: /m,
  /^Node\.js v\d/m,
  /throw new /m,
];

/* → run-gates.md#survivors
 * A STACK TRACE IS NOT PROOF OF DEATH. check-bake DELIBERATELY throws inside a
 * paint to prove a failed layer does not block the frame, prints the trace,
 * catches it, and goes on to report 19 PASS · 0 FAIL. A first version of this
 * file called that a CRASH — which would have hidden a working gate behind the
 * exact misclassification this file was written to end.
 *
 * So death is decided by TWO questions, not one: did it print something that
 * looks like a throw, AND did it fail to reach a verdict? A gate that tallied
 * PASS/FAIL lines survived to the end, whatever it printed on the way.
 */
const VERDICT = [
  /^\s*\d+ PASS\b/m,
  /\b\d+ PASS\s*[·\/]\s*\d+ FAIL\b/,
  /^\s{2}(PASS|FAIL)\s{2}/m,
];

const reachedVerdict = (out) => VERDICT.some((r) => r.test(out));
const isDeath = (out) => DEATH.some((r) => r.test(out)) && !reachedVerdict(out);

/* ── discover ───────────────────────────────────────────────────────────── */

const gates = readdirSync(join(ROOT, 'scripts'))
  .filter((n) => n.startsWith('check-') && n.endsWith('.mjs'))
  .sort();

/* ── run ────────────────────────────────────────────────────────────────── */

function runOne(name) {
  let out = '', code = 0, timedOut = false;
  try {
    out = execFileSync(process.execPath, [join('scripts', name)], {
      cwd: ROOT, encoding: 'utf8', timeout: TIMEOUT, stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (e) {
    out  = `${e.stdout || ''}${e.stderr || ''}`;
    code = e.status ?? 1;
    timedOut = e.signal === 'SIGTERM' || e.code === 'ETIMEDOUT';
  }
  const verdict = timedOut ? 'CRASH' : isDeath(out) ? 'CRASH' : code === 0 ? 'PASS' : 'FAIL';
  return { name, verdict, code, timedOut, out };
}

/* One line a human can act on. For a CRASH, the thing it could not open. */
function why(r) {
  if (r.timedOut) return `hung past ${TIMEOUT / 1000}s`;
  if (r.verdict === 'CRASH') {
    const path = r.out.match(/path: '([^']+)'/) || r.out.match(/no such file or directory,\s*\w+ '([^']+)'/);
    if (path) return `cannot open ${path[1]}`;
    const err = r.out.match(/\bERR_[A-Z_]+\b/) || r.out.match(/^([A-Za-z]*Error: .{0,80})/m);
    return err ? err[1] || err[0] : 'threw';
  }
  const line = r.out.split('\n').find((l) => /\bFAIL\b/.test(l) && l.trim().length > 6)
            || r.out.split('\n').filter((l) => /finding|over by|debt|free name/i.test(l))[0];
  return (line || '').trim().slice(0, 120) || 'exited non-zero without a FAIL line';
}

const results = gates.map(runOne);
const by = (v) => results.filter((r) => r.verdict === v);

/* ── report ─────────────────────────────────────────────────────────────── */

if (!QUIET) {
  for (const v of ['CRASH', 'FAIL', 'PASS']) {
    if (ONLY && v !== ONLY) continue;
    const set = by(v);
    if (!set.length) continue;
    console.log(`\n  ${v}  (${set.length})`);
    for (const r of set) {
      console.log(`    ${r.name.replace(/^check-|\.mjs$/g, '').padEnd(26)}${v === 'PASS' ? '' : why(r)}`);
    }
  }
}

console.log(`\n  ${gates.length} gates   PASS ${by('PASS').length}   FAIL ${by('FAIL').length}   CRASH ${by('CRASH').length}`);
if (by('CRASH').length) {
  console.log(`\n  A CRASH IS NOT A FINDING. ${by('CRASH').length} subject(s) are UNMEASURED, not red.`);
}

/* ── mutations ──────────────────────────────────────────────────────────── */

if (argv.includes('--mutate')) {
  const t = [
    ['M1  a stack trace is a CRASH, not a FAIL',
      isDeath("  FAIL something\n    at x (node:internal/modules/esm/loader:731:20)")],
    ['M2  a clean FAIL line is NOT a crash',
      !isDeath('  FAIL  17 of 104 files hold an absolute path\n\n3 PASS / 1 FAIL')],
    ['M3  ERR_MODULE_NOT_FOUND is a CRASH', isDeath("code: 'ERR_MODULE_NOT_FOUND'")],
    ['M4  the gate list is discovered, not typed', gates.length > 9],
    ['M5  a caught throw that still reports verdicts is NOT a crash',
      !isDeath('[Bake] paint failed: Error: paint exploded\n    at x (file:///s/check-bake.mjs:55:53)\n\n  19 PASS · 0 FAIL')],
    ['M6  a throw with NO verdict is still a crash',
      isDeath("Error: ENOENT\n    at x (node:internal/fs:1:1)\n\nNode.js v22.22.2")],
  ];
  console.log('\n  MUTATIONS');
  let inert = 0;
  for (const [n, f] of t) { if (!f) inert++; console.log(`    ${f ? 'FIRED' : 'INERT'}  ${n}`); }
  if (inert) { console.log(`\n  ${inert} INERT. Decorative until they fire.`); process.exit(2); }
  console.log('\n  all mutations fired.');
}

process.exit(by('CRASH').length ? 2 : by('FAIL').length ? 1 : 0);
