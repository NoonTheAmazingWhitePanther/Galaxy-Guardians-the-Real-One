// check-post-buffer.mjs — a buffer that never defers anything is a decoration.
//
// The Post Process Buffer makes exactly one kind of claim: that a result landed
// on the beat it was allowed to, and that when it did not, the buffer said so.
// Both failures are silent on a phone — a late frame looks like the device and
// a starved registrant looks like a broken producer. So the properties asserted
// here are about ADMISSION, DEFERRAL and the LEDGER, not about pixels.
//
// GATE INDEPENDENCE (P.6): this file does not import _budgetMs or read the
// module's own arithmetic to predict what it should admit. It sets a known
// per-registrant cost through spend(), counts what comes back out of fetch(),
// and compares against a budget it computes itself from the knobs. A different
// question, asked in a different unit than the thing under test.
//
//   node scripts/check-post-buffer.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

globalThis.window = undefined;

const { PostBuffer, KIND } = await import('../js/core/co_post-buffer.js');
const { ManualOverrides }  = await import('../js/core/co_governor.js');
const { RenderPulse }      = await import('../js/core/co_render-pulse.js');

const setK = (k, v) => ManualOverrides.set(k, v);
const reset = () => { PostBuffer.clear(); };

// ── 1 · THE KNOB ROUND-TRIP ───────────────────────────────────────────────
// Every knob must be declared and must survive set-then-get, not merely read
// its default. A default-read passes on a knob that was never declared at all.
for (const [k, v] of [['ppbOn', 1], ['ppbPadMs', 2.5], ['ppbAdapt', 0],
                      ['ppbLateWindow', 64], ['ppbMaxDefers', 12]]) {
  setK(k, v);
  claim(ManualOverrides.get(k) === v, `${k} round-trips through the knob table (${v})`);
}
setK('ppbPadMs', 1.0); setK('ppbLateWindow', 120); setK('ppbMaxDefers', 30);

// ── 2 · A DEADLINE OF ZERO IS REFUSED ─────────────────────────────────────
reset();
for (const d of [0, -1, NaN, undefined, 'soon']) {
  let threw = false;
  try { PostBuffer.declare('x', { deadlineMs: d }); } catch (_) { threw = true; }
  claim(threw, `declare refuses deadlineMs=${String(d)} — a registrant that cannot be late proves nothing`);
}
claim(PostBuffer.registrants === 0, 'a refused declare leaves no registrant behind');

// ── 3 · OFF IS PASS-THROUGH ───────────────────────────────────────────────
// Off must be the engine as it was. Not "nearly", not "equivalent": every
// ready result lands on the beat it was readied, and nothing is deferred.
reset();
setK('ppbOn', 0); setK('ppbAdapt', 0);
for (let i = 0; i < 12; i++) PostBuffer.declare(`p${i}`, { kind: KIND.IMAGE, deadlineMs: 100 });
for (let i = 0; i < 12; i++) { PostBuffer.spend(`p${i}`, 50); PostBuffer.ready(`p${i}`, i); }
let got = PostBuffer.fetch(0);
claim(got.length === 12, `OFF admits every ready result in one beat (${got.length}/12)`);
claim(PostBuffer._deferred === 0, 'OFF defers nothing, however expensive the registrants claim to be');
claim(PostBuffer.pending === 0, 'OFF leaves nothing pending');

// ── 4 · ON ADMITS BY COST AGAINST THE BEAT ────────────────────────────────
// The budget is computed here, independently: interval minus pad.
const interval = Number.isFinite(RenderPulse?.interval) ? RenderPulse.interval : 16.667;
reset();
setK('ppbOn', 1); setK('ppbPadMs', 1.0);
const budget = Math.max(0.5, interval - 1.0);
const COST = 2.0;
const expect = Math.floor(budget / COST) || 1;
for (let i = 0; i < 40; i++) PostBuffer.declare(`c${i}`, { kind: KIND.IMAGE, deadlineMs: 1e6 });
// Drive the EMA to the known cost before any admission decision is made.
for (let i = 0; i < 40; i++) for (let r = 0; r < 200; r++) PostBuffer.spend(`c${i}`, COST);
for (let i = 0; i < 40; i++) PostBuffer.ready(`c${i}`, i, 0);
got = PostBuffer.fetch(0);
claim(got.length === expect,
  `ON admits ${expect} at ${COST}ms into a ${budget.toFixed(2)}ms budget (got ${got.length})`);
claim(PostBuffer.pending === 40 - expect, `the rest stay pending (${PostBuffer.pending})`);
claim(PostBuffer._deferred === 40 - expect, 'every non-admission is counted as a deferral');

// ── 5 · OLDEST WAITING FIRST ──────────────────────────────────────────────
reset();
setK('ppbOn', 1);
PostBuffer.declare('late', { deadlineMs: 1e6 });
PostBuffer.declare('early', { deadlineMs: 1e6 });
PostBuffer.spend('late', 40); PostBuffer.spend('early', 40);
PostBuffer.ready('early', null, 0);
PostBuffer.ready('late', null, 5);
got = PostBuffer.fetch(6);
claim(got[0]?.id === 'early', 'the result that has waited longest is admitted first');

// ── 6 · LATE IS MEASURED, NOT ASSUMED ─────────────────────────────────────
reset();
setK('ppbOn', 1);
PostBuffer.declare('slow', { deadlineMs: 10, essential: true });
PostBuffer.ready('slow', null, 0);
got = PostBuffer.fetch(25);
claim(got[0]?.lateMs === 15, `late-by is the age past the deadline (${got[0]?.lateMs})`);
claim(PostBuffer._late === 1, 'a late landing is counted late');
reset();
PostBuffer.declare('quick', { deadlineMs: 10, essential: true });
PostBuffer.ready('quick', null, 0);
got = PostBuffer.fetch(4);
claim(got[0]?.lateMs === 0 && PostBuffer._late === 0, 'a result inside its deadline is not counted late');

// ── 7 · THE TWO FLOORS ────────────────────────────────────────────────────
// Essential never waits, and nothing starves forever.
reset();
setK('ppbOn', 1); setK('ppbMaxDefers', 5);
PostBuffer.declare('hog', { deadlineMs: 1e6 });
PostBuffer.declare('vital', { deadlineMs: 1e6, essential: true });
PostBuffer.declare('small', { deadlineMs: 1e6 });
for (let r = 0; r < 200; r++) { PostBuffer.spend('hog', 1000); PostBuffer.spend('small', 1000); }
let vitalLanded = 0, smallLanded = 0;
for (let beat = 0; beat < 12; beat++) {
  PostBuffer.ready('hog', null, beat * 0.001);
  PostBuffer.ready('vital', null, beat * 0.001);
  PostBuffer.ready('small', null, beat * 0.001);
  for (const g of PostBuffer.fetch(beat)) {
    if (g.id === 'vital') vitalLanded++;
    if (g.id === 'small') smallLanded++;
  }
}
claim(vitalLanded === 12, `an essential registrant lands every beat behind a 1000ms hog (${vitalLanded}/12)`);
claim(smallLanded >= 2, `a starved registrant is forced through by ppbMaxDefers (${smallLanded} landings in 12 beats)`);

// ── 8 · REGION AWARENESS IS A READ ────────────────────────────────────────
// A result bound to a screen rect waits for the beat that repaints it. A
// result bound to no rect is never deferred for that reason.
reset();
setK('ppbOn', 1); setK('ppbMaxDefers', 600);
PostBuffer.declare('tile', { kind: KIND.IMAGE, deadlineMs: 1e6, rect: { x: 300, y: 300, w: 20, h: 20 } });
PostBuffer.declare('words', { kind: KIND.TEXT, deadlineMs: 1e6 });
PostBuffer.ready('tile', null, 0); PostBuffer.ready('words', null, 0);
got = PostBuffer.fetch(0, [{ x: 0, y: 0, w: 100, h: 100 }]);
claim(!got.some(g => g.id === 'tile'), 'an image outside the presented region is deferred');
claim(got.some(g => g.id === 'words'), 'text carries no rect and is never deferred for a region');
got = PostBuffer.fetch(1, [{ x: 250, y: 250, w: 200, h: 200 }]);
claim(got.some(g => g.id === 'tile'), 'the image lands on the beat its region is presented');

// ── 9 · READY IS LAST-WINS ────────────────────────────────────────────────
reset();
setK('ppbOn', 0);
PostBuffer.declare('feed', { deadlineMs: 100 });
PostBuffer.ready('feed', 'stale', 0);
PostBuffer.ready('feed', 'fresh', 1);
got = PostBuffer.fetch(2);
claim(got.length === 1 && got[0].payload === 'fresh',
  'two readies before one fetch present the newer result once, not both in order');

// ── 10 · THE ADAPTER STEERS ONE NUMBER ────────────────────────────────────
reset();
setK('ppbOn', 1); setK('ppbAdapt', 1); setK('ppbPadMs', 1.0); setK('ppbLateWindow', 16);
PostBuffer.declare('miss', { deadlineMs: 1, essential: true });
for (let beat = 0; beat < 40; beat++) { PostBuffer.ready('miss', null, beat * 100); PostBuffer.fetch(beat * 100 + 50); }
const padUp = ManualOverrides.get('ppbPadMs');
claim(padUp > 1.0, `a late run raises the pad (1.0 → ${padUp})`);
reset();
setK('ppbPadMs', 3.0); setK('ppbLateWindow', 16);
PostBuffer.declare('hit', { deadlineMs: 1e6, essential: true });
for (let beat = 0; beat < 40; beat++) { PostBuffer.ready('hit', null, beat * 100); PostBuffer.fetch(beat * 100 + 1); }
const padDown = ManualOverrides.get('ppbPadMs');
claim(padDown < 3.0, `a clean run gives the pad back (3.0 → ${padDown})`);
setK('ppbAdapt', 0); setK('ppbPadMs', 1.0);

// ── 11 · THE TEXT FACE AND THE LEDGER AGREE ───────────────────────────────
// The report is the shipping condition, so it is checked like one: every
// number it prints is read back and compared to the ledger it claims to show.
reset();
setK('ppbOn', 1); setK('ppbAdapt', 0);
PostBuffer.declare('a', { deadlineMs: 5 });
PostBuffer.declare('b', { deadlineMs: 5 });
for (let beat = 0; beat < 6; beat++) {
  PostBuffer.ready('a', null, beat); PostBuffer.ready('b', null, beat);
  PostBuffer.fetch(beat + 20);
}
const txt = PostBuffer.report();
claim(txt.includes('POST BUFFER'), 'the report names itself');
for (const id of ['a', 'b']) claim(new RegExp(`^${id}\\s`, 'm').test(txt), `the report carries a line for ${id}`);
const rowA = txt.split('\n').find(l => l.startsWith('a '));
const numsA = rowA.trim().split(/\s+/);
const regA = PostBuffer.debugInfo;
claim(Number(numsA[4]) === 6, `the printed landed count matches the ledger (${numsA[4]})`);
claim(txt.includes(`landed ${regA.landed}`), 'the printed total matches debugInfo');
claim(/late-rate \d/.test(txt), 'the report states a late-rate rather than implying one');

// ── 12 · CAN-FAIL ─────────────────────────────────────────────────────────
// Every claim above is worthless if the same run passes with the mechanism
// broken. These break it on purpose and assert that the break shows.
{
  // The gate must be able to defer. If the budget were infinite it never would.
  reset(); setK('ppbOn', 1); setK('ppbPadMs', 1.0); setK('ppbMaxDefers', 600);
  for (let i = 0; i < 20; i++) { PostBuffer.declare(`m${i}`, { deadlineMs: 1e6 }); }
  for (let i = 0; i < 20; i++) for (let r = 0; r < 200; r++) PostBuffer.spend(`m${i}`, 100);
  for (let i = 0; i < 20; i++) PostBuffer.ready(`m${i}`, null, 0);
  const n = PostBuffer.fetch(0).length;
  claim(n < 20 && n >= 1, `CAN-FAIL: an over-budget beat admits some and not all (${n}/20)`);
}
{
  // Deferral must be counted. A buffer that defers silently is the failure the
  // whole ledger exists to make visible.
  reset(); setK('ppbOn', 1); setK('ppbMaxDefers', 600);
  PostBuffer.declare('big', { deadlineMs: 1e6 });
  PostBuffer.declare('also', { deadlineMs: 1e6 });
  for (let r = 0; r < 200; r++) { PostBuffer.spend('big', 500); PostBuffer.spend('also', 500); }
  PostBuffer.ready('big', null, 0); PostBuffer.ready('also', null, 0);
  PostBuffer.fetch(0);
  claim(PostBuffer._deferred === 1, 'CAN-FAIL: a deferral that is not counted is detectable');
}
{
  // Two registrants must not share a slot: one id is one ledger row.
  reset(); setK('ppbOn', 0);
  PostBuffer.declare('dup', { deadlineMs: 10 });
  PostBuffer.declare('dup', { deadlineMs: 20, kind: KIND.SOUND });
  claim(PostBuffer.registrants === 1, 'CAN-FAIL: re-declaring an id updates one row, never adds a second');
  PostBuffer.ready('dup', null, 0);
  claim(PostBuffer.fetch(0).length === 1, 'CAN-FAIL: a re-declared id lands once, not twice');
}
{
  // THE FLOOR MUST NOT OUTRANK THE ADDRESS. First-lands buys a beat; it cannot
  // buy pixels that are not being blitted. A region-blocked registrant that is
  // the ONLY waiter must still be held, or it is marked landed for a picture
  // nobody saw.
  reset(); setK('ppbOn', 1); setK('ppbMaxDefers', 1);
  PostBuffer.declare('lonely', { kind: KIND.IMAGE, deadlineMs: 1e6, rect: { x: 900, y: 900, w: 4, h: 4 } });
  let forcedIn = 0;
  for (let beat = 0; beat < 6; beat++) {
    PostBuffer.ready('lonely', null, 0);
    forcedIn += PostBuffer.fetch(beat, [{ x: 0, y: 0, w: 10, h: 10 }]).length;
  }
  claim(forcedIn === 0,
    'CAN-FAIL: the only waiter is still held when its region is not presented — no floor overrides the address');
  claim(PostBuffer.starved.includes('lonely'),
    'CAN-FAIL: a registrant past ppbMaxDefers is NAMED starved rather than silently forced');
}
{
  // Region deferral must be a real filter, not a no-op that admits regardless.
  reset(); setK('ppbOn', 1); setK('ppbMaxDefers', 600);
  PostBuffer.declare('far', { kind: KIND.IMAGE, deadlineMs: 1e6, rect: { x: 900, y: 900, w: 10, h: 10 } });
  PostBuffer.ready('far', null, 0);
  const none = PostBuffer.fetch(0, [{ x: 0, y: 0, w: 10, h: 10 }]).length;
  claim(none === 0, 'CAN-FAIL: a rect that meets no presented region admits nothing');
}
{
  // OFF must not merely be cheap, it must be inert. If pass-through consulted
  // the budget at all this would defer.
  reset(); setK('ppbOn', 0);
  PostBuffer.declare('huge', { deadlineMs: 1e6 });
  for (let r = 0; r < 200; r++) PostBuffer.spend('huge', 9999);
  PostBuffer.ready('huge', null, 0);
  claim(PostBuffer.fetch(0).length === 1, 'CAN-FAIL: OFF admits a 9999ms registrant — pass-through consults no budget');
}

setK('ppbOn', 0); setK('ppbPadMs', 1.0); setK('ppbAdapt', 1);
setK('ppbLateWindow', 120); setK('ppbMaxDefers', 30);

for (const m of ok)  console.log('  PASS ', m);
for (const m of bad) console.log('  FAIL ', m);
console.log(`  ${ok.length} PASS · ${bad.length} FAIL`);
console.log(`
  It proves admission, deferral and the ledger are honest;
  it does not prove the buffer costs less than the disorder it replaces.
  Only the POCO votes on that.
`);
process.exit(bad.length ? 1 : 0);
