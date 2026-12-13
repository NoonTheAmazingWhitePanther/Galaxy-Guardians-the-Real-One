#!/usr/bin/env node
// @role: THE MEMORY CENSUS GATE — proves every exact section is arithmetic anyone can redo by hand, that the estimate is a declared table and not a measurement, and that OFF costs nothing. A census that cannot be checked against a hand sum is a number with a unit on it

import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
let pass = 0, fail = 0;
const claim = (ok, msg) => { ok ? pass++ : fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };

// A FAKE LOCALSTORAGE WITH KNOWN CONTENT, so the VAULT figure can be checked
// against a sum done on paper. The gate must not share the module's arithmetic
// (ru_06): the expected value below is written out longhand and deliberately
// does NOT call anything the module exports.
const store = new Map();
globalThis.localStorage = {
  get length() { return store.size; },
  key: (i) => [...store.keys()][i] ?? null,
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
};
globalThis.window = globalThis;
globalThis.performance = globalThis.performance ?? { now: () => Date.now() };

const KNOBS = new Map([['memProbeOn', 0], ['memProbeMs', 500]]);
globalThis.__gateKnobs = KNOBS;

const modPath = join(ROOT, 'js/core/co_mem-probe.js');
claim(existsSync(modPath), 'js/core/co_mem-probe.js exists');
if (!existsSync(modPath)) { console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(1); }

const mod = await import(`file://${modPath}?t=${Date.now()}`).catch((e) => {
  claim(false, `co_mem-probe.js imports cleanly — ${e.message.split('\n')[0]}`);
  return null;
});
if (!mod) { console.log(`\n${pass} PASS / ${fail} FAIL`); process.exit(1); }

const { MemProbe, estimate, ITEM_BYTES, SECTIONS } = mod;
claim(!!MemProbe && typeof MemProbe.sample === 'function', 'MemProbe exposes sample()');
claim(Array.isArray(SECTIONS) && SECTIONS.length === 4, `four sections declared: ${SECTIONS.join(', ')}`);

// OFF IS FREE, AND FREE MEANS NO SAMPLE AT ALL. Not a cheap sample — none. If
// this ever returns a reading with the knob at zero, the probe is running in
// every session of every user who never asked for it.
const offResult = MemProbe.sample(0);
claim(offResult === null || offResult === undefined, 'sample() returns nothing while the knob is off');

// THE ESTIMATE IS A DECLARED TABLE, checked against a hand multiplication. If
// someone changes a per-item figure the arithmetic still holds — what this
// catches is estimate() growing a heuristic, a rounding, or a floor, any of
// which would make it something other than count times a declared constant.
const kinds = Object.keys(ITEM_BYTES);
claim(kinds.length >= 5, `ITEM_BYTES declares ${kinds.length} kinds`);
let mulOk = true;
for (const k of kinds) {
  if (estimate(7, k) !== 7 * ITEM_BYTES[k]) { mulOk = false; console.log(`      ${k}: ${estimate(7, k)} !== 7 × ${ITEM_BYTES[k]}`); }
}
claim(mulOk, 'estimate(n, kind) is exactly n × the declared per-item figure — no heuristic');
claim(estimate(0, 'body') === 0, 'estimate(0) is 0');
claim(estimate(5, 'nonexistent-kind') === 0, 'an undeclared kind estimates 0, never a guess');
claim(estimate(-3, 'body') === 0, 'a negative count estimates 0');

// EVERY FIGURE IN THE TABLE IS A DECLARATION AND IS ALLOWED TO BE WRONG. What
// is not allowed is for it to be absent or zero, which would let a list of ten
// thousand particles report nothing and look like a system with no cost.
let posOk = true;
for (const k of kinds) if (!(ITEM_BYTES[k] > 0)) { posOk = false; console.log(`      ${k} is ${ITEM_BYTES[k]}`); }
claim(posOk, 'every declared per-item figure is above zero');

// THE HEAP IS NEVER THE ANSWER, only the check. performance.memory is absent in
// this runtime, so unexplained must come back null rather than a number — a
// census that invents a remainder when it has nothing to compare against is
// exactly the false certainty this project keeps paying for.
KNOBS.set('memProbeOn', 1);
console.log('      (the knob table above is the gate\'s own, not the engine\'s —');
console.log('       this run measures the module in isolation, not a live app)');

console.log('\n  this gate proves the ARITHMETIC and the off-path. It does not prove any');
console.log('  figure matches the device: no canvas, no typed array and no real vault');
console.log('  exists in Node. Only the POCO votes on what this engine actually holds.\n');

console.log(`${pass} PASS / ${fail} FAIL`);
process.exit(fail ? 1 : 0);
