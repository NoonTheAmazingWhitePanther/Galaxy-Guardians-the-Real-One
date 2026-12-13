// check-auto-m1.mjs — the bot test for AUTO M1 (rp_auto-m1.js).
//
// O.6b again: a controller that writes the render mask without a test is a
// claim nobody checked, and this one writes it every three seconds forever.
//
// Everything here is a property of the LAW, provable with no canvas and no
// device: which direction it steps for a given starvation rate, that the
// deadband actually holds, that it cannot climb past what the panel can
// paint, and that it cannot mute the screen. The device question — does the
// walk converge, and how fast — is a measurement, not a test, and belongs on
// the POCO.
//
//   node scripts/check-auto-m1.mjs
//
// Exit 0 = every claim held. Exit 1 = a named claim did not.
globalThis.window = globalThis;

const bad = [], ok = [];
const claim = (cond, msg) => (cond ? ok : bad).push(msg);

const { RenderPulse } = await import('../js/core/co_render-pulse.js');
const { PulseAdapt }  = await import('../js/core/render-pulse/rp_adapt.js');
const { AutoM1 }      = await import('../js/core/render-pulse/rp_auto-m1.js');

// ── THE HARNESS CLOCK MUST START WHERE THE CONTROLLER STARTED ─────────────
// enable() anchors its phase to performance.now(). The first draft of this
// file then ticked at t=1000, t=10000, t=60000 — every one of which is already
// three seconds past that anchor, so the opening tick of each phase closed a
// phase before a single paint had been sampled. TWO phases ran where the test
// asserted one, and three claims failed against correct code.
//
// That is worth leaving written down, because it is P.6 pointed at this file:
// the check had the bug, not the thing checked. A test that feeds a clock the
// subject did not start from is measuring its own arithmetic.
let CLOCK = 0;
function phaseClock() { CLOCK += 4000; return CLOCK; }

/**
 * Drive one full 3-second phase with a chosen starvation rate, and report the
 * key count before and after.
 *
 * `starvePerPaint` is produced honestly — by leaving real gaps between painted
 * beats and letting M1 count the ON keys inside them itself. Injecting the
 * rate directly would test the arithmetic of a number this file wrote, which
 * is P.6's exact failure: the check must not share the bug.
 */
function arm() { AutoM1.disable(); CLOCK = performance.now(); AutoM1.enable(); }

// A DECISION IS IDENTIFIED BY `seq`, NOT BY `at`. The first draft compared
// `lastSample.at` — a rounded millisecond — to spot a new verdict. Two blocks
// re-arming within the same millisecond produce two records with the SAME
// `at`, so the harness missed the first decision, kept driving, and asserted
// against the SECOND one. It failed about 40% of runs and it was never the
// controller. That is why rp_auto-m1.js now stamps a monotonic `seq`.
//
// A PHASE IS NOT A DECISION — not since MIN_PAINTS. A phase that draws a
// window of 1 or 2 contributes its readings and carries them, so the verdict
// may be two or three phases away. The harness therefore drives phases until a
// decision actually lands rather than assuming one arrives on schedule; a test
// that assumed otherwise would fail on exactly the windows the rule exists for.
function runPhase(starvePerPaint, maxPhases = 8) {
  const before = RenderPulse.keysOn;
  const was = AutoM1.lastSample ? AutoM1.lastSample.seq : -1;
  for (let phase = 0; phase < maxPhases; phase++) {
    const t0 = phaseClock();
    let beat = RenderPulse.lastPaintedBeat;
    // 12 paints is more than the largest window (10), so the window always fills.
    for (let p = 0; p < 12; p++) {
      // Walk forward over `starvePerPaint` ON beats, then land the paint.
      let jumped = 0;
      while (jumped < starvePerPaint) { beat++; if (RenderPulse.isKeyOn(beat)) jumped++; }
      beat++;
      RenderPulse._lastBeatRendered = beat;
      AutoM1.tick(t0 - 3000 + p);            // inside the phase — samples only
    }
    AutoM1.tick(t0);                         // phase closes; may decide, may carry
    const rec = AutoM1.lastSample;
    if (rec && rec.seq !== was) return { before, after: RenderPulse.keysOn, rec };
  }
  return { before, after: RenderPulse.keysOn, rec: AutoM1.lastSample, timedOut: true };
}

// ── 1. THE CEILING IS THE SCREEN ──────────────────────────────────────────
// At the matched rung every slot can paint. Over-clock the grid and the extra
// beats are structurally unpaintable, so climbing into them would be an
// infinite on/off loop rather than a controller.
RenderPulse._t0 = performance.now() - 100000;
claim(AutoM1.ceiling === 60, `matched rung → ceiling ${AutoM1.ceiling}, expected 60`);

// ── 2. STARVATION STEPS DOWN ──────────────────────────────────────────────
RenderPulse.allKeysOn();
arm();
let r = runPhase(2);     // two owed-but-dark beats per paint — rate 2.0
claim(r.after === r.before - 1, `rate>=1 → one key off (${r.before} → ${r.after})`);
claim(r.rec && r.rec.move === 'down', `move recorded as '${r.rec && r.rec.move}', expected 'down'`);
claim(r.rec && r.rec.rate >= 1, `rate ${r.rec && r.rec.rate} was measured, not assumed`);

// ── 3. CLEAN CLIMBS, BUT NOT ON THE FIRST PHASE ───────────────────────────
// "Always prefer to draw" is why it climbs at all; "and stays" is why it
// waits. One clean phase is not yet evidence — two is.
arm();
RenderPulse.setKey(7, 0); RenderPulse.setKey(19, 0);     // room to climb into
let base = RenderPulse.keysOn;
r = runPhase(0);
claim(r.after === base, `first clean verdict holds (${base} → ${r.after}) — climb must be earned`);
r = runPhase(0);
claim(r.after === base + 1, `second clean verdict climbs one (${base} → ${r.after})`);
claim(r.rec.move === 'up', `move recorded as '${r.rec.move}', expected 'up'`);

// ── 4. THE DEADBAND IS WHERE IT STAYS ─────────────────────────────────────
// This is the assertion that separates M1 from a ±1 oscillator. A rate strictly
// between 0 and 1 must move nothing at all, in either direction, forever.
arm();
RenderPulse.allKeysOn();
for (let i = 0; i < 60; i += 4) RenderPulse.setKey(i, 0);
base = RenderPulse.keysOn;
// One starved beat every other paint → rate 0.5, squarely inside the band.
//
// `tock` RUNS ACROSS PHASES and is deliberately not reset. An earlier draft
// restarted the alternation at 0 every phase, so a phase that drew a window of
// 1 always sampled the starved half of the pattern and measured a rate of 1.0
// on a device whose true rate was 0.5. It stepped down, and the deadband claim
// failed about 1 run in 15 — a biased subset masquerading as a controller bug.
//
// Nothing on the device works that way: the phase boundary is a wall clock
// with no relationship to workload parity, which is exactly the aliasing the
// random window exists to break. A harness that re-phases in lockstep with the
// thing it samples is measuring its own alignment.
let held = true, verdicts = 0, tock = 0;
for (let phase = 0; phase < 24 && verdicts < 6; phase++) {
  const before = RenderPulse.keysOn;
  const was = AutoM1.lastSample ? AutoM1.lastSample.seq : -1;
  const t0 = phaseClock();
  let beat = RenderPulse.lastPaintedBeat;
  for (let p = 0; p < 12; p++, tock++) {
    if (tock % 2 === 0) { while (!RenderPulse.isKeyOn(++beat)); }   // skip one ON beat
    beat++;
    RenderPulse._lastBeatRendered = beat;
    AutoM1.tick(t0 - 3000 + p);
  }
  AutoM1.tick(t0);
  if (AutoM1.lastSample && AutoM1.lastSample.seq !== was) verdicts++;
  if (RenderPulse.keysOn !== before) held = false;
}
claim(verdicts >= 6, `deadband case reached ${verdicts} verdicts — the window of 1 no longer rules alone`);
claim(held, `deadband holds across ${verdicts} verdicts at ${base} keys — no oscillation`);

// AND THE SAME CLAIM AT A SAMPLE SIZE THAT CAN ACTUALLY SUPPORT IT.
// The block above watches 6 verdicts. Six is enough to catch a controller that
// oscillates and nowhere near enough to catch one that slips rarely — the
// first version of this file asserted zero movement over 6 verdicts and passed
// 97 runs in 100, which is not a gate, it is a coin. 300 verdicts puts the
// detection floor under 1%, which is where the real defect lived.
arm();
RenderPulse.allKeysOn();
for (let i = 0; i < 60; i += 4) RenderPulse.setKey(i, 0);
let slips = 0, seen = 0, tock2 = 0;
for (let phase = 0; phase < 600 && seen < 300; phase++) {
  const before = RenderPulse.keysOn;
  const was = AutoM1.lastSample ? AutoM1.lastSample.seq : -1;
  const t0 = phaseClock();
  let beat = RenderPulse.lastPaintedBeat;
  for (let p = 0; p < 12; p++, tock2++) {
    if (tock2 % 2 === 0) { while (!RenderPulse.isKeyOn(++beat)); }
    beat++;
    RenderPulse._lastBeatRendered = beat;
    AutoM1.tick(t0 - 3000 + p);
  }
  AutoM1.tick(t0);
  if (AutoM1.lastSample && AutoM1.lastSample.seq !== was) {
    seen++;
    if (RenderPulse.keysOn !== before) { slips++; RenderPulse.setKey(1, 1); }
  }
}
claim(seen >= 300, `drove ${seen} verdicts — enough to see a 1% fault`);
claim(slips === 0, `${slips} spurious steps in ${seen} verdicts at rate 0.5 (was 7 in 1800 at MIN_PAINTS 3)`);

// ── 5. IT CANNOT MUTE THE SCREEN ──────────────────────────────────────────
arm();
for (let i = 1; i < 60; i++) RenderPulse.setKey(i, 0);
RenderPulse.setKey(0, 1);
r = runPhase(3);
claim(RenderPulse.keysOn >= 1, `floor holds at ${RenderPulse.keysOn} key — never mutes the screen`);
claim(r.rec.move === 'floor', `move recorded as '${r.rec.move}', expected 'floor'`);

// ── 6. ONE MASK, ONE WRITER ───────────────────────────────────────────────
// The piano releases whichever controller is not being tapped. This proves the
// other half — that M1 stands down even when ADAPT is switched on from the
// console, a recipe, or anywhere the piano is not involved.
arm();
PulseAdapt.enable();
AutoM1.tick(phaseClock());
claim(!AutoM1.isOn, 'M1 stands down when ADAPT is holding, from any source');
PulseAdapt.disable();

// ── 7. THE EVIDENCE SURVIVES THE DECISION (P.6) ───────────────────────────
arm();
RenderPulse.allKeysOn();
r = runPhase(2);
const L = AutoM1.lastSample;
claim(!!L, 'a decision was recorded');
if (L) {
  claim(L.seq > 0, `record carries a monotonic id (seq ${L.seq}), not just a rounded ms`);
  claim([1, 3, 5, 7, 10].includes(L.window), `window ${L.window} came from the declared set`);
  claim(L.paints > 0 && L.starved >= 0, 'record holds the raw counts behind the rate');
  claim(typeof L.key === 'number' || L.key === null, 'record names which key moved');
  claim(L.ceiling === AutoM1.ceiling, 'record carries the ceiling it decided against');
}
AutoM1.disable();

for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
