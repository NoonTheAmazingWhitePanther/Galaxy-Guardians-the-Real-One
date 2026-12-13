// check-red.mjs — the bot test for RED (rp_red.js).
//
// RED has no averaging and no deadband, so there is no statistical claim to
// check. What there IS to check is that it cuts the RIGHT keys, gives back
// exactly what it took, refuses to mute the screen, and cannot be provoked
// into eating the whole mask by a clock that jumped. All of that is provable
// with no canvas and no device.
//
// What is NOT checked here, deliberately: whether RED settles. It is designed
// to oscillate and that is the whole experiment — `churn` reports it and the
// POCO decides whether the shimmer is tolerable. A test that asserted RED
// converges would be asserting a property it was built not to have.
//
//   node scripts/check-red.mjs
//
// Exit 0 = every claim held. Exit 1 = a named claim did not.
globalThis.window = globalThis;

const bad = [], ok = [];
const claim = (cond, msg) => (cond ? ok : bad).push(msg);

const { RenderPulse } = await import('../js/core/co_render-pulse.js');
const { PulseAdapt }  = await import('../js/core/render-pulse/rp_adapt.js');
const { AutoM1 }      = await import('../js/core/render-pulse/rp_auto-m1.js');
const { Red }         = await import('../js/core/render-pulse/rp_red.js');

const mask = () => { const a = []; for (let i = 0; i < 60; i++) if (RenderPulse.isKeyOn(i)) a.push(i); return a; };

/** Land a paint on `beat`, having skipped everything since the last one. */
function paintAt(beat) { RenderPulse._lastBeatRendered = beat; Red.tick(); }

/**
 * Start a clean RED at a known spacing and return the beat it is synced to.
 *
 * Absolute beat numbers do not work across blocks. enable() anchors itself to
 * wherever the LAST block left the paint pointer, so a block that then paints
 * at beat 400 may be declaring a gap of 4 or a gap of 92 depending on what ran
 * before it — and a gap of 92 cuts ninety keys. One block's cleanup became the
 * next block's mass extinction, and the assertion that caught it read like a
 * bug in the bank logic rather than in the harness. Every block anchors itself
 * from here now.
 */
function armRed(sp) {
  Red.disable();
  RenderPulse.allKeysOn();
  Red.enable(sp);
  return RenderPulse.lastPaintedBeat;
}

RenderPulse._t0 = performance.now() - 100000;

// ── 1. IT CUTS THE KEYS THAT WENT RED, NOT KEYS IN GENERAL ───────────────
// The whole argument for RED over M1. If a workload always lands on beats
// 11-13, those are the beats that must go dark — removing three others would
// leave the phase collision exactly where it was.
RenderPulse.allKeysOn();
Red.enable();
paintAt(10);            // establish a paint
paintAt(14);            // beats 11,12,13 were ON and went dark
let m = mask();
claim(!m.includes(11) && !m.includes(12) && !m.includes(13), 'the three starved beats were cut');
claim(m.length === 57, `exactly three keys cut (${m.length} on, expected 57)`);
claim(m.includes(10) && m.includes(14), 'the beats that DID paint were left alone');
claim(Red.held === 3, `RED holds ${Red.held} keys, expected 3`);

// ── 2. A CLEAN PAINT FILLS ONE BACK, OLDEST FIRST ────────────────────────
// Filling back the most recent cut sends it into the load that just cut it.
// Oldest first spreads recovery and gives conditions time to have changed.
paintAt(15);            // gap of 1 — nothing owed, nothing missed
m = mask();
claim(m.includes(11), 'the OLDEST dark key came back first');
claim(!m.includes(12) && !m.includes(13), 'only one key came back, not all of them');
claim(Red.held === 2, `RED holds ${Red.held} after one fill, expected 2`);

// ── 3. A GAP WITH NOTHING ON IN IT IS NOT STARVATION ─────────────────────
// Beats 12 and 13 are already off, so passing over them owes nobody anything.
// A controller that read "gap > 1" as failure would keep cutting forever on a
// mask it had already sparsened — the exact mistake that makes `beatsMissed`
// the wrong signal for a per-key controller.
const heldBefore = Red.held;
paintAt(11);            // wrap forward; 12,13 are dark, so nothing is owed
claim(Red.held <= heldBefore, 'passing over already-dark beats did not cut anything new');

// ── 4. THE RECEIPT IS SETTLED ON DISABLE ─────────────────────────────────
// RED only ever subtracts, and it records what it took — so "what it borrowed"
// is well defined and it gives it back. Leaving keys dark after the user
// switched the controller off would be a mask nobody chose.
RenderPulse.allKeysOn();
Red.disable(); Red.enable();
RenderPulse.setKey(40, 0);          // the USER turns this one off, by hand
paintAt(20); paintAt(24);           // RED cuts 21,22,23
claim(!mask().includes(40), 'the user key is still off while RED runs');
Red.disable();
m = mask();
claim(m.includes(21) && m.includes(22) && m.includes(23), 'disable() restored every key RED took');
claim(!m.includes(40), 'disable() did NOT restore the key the user turned off — RED never took it');
claim(Red.held === 0, 'RED holds nothing after disable');

// ── 5. THE FLOOR ─────────────────────────────────────────────────────────
RenderPulse.allKeysOn();
Red.enable();
paintAt(0);
paintAt(59);                        // 58 ON beats starve in one go
paintAt(118);                       // wrap round and try to take the rest
claim(RenderPulse.keysOn === 1, `floor held at exactly ${RenderPulse.keysOn} key — never mutes the screen`);

// ── 6. THE SUSPENDED CLOCK ───────────────────────────────────────────────
// After a tab-away or a paused debugger the gap is thousands of beats. That is
// a stopped clock, not starvation. Without the 240 cap, returning to the tab
// would slam the whole mask shut in a single frame — the same trap
// markRendered already guards, for the same reason.
Red.disable();
RenderPulse.allKeysOn();
Red.enable();
paintAt(200);
paintAt(206);                       // give RED something to be holding first
const beforeTabAway = RenderPulse.keysOn;
const heldBeforeGap = Red.held;
paintAt(100206);                    // ~100k beats of "gap"
claim(RenderPulse.keysOn === beforeTabAway,
  `a 100k-beat gap moved the mask in NEITHER direction (${beforeTabAway} → ${RenderPulse.keysOn})`);
// The first draft of rp_red.js passed the cut half of this and failed the fill
// half: it refused to read the gap as starvation, then read `starved === 0` as
// cleanliness and climbed. Zero seen and zero observable are different states.
claim(Red.held === heldBeforeGap && heldBeforeGap > 0,
  `and RED still holds its ${heldBeforeGap} keys — it resynced, it did not reset or climb`);

// The mirror of the same fault. RenderPulse re-anchors its grid on an hz
// change (battery saver, monitor plugged in) and the beat index goes
// BACKWARDS. A negative gap is a restarted clock, not a clean frame.
const heldBeforeBack = Red.held;
paintAt(5);                         // the index jumps backwards
claim(Red.held === heldBeforeBack, `a backwards jump moved nothing (${heldBeforeBack} held, still ${Red.held})`);

// ── 7. RED IS A LAYER, NOT A RIVAL (GG442) ───────────────────────────────
// RED used to stand down for ADAPT and M1. It no longer does: they are METHODS
// that write all 60 keys, RED SUBTRACTS from whatever they wrote, and those two
// things compose. What must be proven is that composing corrupts neither.
Red.disable(); RenderPulse.allKeysOn(); Red.enable(1);
PulseAdapt.enable();
Red.tick();
claim(Red.isOn, 'RED keeps running while ADAPT holds the board');
PulseAdapt.disable();
AutoM1.enable();
Red.tick();
claim(Red.isOn, 'RED keeps running while M1 holds the board');
AutoM1.disable();

// THE RECEIPT IS RELATIVE TO THE BASE IT WAS TAKEN FROM. The assertion the
// whole layering rests on. RED cuts three keys, then a method rewrites all 60.
// Restoring against the NEW base would switch on keys that method deliberately
// turned off — RED would be undoing the thing it is meant to be assisting.
let lb = armRed(1);
paintAt(lb += 4);
claim(Red.held === 3, `RED holds ${Red.held} keys before the method writes`);
RenderPulse.everyNth(3);                 // a method redefines the board
const afterMethod = mask().length;
Red.tick();
claim(Red.held === 0, `a foreign write dropped the receipt (${Red.held} held)`);
claim(Red.debugInfo.released >= 1, `and it was counted (released ${Red.debugInfo.released})`);
claim(mask().length === afterMethod, "the method's pattern was left exactly as declared");
Red.disable();
claim(mask().length === afterMethod, 'disable() after a release put nothing back — nothing was owed');

// RED'S OWN EDITS ARE NOT FOREIGN. If _syncBase could not tell RED's write from
// anyone else's, RED would release its receipt on every cut it made and could
// never fill anything back at all.
let ob = armRed(1);
paintAt(ob += 4);
const ownedNow = Red.held;
const relNow = Red.debugInfo.released;
paintAt(++ob);                            // a clean paint — should FILL, not release
claim(Red.debugInfo.released === relNow, 'RED did not read its own cut as a foreign write');
claim(Red.held === ownedNow - 1, `and the fill still happened (${ownedNow} → ${Red.held})`);
Red.disable();

// ── 8. THE RETURN SPACING ────────────────────────────────────────────────
// RED cuts instantly at every setting and returns on every Nth clean paint.
// Asymmetry is the whole design: a cut is evidence, a return is a guess, and
// only the guess gets made to wait.
for (const sp of [1, 2, 3, 4]) {
  let b = armRed(sp);
  claim(Red.spacing === sp, `enable(${sp}) sets spacing ${Red.spacing}`);

  b += 4;
  paintAt(b);                       // three ON beats starve -> three cuts
  const held = Red.held;
  claim(held === 3, `spacing ${sp}: cut is instant regardless (${held} held)`);

  // Feed exactly (sp - 1) clean paints: not enough for a fill at this setting.
  for (let i = 0; i < sp - 1; i++) paintAt(++b);
  claim(Red.held === held, `spacing ${sp}: ${sp - 1} clean paints returned nothing`);

  paintAt(++b);                     // the Nth clean paint — one comes back
  claim(Red.held === held - 1, `spacing ${sp}: the ${sp}th clean paint returned exactly one`);
}

// A CUT SPENDS THE BANK. Air earned before the frame broke did not survive it.
let bb = armRed(3);
paintAt(bb += 4);                   // three cuts
const held3 = Red.held;
paintAt(++bb); paintAt(++bb);       // two clean — one short of a fill at 3
const beforeBreak = Red.held;
paintAt(bb += 4);                   // starvation: three more cuts, bank spent
paintAt(++bb); paintAt(++bb);       // two clean again — still one short of 3
claim(held3 === 3 && beforeBreak === 3, `banked two clean paints without filling (${beforeBreak} held)`);
claim(Red.held === 6, `a cut reset the bank — 6 held, no fill on calm the break disproved (${Red.held})`);

// TAPPING THE LIT SETTING TURNS RED OFF; A DIFFERENT ONE RETUNES IT LIVE.
let rb = armRed(2);
paintAt(rb += 4);
const beforeRetune = Red.held;
Red.toggle(4);
claim(Red.isOn && Red.spacing === 4, 'tapping a different setting retunes without stopping');
claim(Red.held === beforeRetune, `retune kept the ${beforeRetune} keys it had converged on`);
Red.toggle(4);
claim(!Red.isOn, 'tapping the lit setting turns RED off');
claim(RenderPulse.keysOn === 60, 'and the receipt was still settled on the way out');

// ── 9. CHURN IS REPORTED, NOT SUPPRESSED ─────────────────────────────────
// RED is built to oscillate. The number that says how much is the deliverable.
RenderPulse.allKeysOn();
Red.disable(); Red.enable(1);
for (let i = 1; i < 40; i++) paintAt(i * 3);      // steady starvation, every paint
claim(Red.churn > 0, `churn reads ${Red.churn} under constant cutting — the shimmer is measured`);
Red.disable();

for (const m2 of ok)  console.log('  PASS  ' + m2);
for (const m2 of bad) console.log('  FAIL  ' + m2);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
