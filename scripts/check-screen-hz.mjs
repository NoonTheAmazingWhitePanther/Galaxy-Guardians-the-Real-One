/**
 * scripts/check-screen-hz.mjs
 *
 * ═══ THE PANEL MUST NOT FOLLOW THE APP ═══════════════════════════════════
 *
 *   node scripts/check-screen-hz.mjs
 *
 * THE BUG THIS GUARDS. gv_screen.js ended _eval with:
 *
 *     else if (raw >= 45) this._hz = Math.round(raw);
 *
 * Doubled frames on a 90Hz panel put p10 near 22ms, raw computes to 45, nothing
 * in COMMON matches it, and that line adopted 45 AS THE PANEL. bakeFrames
 * follows effectiveHz; re_sun-atlas._keyOf() carries bakeFrames in its cache
 * key. So the sun rebaked, the rebake dropped frames, the drop held raw at 45,
 * and the loop ran with a ~3s period. On the device it read as the starmap
 * re-clamping every few seconds.
 *
 * ═══ ru_06 · THE CHECK MUST NOT SHARE THE BUG ════════════════════════════
 *
 * This does NOT re-implement the matching rule and then agree with itself. It
 * imports the REAL ScreenGov, feeds it REAL delta streams through its own
 * tick(), and asserts on hz and on bakeFrames — the consumer whose movement
 * was the actual damage. Replaying the exact oscillation and asserting ZERO
 * panel changes is the test; everything else is a corner of it.
 *
 * ═══ AND IT MUST ASK THE CODE, NOT THE COMMENTS ══════════════════════════
 *
 * The first version asserted the dead `raw >= 45` line was gone and MATCHED ITS
 * OWN COMMENT about the dead line — the fix documents what it removed, so the
 * string is still in the file and always will be. Comments are stripped before
 * that question is asked. A gate reading prose is a gate reading its own hand.
 *
 * Paths are repo-relative from import.meta.url. Deterministic: no randomness,
 * so 3 consecutive runs is the standard this earns, not 30.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
const J = (...p) => join(HERE, ...p);

let P = 0, F = 0;
const t = (n, c, d = '') => { c ? P++ : F++; console.log(`${c ? 'PASS  ' : 'FAIL  '}${n}${d ? '   ' + d : ''}`); };
const slurp = (p) => { try { return existsSync(p) ? readFileSync(p, 'utf8') : null; } catch { return null; } };

// Comments out, code in. See the header.
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/.*$/gm, '');

const GV = J('js/core/governor/gv_screen.js');
const gvSrc = slurp(GV);
t('gv_screen.js is readable', gvSrc !== null, GV);
if (gvSrc === null) { console.log(`\n${P} PASS / ${F} FAIL`); process.exit(1); }

let G = null;
try { G = (await import(pathToFileURL(GV).href)).ScreenGov; }
catch (e) { t('gv_screen.js imports in Node', false, String(e.message).slice(0, 70)); }
if (!G) { console.log(`\n${P} PASS / ${F} FAIL`); process.exit(1); }

// ── driving the real thing ────────────────────────────────────────────────
// The harness advances a synthetic `now` by the same deltas it feeds, so the
// real tick() runs its real delta filter with no timers and no waiting.
//
// feed() PINS _lastEval so tick() does not also self-evaluate on its own 2s
// schedule. That is not a dodge — the first version let it, and a 240-frame
// feed silently landed two or three extra evaluations, which made a
// one-evaluation hysteresis test pass three evaluations' worth of evidence and
// report green. Counting evaluations is the entire subject here, so the count
// has to be the harness's and not a side effect. tick()'s own scheduling is
// asserted separately, below.
let now = 0;
function reset(hz) {
  G._deltas = []; G._hz = hz; G._rawHz = hz;
  G._lastT = 0; G._lastEval = 0;
  G._cand = null; G._candN = 0;
  G._frozen = false; G._changes = 0; G._rejected = 0; G._lastReject = 0;
  now = 0;
}
const feed = (ms, n) => { for (let i = 0; i < n; i++) { now += ms; G.tick(now); G._lastEval = now; } };
const evalNow = () => G._eval();

// ── the constants ─────────────────────────────────────────────────────────
t('MIN_PANEL exists and sits above 50', G.MIN_PANEL >= 55, String(G.MIN_PANEL));
t('CONFIRM requires more than one eval', G.CONFIRM >= 3, String(G.CONFIRM));
t('freeze is a function', typeof G.freeze === 'function');
t('thaw is a function', typeof G.thaw === 'function');
t('the dead raw>=45 line is gone from the CODE', !/raw\s*>=\s*45/.test(stripComments(gvSrc)));
t('the fix documents the line it removed', /raw >= 45/.test(gvSrc));

// ── THE OSCILLATION, REPLAYED ─────────────────────────────────────────────
// Alternating 11.11ms and 22.22ms blocks is exactly what the device did.
reset(90);
let flips = 0;
for (let cycle = 0; cycle < 12; cycle++) {
  const before = G.hz;
  G._deltas = [];
  feed(cycle % 2 ? 22.22 : 11.11, 240);
  evalNow();
  if (G.hz !== before) flips++;
}
t('90/45 oscillation produces ZERO panel changes', flips === 0, 'flips=' + flips);
t('_changes stayed at 0 across the storm', G._changes === 0, String(G._changes));
t('the rejections were COUNTED, not swallowed', G._rejected > 0, String(G._rejected));

// ── THE CONSUMER THAT CAUSED THE REBAKE STORM ─────────────────────────────
// bakeFrames holding steady is the assertion that means no atlas rebake. This
// is the one that matters: hz is the cause, bakeFrames is the damage.
reset(90); feed(11.11, 240); for (let i = 0; i < G.CONFIRM; i++) evalNow();
const bf1 = G.bakeFrames;
G._deltas = []; feed(22.22, 240); for (let i = 0; i < 6; i++) evalNow();
t('bakeFrames is stable across the storm (no atlas rebake)', G.bakeFrames === bf1, `${bf1} -> ${G.bakeFrames}`);

// ── BELOW THE FLOOR IS NEVER A PANEL ──────────────────────────────────────
reset(90); G._deltas = []; feed(33.33, 240); for (let i = 0; i < 6; i++) evalNow();
t('30fps never becomes a 30Hz panel', G.hz === 90, 'hz=' + G.hz);
reset(90); G._deltas = []; feed(20.0, 240); for (let i = 0; i < 6; i++) evalNow();
t('50fps never becomes a 50Hz panel', G.hz === 90, 'hz=' + G.hz);
reset(90); G._deltas = []; feed(22.22, 240); for (let i = 0; i < 6; i++) evalNow();
t('45fps never becomes a 45Hz panel', G.hz === 90, 'hz=' + G.hz);

// ── A REAL CHANGE STILL LANDS, WITH SUSTAINED EVIDENCE ────────────────────
reset(90); G._deltas = []; feed(16.67, 240);
evalNow();
t('one 60Hz eval does NOT commit (hysteresis)', G.hz === 90, 'hz=' + G.hz);
evalNow(); evalNow();
t('three agreeing evals DO commit 90 -> 60', G.hz === 60, 'hz=' + G.hz);
t('the commit was counted', G._changes === 1, String(G._changes));

// ── AN UNUSUAL PANEL ABOVE THE FLOOR STILL WORKS ──────────────────────────
reset(60); G._deltas = []; feed(1000 / 85, 240); for (let i = 0; i < G.CONFIRM; i++) evalNow();
t('an 85Hz panel is adopted (unusual but plausible)', G.hz === 85, 'hz=' + G.hz);

// KNOWN AND DELIBERATELY UNCHANGED. COMMON matches upward within 12%, so 100Hz
// falls inside the band around 90 and is read as 90. That is pre-existing
// behaviour, it predates the oscillation fix, and widening a matching band
// while fixing a feedback loop is how one repair becomes two bugs. It is
// ASSERTED so that changing it later is a decision and not a surprise.
reset(60); G._deltas = []; feed(1000 / 100, 240); for (let i = 0; i < G.CONFIRM; i++) evalNow();
t('KNOWN: 100Hz is swallowed by the 12% band around 90', G.hz === 90, 'hz=' + G.hz);

// ── tick() STILL EVALUATES ON ITS OWN SCHEDULE ────────────────────────────
// feed() pins _lastEval, so this proves the thing feed() suppresses is real.
reset(90); G._deltas = [];
for (let i = 0; i < 240; i++) { now += 16.67; G.tick(now); }
t('tick() self-evaluates past its 2s period', G._cand !== null || G._rejected > 0,
  `cand=${G._cand} rejected=${G._rejected}`);

// ── A WOBBLING CANDIDATE NEVER COMMITS ────────────────────────────────────
// Hysteresis has to count CONSECUTIVE agreement, not a tally. Alternating
// candidates that each appear often must still never reach CONFIRM.
reset(90);
for (let i = 0; i < 10; i++) {
  G._deltas = []; feed(i % 2 ? 16.67 : 1000 / 75, 240); evalNow();
}
t('alternating candidates never reach CONFIRM', G.hz === 90, 'hz=' + G.hz);

// ── FREEZE ────────────────────────────────────────────────────────────────
reset(90); G.freeze(); G._deltas = []; feed(16.67, 240); for (let i = 0; i < 6; i++) evalNow();
t('frozen: hz holds through a real 60Hz stream', G.hz === 90, 'hz=' + G.hz);
t('frozen: nothing committed', G._changes === 0, String(G._changes));
G.thaw(); for (let i = 0; i < G.CONFIRM; i++) evalNow();
t('thawed: the change then lands', G.hz === 60, 'hz=' + G.hz);
t('freeze() returns the pinned rate', typeof G.freeze() === 'number'); G.thaw();
reset(90); G.freeze(); G._deltas = []; feed(33.33, 240); for (let i = 0; i < 4; i++) evalNow();
t('frozen: rejections are still DETECTED and reported', G._rejected > 0, String(G._rejected));

// ── THE CONSUMERS MUST ACTUALLY PIN IT ────────────────────────────────────
const prime = slurp(J('js/debug/ai/ai_prime.js'));
const hello = slurp(J('js/debug/ai/ai_hello.js'));
t('ai_prime.js is readable', prime !== null);
t('ai_hello.js is readable', hello !== null);
if (prime) {
  const c = stripComments(prime);
  t('prime freezes the panel for the run', /ScreenGov\.freeze\?\.\(\)/.test(c));
  t('prime thaws in a finally', /finally\s*\{[\s\S]{0,120}ScreenGov\.thaw/.test(c));
  t('prime reports what the detector did', /_primeDetectorNote\s*\(/.test(c));
  t('prime no longer calls the panel a fact about glass', !/read from the glass/.test(prime));
}
if (hello) {
  const c = stripComments(hello);
  t('hello freezes the panel for the run', /ScreenGov\.freeze\?\.\(\)/.test(c));
  t('hello thaws in a finally', /finally\s*\{[\s\S]{0,120}ScreenGov\.thaw/.test(c));
}

console.log(`\n${P} PASS / ${F} FAIL`);
process.exit(F ? 1 : 0);
