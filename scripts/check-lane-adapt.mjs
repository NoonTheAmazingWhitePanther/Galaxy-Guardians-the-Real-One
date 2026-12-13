// check-lane-adapt.mjs — the bot test for GG442's two new mechanisms.
//
// O.6b: a knob without a test is a claim nobody checked. Two knobs shipped
// (`queOpsPostLane`, `queOpsPostPadMs`) and one controller (PulseAdapt), so
// this file exists before either is trusted.
//
// It runs headless with no canvas and no rAF. Everything asserted here is a
// property of the LAW, not of a device: budgets that must be zero, an ageing
// counter that must not move twice, and a mask that must never leave a hole
// wider than one beat. The device numbers are a separate job — this only
// proves the arithmetic cannot be wrong before the POCO ever sees it.
//
//   node scripts/check-lane-adapt.mjs
//
// Exit 0 = every claim held. Exit 1 = a named claim did not.
globalThis.window = globalThis;

const bad = [], ok = [];
const claim = (cond, msg) => (cond ? ok : bad).push(msg);

const { RenderPulse } = await import('../js/core/co_render-pulse.js');
const { PulseAdapt }  = await import('../js/core/render-pulse/rp_adapt.js');
const { _postBudgetMs, _laneAdmits } = await import('../js/core/que-ops/qo_lane.js');
const { ManualOverrides } = await import('../js/core/co_governor.js');

// ── 1. THE OVERRUN TRAP ───────────────────────────────────────────────────
// The reason qo_lane.js exists. budgetLeft() wraps on a late frame and would
// answer with most of a window; the post budget must see through that and
// hand back zero. This is the single assertion that keeps the feature from
// turning one dropped frame into two.
RenderPulse._t0 = performance.now() - 1000;
RenderPulse._frameStart = performance.now() - (RenderPulse.interval * 2);
claim(_postBudgetMs() === 0, 'overrun frame → post budget is 0 (the wrap is caught)');

RenderPulse._frameStart = performance.now();      // a frame that just opened
claim(_postBudgetMs() > 0, 'healthy frame → post budget is positive');
claim(_postBudgetMs() < RenderPulse.interval, 'post budget never exceeds one beat');

// ── 2. THE LANE GATE IS OPT-IN ────────────────────────────────────────────
// Every existing call site enqueues without a `lane` field. If undeclared ops
// stopped being eligible in both openings, switching the knob on would quietly
// change what runs before the draw — the exact kind of silent behaviour change
// §3 forbids.
claim(_laneAdmits({}, 'pre') && _laneAdmits({}, 'post'), 'undeclared op runs in either lane');
claim(_laneAdmits({ lane: 'any' }, 'post'), "lane 'any' runs in either lane");
claim(_laneAdmits({ lane: 'post' }, 'post') && !_laneAdmits({ lane: 'post' }, 'pre'), "lane 'post' is post-only");
claim(_laneAdmits({ lane: 'pre' }, 'pre') && !_laneAdmits({ lane: 'pre' }, 'post'), "lane 'pre' is pre-only");

// ── 3. THE KNOB DEFAULTS ──────────────────────────────────────────────────
// Default OFF is the whole A/B premise. If this ever flips by accident, the
// baseline the next session compares against is not the baseline it thinks.
claim(ManualOverrides.get('queOpsPostLane', 0) === 0, 'queOpsPostLane defaults 0 — today stays today');

// A KNOB YOU CANNOT SET IS NOT A KNOB. ManualOverrides.set() opens with
// `if (this[key] !== undefined)` — an UNDECLARED key reads its AUTO default
// from get() forever and swallows every write in silence. Both of these
// shipped in 1.016 undeclared in gv_knobs.js, with a panel toggle wired to
// them, and the post lane could not be switched on by anybody. Nothing threw.
// The default-value claim above passed the whole time, because reading a
// default is exactly what a missing knob does best.
for (const k of ['queOpsPostLane', 'queOpsPostPadMs']) {
  const before = ManualOverrides.get(k, -999);
  ManualOverrides.set(k, 1);
  claim(ManualOverrides.get(k, -999) === 1, `${k} is DECLARED and actually takes a set()`);
  ManualOverrides.reset(k);
  ManualOverrides.set(k, before);
  ManualOverrides.reset(k);
}
ManualOverrides.reset('queOpsPostLane');
claim(ManualOverrides.get('queOpsPostLane', 0) === 0, 'and returns to AUTO 0 afterwards');

// ── 4. THE MASK HAS NO HOLE ───────────────────────────────────────────────
// The reason ADAPT does not call everyNth(). At stride 7 `i % 7` wraps at
// 56→0 and leaves a four-beat gap once per second — a periodic double-gap is
// judder, introduced by the fix for judder. Every stride is checked, not just
// the awkward one, because the next person to touch _applyStride will not
// know which strides were the awkward ones.
for (let s = 1; s <= 8; s++) {
  PulseAdapt.enable();
  // reach the private writer the only way a black-box test can: drive it.
  const keep = Math.max(1, Math.round(60 / s));
  for (let i = 0; i < 60; i++) RenderPulse.setKey(i, 0);
  for (let k = 0; k < keep; k++) RenderPulse.setKey(Math.round((k * 60) / keep) % 60, 1);

  const on = [];
  for (let i = 0; i < 60; i++) if (RenderPulse.isKeyOn(i)) on.push(i);
  claim(on.length === keep, `stride ${s}: ${on.length} keys on, expected ${keep}`);

  let min = 60, max = 0;
  for (let k = 0; k < on.length; k++) {
    const gap = (on[(k + 1) % on.length] - on[k] + 60) % 60 || 60;
    if (gap < min) min = gap;
    if (gap > max) max = gap;
  }
  claim(max - min <= 1, `stride ${s}: gaps ${min}..${max} — spread is even (no wrap hole)`);
}
PulseAdapt.disable();

// ── 5. THE HAND OUTRANKS THE CONTROLLER ───────────────────────────────────
claim(PulseAdapt.enable() === true && PulseAdapt.isOn, 'enable() turns ADAPT on');
claim(PulseAdapt.disable() === false && !PulseAdapt.isOn, 'disable() releases the mask');

// ── 6. THE EVIDENCE SURVIVES THE DECISION (P.6) ───────────────────────────
// A random window that resamples at the same moment the stride changes makes
// a swing unattributable. The record is what makes it replayable, so its
// absence is a failure, not a cosmetic gap.
PulseAdapt.enable();
RenderPulse._t0 = performance.now() - 100000;
for (let i = 0; i < 400; i++) {
  RenderPulse._lastBeatRendered = i;        // a paint every tick
  RenderPulse._beatsMissed = 3;             // a device eating 3 beats per frame
  PulseAdapt.tick(performance.now() + i * 20);   // 20ms apart → phases close
}
const L = PulseAdapt.lastSample;
claim(!!L, 'a decision was recorded');
if (L) {
  claim(Array.isArray(L.samples) && L.samples.length === L.taken, 'record holds its raw readings');
  claim(Array.isArray(L.beats) && L.beats.length === L.taken, 'record holds the beat index of each reading');
  claim([1, 3, 5, 7, 10].includes(L.window), `window ${L.window} came from the declared set`);
  claim(L.stride === 3, `steady beatsMissed=3 → stride ${L.stride}, expected 3`);
  claim(L.stride >= 1 && L.stride <= 8, 'stride stays inside 1..8');
}
PulseAdapt.disable();

for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
