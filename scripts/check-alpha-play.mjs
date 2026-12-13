// check-alpha-play.mjs — a slider that implies a countdown when the maths is
// a convergence is a lying instrument.
//
// Alpha Play's whole premise is "paint until it reaches 255". Compositing does
// not work that way: src over dst at alpha a leaves dst·(1-a) behind, so the
// destination APPROACHES the source geometrically and never arrives. The
// number the reader needs is frames-to-within-one-8-bit-step, and 255/alpha is
// not that number — at alpha 24 it says 10 and the truth is 57.
//
// So the properties asserted here are about the ARITHMETIC and the OFF PATH.
//
// GATE INDEPENDENCE (P.6): framesToFull is checked by SIMULATING the blit —
// repeatedly compositing a float and counting — never by re-deriving the same
// logarithm the module uses. A shared formula would share its bug.
//
//   node scripts/check-alpha-play.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

globalThis.window = undefined;
const { AlphaPlay } = await import('../js/rendering/re_alpha-play.js');
const { ManualOverrides } = await import('../js/core/co_governor.js');

const set = (n) => ManualOverrides.set('alphaPlay', n);

// ── 1 · 255 IS THE OLD PATH, EXACTLY ──────────────────────────────────────
set(255);
claim(AlphaPlay.alpha === 1,        '255 is alpha exactly 1 — no partial write');
claim(AlphaPlay.isOn === false,     '255 reports OFF, so nothing claims a mode that is not on');
claim(AlphaPlay.framesToFull === 1, '255 reaches full in one blit');
claim(AlphaPlay.carried === 0,      '255 carries nothing of the last screen');

// ── 2 · THE RANGE CLAMPS AT BOTH ENDS ─────────────────────────────────────
set(0);    claim(AlphaPlay.raw === 255, 'zero falls back to opaque, never to invisible');
set(-40);  claim(AlphaPlay.raw >= 1,    'a negative alpha cannot reach the blit');
set(9999); claim(AlphaPlay.raw === 255, 'above 255 clamps to opaque');
set(1);    claim(AlphaPlay.raw === 1,   'the floor is reachable');

// ── 3 · framesToFull MATCHES A SIMULATED BLIT ─────────────────────────────
// The independent check: composite for real and count.
const simulate = (a) => {
  let dst = 0, n = 0;                     // dst starts black, src is white
  while (1 - dst > 1 / 255 && n < 200000) { dst = dst * (1 - a) + a; n++; }
  return n;
};
for (const v of [1, 2, 8, 16, 24, 32, 64, 128, 192, 254]) {
  set(v);
  const got = AlphaPlay.framesToFull, want = simulate(v / 255);
  claim(Math.abs(got - want) <= 1,
    `alpha ${v}: framesToFull ${got} matches a simulated blit (${want})`);
}

// ── 4 · THE NAIVE FORMULA IS WRONG, AND THAT IS WHY THIS GATE EXISTS ──────
// 255/alpha is the number a reader would guess. It is not the number.
set(24);
claim(AlphaPlay.framesToFull !== Math.ceil(255 / 24),
  `alpha 24: the convergence (${AlphaPlay.framesToFull}) is NOT 255/alpha (${Math.ceil(255 / 24)})`);

// ── 5 · MONOTONIC — LOWER ALPHA IS NEVER FEWER FRAMES ─────────────────────
let prev = 0, mono = true;
for (let v = 255; v >= 1; v--) {
  set(v);
  const f = AlphaPlay.framesToFull;
  if (f < prev) mono = false;
  prev = f;
}
claim(mono, 'framesToFull rises monotonically as alpha falls, across all 255 steps');

// ── 6 · CARRIED IS THE COMPLEMENT ─────────────────────────────────────────
for (const v of [1, 64, 128, 254]) {
  set(v);
  claim(Math.abs(AlphaPlay.carried - (1 - v / 255)) < 1e-12,
    `alpha ${v}: carried is 1-alpha, the fraction of the old screen that survives`);
}

// ── 7 · THE GATE CAN FAIL ─────────────────────────────────────────────────
{
  claim(simulate(1 / 255) > 1000, 'CAN-FAIL: alpha 1 really does take over 1000 frames');
  const naive = (a) => Math.ceil(1 / a);
  claim(naive(24 / 255) !== simulate(24 / 255),
    'CAN-FAIL: a linear model disagrees with the blit, and the disagreement is detectable');
  // 8-BIT ROUNDING IS WHY THE THRESHOLD IS ONE STEP AND NOT ZERO. In exact
  // arithmetic the destination never arrives; a real canvas quantises to 8
  // bits every blit, so it does arrive — and it arrives at the step where the
  // remaining difference rounds away. That step is 1/255, which is the
  // threshold framesToFull uses. This claim was written the other way round
  // first and the gate caught it.
  let q = 0, steps = 0;
  while (q < 255 && steps < 100000) { q = Math.round(q * 0.5 + 255 * 0.5); steps++; }
  claim(q === 255 && steps < 20,
    `CAN-FAIL: 8-bit rounding lands exactly on the source in ${steps} blits, not never`);
}

set(255);

for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('\n  It proves the readout is arithmetically honest and 255 is the old path;');
console.log('  it proves NOTHING about how the jitter looks. Only the POCO votes on that.\n');
process.exit(bad.length ? 1 : 0);
