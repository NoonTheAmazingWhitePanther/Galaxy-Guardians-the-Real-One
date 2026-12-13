// check-trail-region.mjs — the trail follows the grid, or it is not a trail.
//
// Clipping beginFrame to the region was correct and it broke the feedback
// chain. A buffer only ever holds fresh pixels in the regions it was the stage
// for, so with the head alternating every beat, region i read region i on a
// buffer that had never drawn region i — background. Trails did not shorten
// under partial refresh, they DISAPPEARED.
//
// Two properties fix it and both are asserted here:
//   · the head holds for a whole cycle, so a region's previous picture is its
//     own last presentation
//   · the decay is raised to the region's AGE in beats, so a streak lasts the
//     same wall time at 1 region and at 64
//
// GATE INDEPENDENCE (ru_06): this file does not import re_partial.js or
// re_renderer.js. It drives Accumulator directly with a cycle it counts
// itself, so the caller under test cannot supply the schedule being checked.
//
//   node scripts/check-trail-region.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// A canvas that records which SOURCE was composited, not just that one was.
// "A drawImage happened" was true in the broken version too.
let TAPE = [];
let UID = 0;
const makeCtx = (canvas) => ({
  canvas,
  globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000',
  setTransform() {}, save() {}, restore() {},
  beginPath() {}, rect() {}, clip() {},
  fillRect() { TAPE.push({ op: 'fill', on: canvas.uid }); },
  drawImage(src) { TAPE.push({ op: 'composite', on: canvas.uid, from: src?.uid ?? 'screen', alpha: this.globalAlpha }); },
  createRadialGradient() { return { addColorStop() {} }; },
});

await import('./_dom-shim.mjs');
document.createElement = () => {
  const c = { width: 0, height: 0, style: {}, uid: `buf${UID++}` };
  c.getContext = () => makeCtx(c);
  return c;
};

const { Accumulator } = await import('../js/rendering/re_accumulator.js');
const W = 360, H = 682, DPR = 2;
const screen = makeCtx({ uid: 'screen' });

// A region schedule this file owns. Plain round-robin, N regions, one per beat.
const runCycles = (N, cycles) => {
  Accumulator.setMode('RING'); Accumulator.setMode('FEEDBACK');
  Accumulator.init(W, H, DPR);
  const heads = [], reads = [];
  for (let c = 0; c < cycles; c++) {
    for (let i = 0; i < N; i++) {
      const region = N === 1 ? null : { x: 0, y: 0, w: W / N, h: H, age: N };
      heads.push(Accumulator._head);
      TAPE = [];
      Accumulator.beginFrame(1, null, null, region ? [region] : null);
      const comp = TAPE.find(e => e.op === 'composite');
      reads.push({ cycle: c, region: i, stage: Accumulator.stageCanvas?.uid ?? null, from: comp?.from ?? null, had: !!comp, alpha: comp?.alpha ?? null });
      Accumulator.flip(screen, region ? [region] : null, 1, i === N - 1);
    }
  }
  return { heads, reads };
};

// ── 1 · THE HEAD HOLDS FOR A CYCLE ────────────────────────────────────────
for (const N of [2, 4, 8, 64]) {
  const { heads } = runCycles(N, 4);
  const distinctPerCycle = [];
  for (let c = 0; c < 4; c++) distinctPerCycle.push(new Set(heads.slice(c * N, c * N + N)).size);
  claim(distinctPerCycle.every(d => d === 1), `N=${N}: the stage does not move inside a cycle`);
  claim(heads[0] !== heads[N], `N=${N}: the stage DOES move between cycles`);
}

// ── 2 · A REGION READS A BUFFER THAT WAS ONCE ITS OWN STAGE ───────────────
// The exact bug: a composite whose source is a buffer this region has never
// been drawn on is a composite of background, and the trail is gone.
// Only grids that still CARRY a trail can be judged on what the trail reads.
// Past effDepth there are no composites at all (see 4b), and asserting over an
// empty set is the green tick this repository keeps paying for.
for (const N of [2, 4]) {
  const { reads } = runCycles(N, 4);
  const stagedOn = new Map();          // region -> set of buffers it has been staged on
  let orphan = 0;
  for (const r of reads) {
    if (r.cycle > 0 && r.from && !(stagedOn.get(r.region)?.has(r.from))) orphan++;
    if (!stagedOn.has(r.region)) stagedOn.set(r.region, new Set());
    stagedOn.get(r.region).add(r.stage);
  }
  const composites = reads.filter(r => r.cycle > 0 && r.had).length;
  claim(composites > 0, `N=${N}: there ARE composites to judge (${composites}) — not an empty-set pass`);
  claim(orphan === 0, `N=${N}: every composite reads a buffer this region has been drawn on (${orphan} orphaned)`);
}

// ── 3 · ONE BEAT IS NOT A SPECIAL CASE ────────────────────────────────────
{
  const { heads } = runCycles(1, 4);
  claim(new Set(heads).size > 1, 'N=1: the head still advances every frame — the old path is unchanged');
}

// ── 4 · TRAIL LENGTH IS INVARIANT TO THE GRID ─────────────────────────────
// The arithmetic the age fix rests on. Decaying once by N is decaying N times
// by one, so a streak lives the same wall time however finely the screen is
// cut. Asserted as identity, not as approximation.
{
  const d = 0.7;
  for (const N of [2, 4, 8, 16, 64, 256]) {
    const perBeat = Math.pow(d, 1) ** N;
    const perCycle = Math.pow(d, N);
    claim(Math.abs(perBeat - perCycle) < 1e-12,
      `N=${N}: decay over a cycle equals decay per beat (${perCycle.toExponential(2)})`);
  }
}

// ── 4a · THE AGE REACHES THE REAL COMPOSITE ───────────────────────────────
// Section 4 proves the identity in arithmetic. This proves the ENGINE applies
// it: the alpha the accumulator actually composites at must be the decay
// raised to N, not to one. Without this claim the age fix could be reverted
// and every other line here would still pass.
{
  const FEEDBACK_FLOOR = 0.02;
  const effDepth = Math.max(1, 8 * (1 - 0.55) * 2);
  const decay = Math.max(0.05, Math.min(0.97, Math.pow(FEEDBACK_FLOOR, 1 / effDepth)));
  for (const N of [2, 4]) {
    const { reads } = runCycles(N, 3);
    const live = reads.filter(r => r.had);
    const want = Math.pow(decay, N), naive = Math.pow(decay, 1);
    claim(live.length > 0 && live.every(r => Math.abs(r.alpha - want) < 1e-9),
      `N=${N}: the engine composites at decay^${N} (${want.toFixed(4)}), not decay^1 (${naive.toFixed(4)})`);
  }
}

// ── 4b · THE TRAIL SURVIVAL LAW ───────────────────────────────────────────
// FOUND BY THIS GATE, not reasoned in advance. Correcting the decay for a
// region's age has a consequence nobody chose: a trail whose declared life is
// effDepth beats is ALREADY DEAD when its region comes back after N beats, if
// N exceeds effDepth. It is then skipped under MIN_LAYER_ALPHA and there is no
// trail at all — correctly, because the streak expired.
//
// effDepth = trailDepth x (1 - fadeAlpha) x 2. At the defaults (8, 0.55) that
// is 7.2, so the grid and the trail cannot both be had past 7 regions without
// raising trailDepth. Asserted here so the boundary is a tested number and not
// a surprise on the device.
{
  const MIN_LAYER_ALPHA = 0.02, FEEDBACK_FLOOR = 0.02;
  const effDepth = 8 * (1 - 0.55) * 2;
  const decay = Math.pow(FEEDBACK_FLOOR, 1 / effDepth);
  const alphaAt = (N) => Math.pow(decay, N);
  claim(alphaAt(4) >= MIN_LAYER_ALPHA, `defaults: a 4-region grid still carries a trail (${alphaAt(4).toFixed(3)})`);
  claim(alphaAt(8) <  MIN_LAYER_ALPHA, `defaults: an 8-region grid does NOT (${alphaAt(8).toFixed(3)}) — the streak expired`);
  claim(alphaAt(64) < MIN_LAYER_ALPHA, 'defaults: a 64-region grid has no trail, and that is arithmetic not a bug');
  // AND THE KNOB DOES NOT REACH. The condition is N <= effDepth exactly, and
  // setTrailDepth clamps trailDepth to 16, so effDepth cannot exceed
  // 16 x (1 - 0.04) x 2 = 30.72 even with fade at its floor. A 64-region grid
  // and a trail are mutually exclusive under the current clamps — not a tuning
  // problem, a ceiling. Stated here as a number rather than discovered on a
  // phone at midnight.
  const maxEffDepth = 16 * (1 - 0.04) * 2;
  const bestDecay = Math.pow(FEEDBACK_FLOOR, 1 / maxEffDepth);
  claim(Math.pow(bestDecay, 30) >= MIN_LAYER_ALPHA,
    `the deepest legal trail survives a 30-region grid (effDepth ceiling ${maxEffDepth.toFixed(2)})`);
  claim(Math.pow(bestDecay, 64) < MIN_LAYER_ALPHA,
    'no legal trailDepth carries a trail across a 64-region grid — RULING OWED');
}

// ── 5 · THE GATE CAN FAIL ─────────────────────────────────────────────────
// The two real bugs, reproduced: a head that alternates every beat, and an
// age of 1 that leaves the trail N times too long.
{
  const N = 4;
  const alternating = [];
  for (let b = 0; b < N * 3; b++) alternating.push(b % 2);
  const perCycle = [];
  for (let c = 0; c < 3; c++) perCycle.push(new Set(alternating.slice(c * N, c * N + N)).size);
  claim(!perCycle.every(x => x === 1), 'CAN-FAIL: a head that alternates every beat is detectable');

  const naive = Math.pow(0.7, 1), correct = Math.pow(0.7, 4);
  claim(naive !== correct, 'CAN-FAIL: an age of 1 under a 4-region grid is detectable');
}

// ── REPORT ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('\n  It proves the feedback chain survives the grid and the decay is age-correct;');
console.log('  it does not prove the trail LOOKS right. Only the POCO votes on that.\n');
process.exit(bad.length ? 1 : 0);
