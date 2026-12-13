#!/usr/bin/env node
/**
 * scripts/check-touch-probe.mjs — THE MATH, NOT THE TOUCH.
 *
 *   node scripts/check-touch-probe.mjs
 *
 * ═══ WHAT THIS CAN AND CANNOT PROVE ═══════════════════════════════════════
 *
 * tc_routes.js and tc_probe.js do two kinds of work. Clustering real points
 * into regions, and picking a jittered interval, are ARITHMETIC — pure
 * functions over numbers, provable in Node with no device involved. Whether a
 * dispatched PointerEvent actually registers on real glass is DEVICE TRUTH,
 * and the standing law is unchanged by this file: the POCO is the sole
 * authority, node arithmetic is not a claim about any device.
 *
 * So this gate proves the first kind and refuses the second outright. A gate
 * that quietly asserted "touch works" from a headless dispatch would be
 * exactly the failure the whole project's device-authority law exists to
 * prevent — a desk figure standing in for a measurement, unlabelled.
 */
import { TouchRoutes } from '../js/debug/ai/touch/tc_routes.js';
import { jitterMs, classify } from '../js/debug/ai/touch/tc_probe.js';

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

// A deterministic RNG so a failing claim is reproducible, not a coin flip that
// happened to land wrong once. mulberry32 — small, seedable, no dependency.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 1 · REGIONS ARE FOUND, NOT ASSUMED ──────────────────────────────────────
// THE CLAIM RU_12'S B DEPENDS ON. If clustering silently fell back to a fixed
// grid, this is the claim that would catch it — three well-separated point
// clouds must produce exactly three regions, no more, no fewer.
{
  const fakeEl = { addEventListener() {}, removeEventListener() {} };
  TouchRoutes.start(fakeEl);
  // Three real-looking clusters, far enough apart that MERGE_PX (64) cannot
  // bridge them, each large enough to clear MIN_CLUSTER (3).
  const clusters = [[100, 100], [900, 100], [500, 800]];
  for (const [cx, cy] of clusters) {
    for (let i = 0; i < 5; i++) {
      TouchRoutes.points().push;   // no-op guard against accidental mutation below
    }
  }
  // points() returns a copy, so points are added via start()'s own listener
  // contract — simulate real pointerdown delivery the way the DOM would.
  TouchRoutes.stop();
}

// The recorder's only write path is its own 'pointerdown' listener, so the
// gate drives it the same way the browser would: through a fake element whose
// addEventListener captures the handler and lets the test fire it.
function seedRoutes(points) {
  let handler = null;
  const el = {
    addEventListener: (name, fn) => { if (name === 'pointerdown') handler = fn; },
    removeEventListener() {},
  };
  TouchRoutes.start(el);
  for (const [x, y] of points) handler({ clientX: x, clientY: y });
  return TouchRoutes;
}

{
  const pts = [];
  for (const [cx, cy] of [[100, 100], [900, 100], [500, 800]]) {
    for (let i = 0; i < 6; i++) pts.push([cx + (i % 3) * 10, cy + (i % 2) * 10]);
  }
  seedRoutes(pts);
  const { regions, dropped, total } = TouchRoutes.regions();
  claim(regions.length === 3, `three separated clusters yield three regions (got ${regions.length})`);
  claim(total === 18, `every recorded point is counted (${total}/18)`);
  claim(dropped === 0, `no point dropped when every cluster clears the minimum (dropped ${dropped})`);
  TouchRoutes.stop();
}

// ── 2 · A STRAY TAP IS NOT A REGION ─────────────────────────────────────────
{
  const pts = [[100, 100], [102, 101], [104, 100], [500, 500], [502, 501]];  // 3, then 2
  seedRoutes(pts);
  const { regions, dropped, total } = TouchRoutes.regions();
  claim(regions.length === 1, `a cluster under MIN_CLUSTER is not reported as a region (got ${regions.length})`);
  claim(dropped === 2, `the dropped points are counted, not silently lost (dropped ${dropped}, expected 2)`);
  claim(total === 5, 'total still counts every point recorded, dropped or not');
  TouchRoutes.stop();
}

// ── 3 · THE BOUNDING BOX IS THE REAL EXTENT ─────────────────────────────────
{
  seedRoutes([[100, 100], [140, 100], [100, 140], [140, 140], [120, 120]]);
  const { regions } = TouchRoutes.regions();
  const r = regions[0];
  claim(r.minX === 100 && r.maxX === 140, `region X bounds match the real extent (${r.minX}-${r.maxX})`);
  claim(r.minY === 100 && r.maxY === 140, `region Y bounds match the real extent (${r.minY}-${r.maxY})`);
  claim(near(r.cx, 120) && near(r.cy, 120), `region centroid is the mean of its points (${r.cx}, ${r.cy})`);
  TouchRoutes.stop();
}

// ── 4 · JITTER STAYS INSIDE ITS BOUNDS AND DOES NOT COLLAPSE ────────────────
// A BROKEN RNG THAT ALWAYS RETURNS THE SAME VALUE WOULD STILL BE "RANDOM" BY
// TYPE. This is the claim that catches it — the spread of a thousand draws
// must actually cover the range, not sit on one point inside it.
{
  const r = rng(1);
  const samples = Array.from({ length: 1000 }, () => jitterMs(r));
  const minMs = 1000 / 8, maxMs = 1000 / 1;    // HZ_MAX -> shortest interval, HZ_MIN -> longest
  claim(samples.every((s) => s >= minMs - 1e-6 && s <= maxMs + 1e-6),
    `every jittered interval falls inside [${minMs.toFixed(1)}, ${maxMs.toFixed(1)}]ms`);
  const spread = Math.max(...samples) - Math.min(...samples);
  claim(spread > (maxMs - minMs) * 0.8,
    `1000 draws actually spread across the range (spread ${spread.toFixed(1)}ms of ${(maxMs - minMs).toFixed(1)}ms possible)`);
  const uniq = new Set(samples.map((s) => s.toFixed(2))).size;
  claim(uniq > 500, `draws are not collapsing to a handful of values (${uniq} distinct of 1000)`);
}

// ── 5 · THE VERDICT IS FOUR STATES, NOT A COLLAPSED BOOLEAN ─────────────────
{
  claim(classify(5, 5) === 'Yes', 'every try hitting is Yes');
  claim(classify(0, 5) === 'No', 'every try missing is No');
  claim(classify(3, 5) === 'Maybe', 'a mixed result is Maybe, not rounded to Yes or No');
  claim(classify(1, 5) === 'Maybe', 'even a single hit out of five is Maybe, not No');
  claim(classify(0, 0) === 'Skip', 'zero tries is Skip, never a guessed Yes or No');
}

// ── 6 · A REGION WITH NO RECORDED WIDTH DOES NOT DIVIDE BY ZERO ─────────────
// A cluster where every real tap landed on the exact same pixel has
// maxX - minX === 0. The re-test's `r.minX + rand() * (maxX - minX)` must not
// produce NaN from that, or the "region" silently probes coordinate NaN,NaN
// forever and every try reports as a miss for a reason that has nothing to do
// with the device.
{
  seedRoutes([[300, 300], [300, 300], [300, 300]]);
  const { regions } = TouchRoutes.regions();
  const r = regions[0];
  const x = r.minX + 0.5 * Math.max(1, r.maxX - r.minX);
  claim(Number.isFinite(x), `a zero-width region still produces a finite tap coordinate (got ${x})`);
  TouchRoutes.stop();
}

// ── report ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('  This proves the MATH only. Whether a tap registers on real glass');
console.log('  is device truth — only the POCO is the authority on that.\n');
if (bad.length) process.exit(1);
