#!/usr/bin/env node
// check-mx-pages.mjs — a page that needs its neighbours is not a page.
//
// WHY THIS GATE EXISTS AND WHY IT IS NOT INSIDE mx_pages.js. The clamp in that
// file rounded before it tested validity, so every value under half a step
// collapsed to zero, went falsy, and came back as the DEFAULT. The slider at
// its minimum would have read 1000 and cut pages at 8000. Nothing threw and
// nothing looked wrong. A self-test written in the same file, by the same
// hand, on the same afternoon, would have asserted the same wrong thing —
// ru_06 — so the assertions live out here where the numbers are named
// independently of the code that produces them.
//
// THREE PROPERTIES ARE CHECKED.
//   1. THE CAP HOLDS. No page ever exceeds the cap it was cut at. The header
//      is counted INSIDE the budget, not added on top, and the page number
//      widens as the count grows — 'page 9/12' is wider than 'page 1/1' — so
//      the last page of a long run is the one that would overflow.
//   2. THE CLAMP IS TOTAL. Every input maps to a number in range: junk to the
//      default, small to the floor, huge to the ceiling, and a corrupted home
//      cache to the default rather than to NaN.
//   3. REFUSAL BEATS TRUNCATION. A record of the wrong shape, or one carrying
//      a non-finite value in the map the delta reads, is rejected WHOLE and
//      the offending keys are named. Half a record in the cache is worse than
//      none, because it will be compared against later and nothing on the page
//      will say it was half.
//
// WHAT THIS DOES NOT PROVE. It does not prove a clipboard survives 8000
// characters. Nothing in Node can prove that — the number is a guess on a
// slider precisely so the POCO can answer it. It proves the cutting is honest,
// not that the cap is right.

import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MOD = join(ROOT, 'js/debug/measure/mx_pages.js');
const MAPS = join(ROOT, 'js/debug/measure/mx_maps.js');

let pass = 0, fail = 0;
const ok = (cond, label) => {
  if (cond) { pass++; console.log(`  PASS  ${label}`); }
  else { fail++; console.log(`  FAIL  ${label}`); }
  return cond;
};

if (!existsSync(MOD)) { console.log(`  FAIL  ${MOD} is missing`); process.exit(1); }

// ── the shim ───────────────────────────────────────────────────────────────
// A MAP, NOT A MOCK. It stores strings and hands them back; it does not
// pretend to have a quota and it does not pretend to fail. The one thing it
// DOES model is the quota error, because refusing gracefully when the cache is
// full is behaviour this gate has to be able to trigger on purpose.
const store = new Map();
let deny = false;
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { if (deny) { const e = new Error('QuotaExceededError'); e.name = 'QuotaExceededError'; throw e; } store.set(k, String(v)); },
  removeItem: (k) => store.delete(k),
};
globalThis.window = {};
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'node-gate' }, configurable: true });
globalThis.location = { hostname: 'localhost', port: '7700', protocol: 'http:' };

const { Pages, clampCap, CAP_MIN, CAP_MAX, CAP_STEP, PAGE_CAP_DEFAULT } = await import(MOD);
const { blankRecord } = await import(MAPS);

const rec = (keys = 400, extra = {}) => {
  const numbers = { panelHz: 90, floor: 0.3, frameMs: 3.88 };
  for (let i = 0; i < keys; i++) numbers['probe_label_' + i] = +(i / 7).toFixed(4);
  const r = blankRecord({
    strings: { presenter: 'chrome', transport: 'localhost:7700', template: 'gate' },
    selections: { targetHz: 15, probe: 'off', console: 'off', headline: 'frameMs' },
    numbers, results: { samples: 3600 }, instructions: ['gate'],
    ...extra,
  });
  r.at = Date.now() + Math.floor(Math.random() * 1e6);
  return r;
};

// ── 1. the cap holds, at both ends and in between ──────────────────────────
console.log('\n  1. THE CAP HOLDS');
for (const cap of [CAP_MIN, 2000, 4500, PAGE_CAP_DEFAULT, CAP_MAX]) {
  Pages.setCap(cap);
  const w = Pages.write(rec(400));
  if (!w.ok) { ok(false, `cap ${cap}: write refused — ${w.why}`); continue; }
  let widest = 0, over = 0;
  for (let i = 0; i < w.pages; i++) {
    const L = Pages.page(w.runId, i).length;
    widest = Math.max(widest, L);
    if (L > cap) over++;
  }
  ok(over === 0, `cap ${cap}: ${w.pages} page(s), widest ${widest}, none over`);
}

// THE WIDENING PAGE NUMBER. A run cut small enough to need three digits of
// page count must still fit — this is the case the header probe was measured
// against and the one a naive probe gets wrong.
Pages.setCap(CAP_MIN);
{
  const w = Pages.write(rec(3000));
  const widest = Math.max(...Array.from({ length: w.pages }, (_, i) => Pages.page(w.runId, i).length));
  ok(w.pages >= 100, `a ${w.pages}-page run exists to test three-digit page numbers`);
  ok(widest <= CAP_MIN, `${w.pages} pages with 3-digit numbering, widest ${widest} <= ${CAP_MIN}`);
  Pages.drop(w.runId);
}

// ── 2. every page stands alone ─────────────────────────────────────────────
console.log('\n  2. EVERY PAGE STANDS ALONE');
Pages.setCap(3000);
{
  const w = Pages.write(rec(400));
  let good = 0;
  for (let i = 0; i < w.pages; i++) {
    const t = Pages.page(w.runId, i);
    if (t.includes(`page ${i + 1}/${w.pages}`) && t.includes('cut at 3000') &&
        t.includes('lower wins') && /\d{4}-\d{2}-\d{2}/.test(t)) good++;
  }
  ok(good === w.pages, `all ${w.pages} pages carry number, cut-at, stamp and the verdict line`);

  // MOVING THE CAP MUST NOT REWRITE HISTORY. A page cut at 3000 still says so
  // after the slider moves, because that is the only thing that explains a
  // short paste from before the move.
  Pages.setCap(CAP_MAX);
  ok(Pages.page(w.runId, 0).includes('cut at 3000'), 'an existing page keeps the cap it was cut at');
  ok(Pages.stats.cap === CAP_MAX, `stats reports the LIVE cap (${Pages.stats.cap}), not the stored one`);
  ok(Pages.stats.cutAt.includes(3000), 'stats.cutAt surfaces the disagreement the cache holds');
  Pages.drop(w.runId);
}

// ── 3. the clamp is total ──────────────────────────────────────────────────
console.log('\n  3. THE CLAMP IS TOTAL');
{
  // The expectations are written HERE, as literals, not derived from the
  // module. A gate that computes its expectation with the code under test
  // agrees with the bug.
  const cases = [
    [0, CAP_MIN], [1, CAP_MIN], [10, CAP_MIN], [-500, CAP_MIN], [999, CAP_MIN],
    [1000, 1000], [1249, 1000], [1250, 1500], [4000, 4000],
    [20000, CAP_MAX], [1e9, CAP_MAX],
    [NaN, PAGE_CAP_DEFAULT], ['', PAGE_CAP_DEFAULT], [null, PAGE_CAP_DEFAULT],
    [undefined, PAGE_CAP_DEFAULT], ['abc', PAGE_CAP_DEFAULT], [Infinity, PAGE_CAP_DEFAULT],
    ['4000', 4000],
  ];
  let bad = [];
  for (const [input, want] of cases) {
    const got = clampCap(input);
    if (got !== want) bad.push(`${JSON.stringify(input)} -> ${got}, wanted ${want}`);
  }
  ok(bad.length === 0, `${cases.length} clamp cases, ${bad.length} wrong`);
  for (const b of bad) console.log(`        ${b}`);

  ok(cases.every(([, w]) => w % CAP_STEP === 0 || w === PAGE_CAP_DEFAULT),
    `every expected value is a whole step of ${CAP_STEP}`);

  // A CORRUPTED HOME CACHE MUST NOT POISON THE GETTER.
  store.set('gg-mx-cap', 'not-a-number');
  ok(Pages.cap === PAGE_CAP_DEFAULT, `a corrupt cached cap reads as the default (${Pages.cap})`);
  store.set('gg-mx-cap', '99999999');
  ok(Pages.cap === CAP_MAX, `an oversized cached cap reads as the ceiling (${Pages.cap})`);
  store.set('gg-mx-cap', '-1');
  ok(Pages.cap === CAP_MIN, `a negative cached cap reads as the floor (${Pages.cap})`);
  Pages.setCap(PAGE_CAP_DEFAULT);
}

// ── 4. refusal beats truncation ────────────────────────────────────────────
console.log('\n  4. REFUSAL BEATS TRUNCATION');
{
  const nan = rec(4);
  nan.numbers.frameMs = NaN;
  const w1 = Pages.write(nan);
  ok(w1.ok === false && /frameMs/.test(w1.why), `a NaN in numbers is refused and named — ${w1.why}`);

  const inf = rec(4);
  inf.numbers.stepMs = Infinity;
  const w2 = Pages.write(inf);
  ok(w2.ok === false && /stepMs/.test(w2.why), `an Infinity in numbers is refused and named — ${w2.why}`);

  const w3 = Pages.write({ at: Date.now(), ord: 0, numbers: {}, strings: {} });
  ok(w3.ok === false && /instructions/.test(w3.why) && /manuals/.test(w3.why),
    `a record missing maps is refused and every missing map is named`);

  const w4 = Pages.write(null);
  ok(w4.ok === false, 'a null record is refused rather than thrown on');

  // NOTHING REFUSED MAY LEAVE A TRACE. A refused write that had already
  // written page 1 would leave an orphan the index cannot see.
  const before = Pages.index().length;
  Pages.write(nan);
  ok(Pages.index().length === before, 'a refused write adds no index row');

  // A FULL CACHE REFUSES AND SAYS WHICH PAGE. It does not half-write silently.
  deny = true;
  const w5 = Pages.write(rec(400));
  deny = false;
  ok(w5.ok === false && /home cache full/.test(w5.why), `a full cache refuses and points at prune — ${w5.why}`);
}

// ── 5. the mutations ───────────────────────────────────────────────────────
// EVERY GATE NEEDS AT LEAST ONE FAILING MUTATION or it has not been shown to
// be able to fail at all. These break the code's contract on purpose and
// assert that the checks above would have caught it.
console.log('\n  5. THE MUTATIONS');
{
  // MUTATION A: pretend the clamp forgot its floor.
  const naive = (n) => { const v = Math.round((+n || 0) / CAP_STEP) * CAP_STEP; return Math.max(CAP_MIN, Math.min(CAP_MAX, v || PAGE_CAP_DEFAULT)); };
  ok(naive(10) !== clampCap(10),
    `the original clamp is caught: naive(10)=${naive(10)}, real=${clampCap(10)}`);

  // MUTATION B: pretend the header were added on top of the budget instead of
  // counted inside it. Section 1 must be able to see the overflow.
  Pages.setCap(2000);
  const w = Pages.write(rec(400));
  const widest = Math.max(...Array.from({ length: w.pages }, (_, i) => Pages.page(w.runId, i).length));
  const headerLen = Pages.page(w.runId, 0).indexOf('[numbers]');
  ok(widest + headerLen > 2000,
    `header is ${headerLen} chars — adding it on top would have overflowed (${widest + headerLen} > 2000)`);
  Pages.drop(w.runId);
  Pages.setCap(PAGE_CAP_DEFAULT);

  // MUTATION C: a body with a single line longer than the whole budget must be
  // SPLIT, never dropped. Silent loss is the failure mode this file exists for.
  //
  // THE SENTINEL IS CHECKED BEFORE IT IS COUNTED. The first two versions of
  // this assertion used 'Z' and both reported a false failure, because every
  // page header ends its ISO stamp with a 'Z' — the count grew by exactly one
  // per page and looked like duplication in the splitter. A gate that counts a
  // character the header also emits is measuring the header. So the sentinel
  // is now proven absent from a real header first, and the proof is a check.
  Pages.setCap(CAP_MIN);
  const SENT = '\u0416';
  const giant = rec(2);
  giant.strings.giant = SENT.repeat(20000);
  const g = Pages.write(giant);
  const head = Pages.page(g.runId, 0).split('\n').slice(0, 7).join('\n');
  ok(!head.includes(SENT), 'the sentinel appears nowhere in a page header');
  const joined = Pages.all(g.runId);
  const zs = (joined.split(SENT).length - 1);
  ok(zs === 20000, `a 20000-char line survives ${g.pages} pages whole (${zs} kept)`);
  Pages.drop(g.runId);
  Pages.setCap(PAGE_CAP_DEFAULT);
}

// ── 6. prune is real ───────────────────────────────────────────────────────
console.log('\n  6. PRUNE IS REAL');
{
  for (let i = 0; i < 6; i++) Pages.write(rec(10));
  const n = Pages.index().length;
  const r = Pages.prune(3);
  ok(Pages.index().length === 3, `prune(3) left ${Pages.index().length} of ${n} runs in the index`);
  // A DROPPED RUN'S PAGES MUST BE GONE FROM THE CACHE, not merely unindexed.
  const orphans = [...store.keys()].filter(k => k.startsWith('gg-mx-page:'));
  const indexed = Pages.index().reduce((a, e) => a + e.pages, 0);
  ok(orphans.length === indexed, `${orphans.length} cached pages, ${indexed} indexed — no orphans`);
  ok(r.dropped === n - 3, `prune reported ${r.dropped} dropped`);
}

// ── verdict ────────────────────────────────────────────────────────────────
console.log(`\n  ${pass} PASS / ${fail} FAIL`);
console.log('\n  WHAT THIS DOES NOT PROVE: that any clipboard survives the cap.');
console.log('  Node cannot answer that — it is a slider so the POCO can. This');
console.log('  proves the cutting is honest, not that the number is right.\n');

process.exit(fail ? 1 : 0);
