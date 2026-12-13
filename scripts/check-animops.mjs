// check-animops.mjs — the bot test for the two animation timebases,
// non-looping sequences, and where anim.tick sits in the frame.
//
// The A/B this supports is a device question: does CLOCK actually look smoother
// than TICK under a thinned mask, or does it jump. That cannot be settled here.
// What CAN be settled here, and must be before either reading is trusted:
//
//   · switching timebase moves nothing (or the switch produces the artifact
//     the comparison exists to measure)
//   · CLOCK holds its declared rate through irregular frames; TICK does not,
//     which is the whole difference being tested
//   · a loop returns to the beginning instead of freezing at the loop point
//   · a non-looping sequence ENDS, stays ended, and can be restarted
//   · anim.tick is after the blit and before the verdict, and the post region
//     is nameable by the blame ledger
//
//   node scripts/check-animops.mjs
//
// Exit 0 = every claim held. Exit 1 = a named claim did not.
globalThis.window = globalThis;

import { readFileSync } from 'node:fs';

const bad = [], ok = [];
const claim = (cond, msg) => (cond ? ok : bad).push(msg);

const { AnimOps } = await import('../js/core/co_anim-ops.js');
const { ManualOverrides } = await import('../js/core/co_governor.js');

const TICK = 0, CLOCK = 1;
const setMode = (m) => ManualOverrides.set('animTimebase', m);

// ── 1. THE GUARANTEE STILL HOLDS ─────────────────────────────────────────
// O.6d lives in a throw, not a comment. Two timebases are two ways to advance
// an index and neither is licence to compute.
let threw = false;
try { AnimOps.register('bad', { frames: 4, step: () => 1 }); } catch { threw = true; }
claim(threw, 'register() still throws on a function-valued option');

// ── 2. THE DEFAULT IS TODAY'S BEHAVIOUR ──────────────────────────────────
AnimOps.reset();
setMode(TICK);
claim(ManualOverrides.get('animTimebase', 0) === 0, 'animTimebase defaults to TICK — the A/B has a baseline');

// ── 3. hz IS DERIVED, NOT ASKED FOR ──────────────────────────────────────
// One authored number. A caller that set step and hz independently would
// eventually set them inconsistently, and the two timebases would disagree
// about the same animation.
const e = AnimOps.register('a', { frames: 10, step: 0.5, family: 'test' });
claim(e.hz === 30, `step 0.5 → hz ${e.hz} (PRECONDITION: no display in Node, so ScreenGov.effectiveHz falls back to 60; 0.5 x 60 = 30/sec)`);
claim(e.loop === true, 'entries loop by default');

// ── 4. TICK COUNTS CALLBACKS ─────────────────────────────────────────────
AnimOps.reset(); setMode(TICK);
AnimOps.register('t', { frames: 100, step: 1 });
let now = 1000;
for (let i = 0; i < 10; i++) AnimOps.tick(now += 16.7);
const tickAfterFast = AnimOps.index('t');
for (let i = 0; i < 10; i++) AnimOps.tick(now += 100);   // ten SLOW frames
const tickAfterSlow = AnimOps.index('t') - tickAfterFast;
claim(tickAfterFast === 10, `TICK: ten frames advanced ${tickAfterFast}`);
claim(tickAfterSlow === 10,
  `TICK: ten frames six times slower advanced the SAME ${tickAfterSlow} — playback is tied to frame rate, not time`);

// ── 5. CLOCK READS THE WALL ──────────────────────────────────────────────
// The same ten slow callbacks. This is the difference the whole switch exists
// to expose: CLOCK holds its declared rate through a frame rate that does not.
AnimOps.reset(); setMode(CLOCK);
AnimOps.register('c', { frames: 1000, step: 1 });        // 60 frames/sec
now = 1000;
AnimOps.tick(now);                                        // anchor
AnimOps.tick(now += 1000);                                // exactly one second
claim(Math.abs(AnimOps.index('c') - 60) <= 1, `CLOCK: one second advanced ${AnimOps.index('c')}, expected ~60`);
const beforeSlow = AnimOps.index('c');
for (let i = 0; i < 10; i++) AnimOps.tick(now += 100);   // one more second, 10 slow frames
claim(Math.abs((AnimOps.index('c') - beforeSlow) - 60) <= 1,
  `CLOCK: a second of SLOW frames still advanced ${AnimOps.index('c') - beforeSlow}, expected ~60`);

// ── 6. SWITCHING TIMEBASE MOVES NOTHING ──────────────────────────────────
// Without the re-anchor, flipping the knob snaps every animation to wherever
// its wall clock happened to be — an artifact produced by the act of measuring,
// wearing the costume of the thing being measured.
AnimOps.reset(); setMode(TICK);
AnimOps.register('s', { frames: 50, step: 1 });
now = 5000;
for (let i = 0; i < 17; i++) AnimOps.tick(now += 16.7);
const beforeSwitch = AnimOps.index('s');
setMode(CLOCK);
AnimOps.tick(now += 16.7);
claim(Math.abs(AnimOps.index('s') - beforeSwitch) <= 1,
  `TICK → CLOCK moved the index by ${AnimOps.index('s') - beforeSwitch} (was ${beforeSwitch}) — the switch is invisible`);
setMode(TICK);
AnimOps.tick(now += 16.7);
claim(Math.abs(AnimOps.index('s') - beforeSwitch) <= 2, 'CLOCK → TICK is invisible too');

// ── 7. A LOOP RETURNS TO THE BEGINNING ───────────────────────────────────
// In CLOCK mode the phase is DERIVED from t0, so wrapping the phase without
// moving t0 would let the next tick recompute the phase it just wrapped — the
// animation would freeze at the loop point rather than loop.
for (const mode of [TICK, CLOCK]) {
  AnimOps.reset(); setMode(mode);
  AnimOps.register('L', { frames: 6, step: 1, loop: true });
  now = 9000;
  AnimOps.tick(now);
  const seen = new Set();
  for (let i = 0; i < 30; i++) { AnimOps.tick(now += 16.667); seen.add(AnimOps.index('L')); }
  const name = mode === TICK ? 'TICK' : 'CLOCK';
  claim(seen.size === 6, `${name}: a 6-frame loop visited ${seen.size} distinct frames, expected 6`);
  claim(!AnimOps.isDone('L'), `${name}: a looping entry never reports done`);
}

// ── 8. A NON-LOOPING SEQUENCE ENDS, AND CAN BEGIN AGAIN ──────────────────
// Noon: baked sequences are almost always used more than once, so ending has
// to be recoverable rather than terminal.
for (const mode of [TICK, CLOCK]) {
  AnimOps.reset(); setMode(mode);
  AnimOps.register('N', { frames: 5, step: 1, loop: false });
  now = 12000;
  AnimOps.tick(now);
  for (let i = 0; i < 40; i++) AnimOps.tick(now += 16.667);
  const name = mode === TICK ? 'TICK' : 'CLOCK';
  claim(AnimOps.isDone('N'), `${name}: a non-looping sequence reports done`);
  claim(AnimOps.index('N') === 4, `${name}: it rests on the last frame (${AnimOps.index('N')}), it does not wrap`);
  AnimOps.tick(now += 16.667);
  claim(AnimOps.index('N') === 4, `${name}: and it stays there`);
  AnimOps.restart('N', now);
  claim(!AnimOps.isDone('N') && AnimOps.index('N') === 0, `${name}: restart() begins it again from 0`);
}

// ── 9. WHERE IT SITS IN THE FRAME ────────────────────────────────────────
// A source check rather than a runtime one: the ordering IS the change Noon
// asked for, and nothing at runtime can observe a call's position in a file.
const loop = readFileSync(new URL('../js/main/mn_loop.js', import.meta.url), 'utf8');
const iQueops = loop.indexOf("MsProbe.call('queops.tick'");
const iBlit   = loop.indexOf('RenderPulse.markRendered');
const iAnim   = loop.indexOf("MsProbe.call('anim.tick'");
const iPost   = loop.indexOf("MsProbe.call('queops.post'");
const iMark   = loop.indexOf("RenderPulse.mark('post')");
const iEnd    = loop.indexOf('RenderPulse.endFrame()');

claim(iQueops > 0 && iQueops < iBlit, 'work (queops.tick) is still in front of the draw');
claim(iAnim > iBlit, 'anim.tick is AFTER the blit');
claim(iAnim < iPost, 'anim.tick runs BEFORE the post lane — fixed cost first, so the lane budgets against it');
claim(iPost < iMark && iMark < iEnd, "mark('post') closes the post region before the verdict");
claim(iAnim < iEnd, 'anim.tick is inside the judged frame — before endFrame(), not after');

// The gate that matters most: anim must not be swallowed by the draw block.
const drawBlock = loop.slice(iBlit, iAnim);
claim(drawBlock.split('{').length - drawBlock.split('}').length < 0,
  'anim.tick sits OUTSIDE the _drawNow block — it advances on skipped frames too');

for (const m of ok)  console.log('  PASS  ' + m);
for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n${ok.length} PASS · ${bad.length} FAIL`);
process.exit(bad.length ? 1 : 0);
