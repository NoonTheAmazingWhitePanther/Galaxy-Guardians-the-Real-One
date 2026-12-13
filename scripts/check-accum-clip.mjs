// check-accum-clip.mjs — the floor that was outside the clip.
//
// Partial refresh clipped the SCENE passes and bounded the BLIT, but
// Accumulator.beginFrame ran before either. So every presented frame still
// paid a full-screen background fill plus a full-screen trail composite at
// device density, and no region count could pay for itself.
//
// This asserts the ORDER and the UNIT, which is all Node can see. It cannot
// say the frame got cheaper — clipping a rasterizer costs what the device says
// it costs, and only the POCO votes on that.
//
// GATE INDEPENDENCE (ru_06): this file does not import re_partial.js. It hands
// beginFrame a rect it made up itself, so the thing under test cannot supply
// the answer the test checks against.
//
//   node scripts/check-accum-clip.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// ── A RECORDING CANVAS ────────────────────────────────────────────────────
// Not a canvas. A tape of the calls a canvas would have received, plus the
// live transform, because "was the clip set under identity" is a question
// about state at one moment and not about a call.
let TAPE = [];
const makeCtx = (canvas) => {
  const st = { a: 1, d: 1, e: 0, f: 0 };
  const stack = [];
  return {
    canvas,
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fillStyle: '#000',
    setTransform(a, b, c, d, e, f) { st.a = a; st.d = d; st.e = e; st.f = f; TAPE.push({ op: 'setTransform' }); },
    save()    { stack.push({ ...st }); TAPE.push({ op: 'save' }); },
    restore() { const p = stack.pop(); if (p) Object.assign(st, p); TAPE.push({ op: 'restore' }); },
    beginPath() { TAPE.push({ op: 'beginPath' }); },
    rect(x, y, w, h) { TAPE.push({ op: 'rect', x, y, w, h }); },
    clip()    { TAPE.push({ op: 'clip', ident: st.a === 1 && st.d === 1 && st.e === 0 && st.f === 0 }); },
    fillRect(x, y, w, h) { TAPE.push({ op: 'fillRect', x, y, w, h }); },
    drawImage() { TAPE.push({ op: 'drawImage' }); },
    createRadialGradient() { return { addColorStop() {} }; },
  };
};

// The shared shim first, so the config module graph evaluates; then the ONE
// override this gate needs. Hand-rolling a second DOM is what _dom-shim.mjs
// exists to stop.
await import('./_dom-shim.mjs');
document.createElement = () => {
  const c = { width: 0, height: 0, style: {} };
  c.getContext = () => makeCtx(c);
  return c;
};

const { Accumulator } = await import('../js/rendering/re_accumulator.js');

const W = 360, H = 682, DPR = 2;
const REGION = { x: 90, y: 341, w: 90, h: 170.5, age: 1 };   // not a whole number on purpose

const run = (region) => {
  Accumulator.setMode('RING');
  Accumulator.setMode('FEEDBACK');
  Accumulator.init(W, H, DPR);
  Accumulator._count = 1;                 // one layer of history, so the composite runs
  TAPE = [];
  Accumulator.beginFrame(1, null, null, region ? [region] : null);
  return TAPE;
};

const first = (tape, op) => tape.findIndex(e => e.op === op);

// ── 1 · THE OLD PATH IS UNCHANGED ─────────────────────────────────────────
{
  const t = run(null);
  claim(first(t, 'clip') === -1, 'no region: nothing is clipped, the whole-screen path is untouched');
  const fill = t.find(e => e.op === 'fillRect');
  claim(!!fill && fill.w === W * DPR && fill.h === H * DPR,
    'no region: the background fill still covers the whole device surface');
  const saves = t.filter(e => e.op === 'save').length;
  const rests = t.filter(e => e.op === 'restore').length;
  claim(saves === rests, `no region: save/restore balance (${saves}/${rests})`);
}

// ── 2 · THE COMPOSITE IS INSIDE THE CLIP ──────────────────────────────────
{
  const t = run(REGION);
  const ci = first(t, 'clip');
  const fi = first(t, 'fillRect');
  const di = first(t, 'drawImage');
  claim(ci !== -1, 'region: a clip is established');
  claim(ci < fi,   'region: the background fill happens INSIDE the clip');
  claim(di !== -1 && ci < di, 'region: the trail composite happens INSIDE the clip');
  claim(!!t[ci]?.ident, 'region: the clip is set under the identity transform, not a camera one');
  const saves = t.filter(e => e.op === 'save').length;
  const rests = t.filter(e => e.op === 'restore').length;
  claim(saves === rests, `region: save/restore balance (${saves}/${rests})`);
  claim(t[t.length - 1]?.op === 'restore', 'region: the clip is released before the pass returns');
}

// ── 3 · THE UNIT IS DEVICE PIXELS ─────────────────────────────────────────
// The rect the blit uses is CSS. The stage is device. Getting this wrong is
// invisible at dpr 1, which is every desktop and no phone.
{
  const t = run(REGION);
  const r = t.find(e => e.op === 'rect');
  claim(!!r, 'region: a rect is pushed before the clip');
  claim(!!r && r.x === REGION.x * DPR && r.y === REGION.y * DPR &&
        r.w === REGION.w * DPR && r.h === REGION.h * DPR,
    `region: the clip rect is the region in DEVICE pixels (${r?.x},${r?.y},${r?.w},${r?.h})`);
}

// ── 4 · A DEGENERATE REGION IS NOT A CLIP ─────────────────────────────────
{
  const t = run({ x: 0, y: 0, w: 0, h: 0, age: 1 });
  claim(first(t, 'clip') === -1, 'a zero-area region clips nothing rather than clipping everything away');
}

// ── 5 · THE GATE CAN FAIL ─────────────────────────────────────────────────
// Three deliberate breaks, each the real bug it guards: a clip set after the
// fill, a clip measured in CSS pixels, and a clip left open.
{
  const t = run(REGION);
  const late = [...t].sort((a, b) => (a.op === 'clip' ? 1 : 0) - (b.op === 'clip' ? 1 : 0));
  claim(first(late, 'clip') > first(late, 'fillRect'), 'CAN-FAIL: a clip set after the fill is detectable');

  const cssRect = { x: REGION.x, w: REGION.w };
  claim(cssRect.x !== REGION.x * DPR, 'CAN-FAIL: a CSS-pixel clip rect is detectable at dpr 2');

  const unbalanced = t.filter(e => e.op !== 'restore');
  claim(unbalanced.filter(e => e.op === 'save').length !==
        unbalanced.filter(e => e.op === 'restore').length,
    'CAN-FAIL: an unreleased clip is detectable');
}

// ── REPORT ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('\n  It proves the accumulate pass is bounded by the same rect as the blit;');
console.log('  it does not prove the frame got cheaper. Only the POCO votes on that.\n');
process.exit(bad.length ? 1 : 0);
