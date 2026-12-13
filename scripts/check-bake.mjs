// check-bake.mjs — a bake that rebakes every frame is slower than no bake.
//
// The whole value of Bake.layer is that the signature does NOT change most
// frames. If it does, the widget pays a full repaint PLUS a blit, and the
// "optimisation" is a regression that looks like a feature.
//
// So the properties asserted here are about the SIGNATURE, not the pixels:
// same inputs -> same signature -> zero rebakes; any input moves -> exactly
// one rebake. Pure, deterministic, no canvas.
//
//   node scripts/check-bake.mjs
import { readFileSync } from 'node:fs';

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

// ── 1 · A FAKE CANVAS, because the point is call COUNTS ───────────────────
let paints = 0;
const mkCtx = () => new Proxy({}, {
  get: (t, k) => (k in t ? t[k] : (typeof k === 'string' ? () => {} : undefined)),
  set: () => true,
});
globalThis.OffscreenCanvas = class { constructor(w, h) { this.width = w; this.height = h; }
  getContext() { return mkCtx(); } };
globalThis.document = { createElement: () => ({ getContext: () => mkCtx() }) };

const { Bake } = await import('../js/ui/ui_bake.js');

const paint = () => { paints++; };

// ── 2 · SAME SIGNATURE MEANS ZERO REBAKES ─────────────────────────────────
Bake.resetCounters(); paints = 0;
for (let i = 0; i < 100; i++) Bake.layer('t', 'sig-A', 100, 50, paint);
claim(paints === 1, `100 frames at one signature repaint ONCE (got ${paints})`);
claim(Bake.report().hits === 99, 'the other 99 are blits');
claim(Bake.report().hitRate > 0.98, 'hit rate above 98% — the bake is actually paying');

// ── 3 · A CHANGED SIGNATURE REPAINTS EXACTLY ONCE ─────────────────────────
paints = 0;
Bake.layer('t', 'sig-B', 100, 50, paint);
for (let i = 0; i < 20; i++) Bake.layer('t', 'sig-B', 100, 50, paint);
claim(paints === 1, `a signature change costs exactly one repaint (got ${paints})`);

// ── 4 · A SIZE CHANGE REPAINTS EVEN IF THE SIGNATURE MATCHES ──────────────
// Resizing a canvas clears it, so a cached bitmap at the old size is not the
// picture. Trusting the signature alone here would blit a blank layer.
paints = 0;
Bake.layer('t', 'sig-B', 200, 50, paint);
claim(paints === 1, 'a size change repaints even at an unchanged signature');

// ── 5 · A THROWING PAINT MUST NOT TAKE DOWN THE FRAME ─────────────────────
// A debug overlay that can kill the frame it measures is worse than one that
// is slow.
let survived = true;
try { Bake.layer('boom', 'x', 10, 10, () => { throw new Error('paint exploded'); }); }
catch (_) { survived = false; }
claim(survived, 'a paint that throws is caught — the frame still completes');

// ── 6 · DROP FORGETS, AND THE NEXT CALL REPAINTS ──────────────────────────
paints = 0;
Bake.drop('t');
Bake.layer('t', 'sig-B', 200, 50, paint);
claim(paints === 1, 'drop() forgets the layer and the next call repaints');

// ── 7 · THE PIANO KEY NUMBERS ARE BAKED, AND THE BAKE KNOWS THE RATE ──────
// This section was DELETED in 1.008 rather than repaired when the Piano was
// rewritten without its bake. A gate removed because it failed is not a gate.
// The numbers never change, but there are now up to 240 of them: drawn live
// that is 240 font parses per frame.
//
// A DIFFERENT QUESTION THAN THE CODE ASKS (P.6): fp_board computes a
// signature; this asks what the signature must CONTAIN for a stale blit to be
// impossible, and whether the live path still draws labels at all.
{
  const src = readFileSync('js/debug/fps-piano/fp_board.js', 'utf8');
  claim(/Bake\.layer\(\s*'piano\.keys'/.test(src),
    'the piano bakes its key numbers as a layer');
  claim(!/ctx\.fillText\(\s*KEY_LABEL/.test(src),
    'no key label is drawn live — the labels left the per-key loop');
  claim(/ctx\.drawImage\(\s*labels/.test(src),
    'the baked layer is actually blitted, not built and dropped');

  const sig = (src.match(/const sig = `([^`]*)`/) || [])[1] || '';
  claim(/KEYS/.test(sig),
    `the signature carries the key count, or a rate change blits stale numbers (sig: ${sig || '\u2014'})`);
  claim(/dpr/.test(sig),
    'the signature carries device density, or a dpr change blits a blurry layer');
  claim(/cell/.test(sig) && /cols/.test(sig),
    'the signature carries cell size and columns — a reflow moves every number');
}

// ── 8 · SATELLITES CARRY THEIR ON-STATE, OR THE BUTTONS LOOK DEAD ─────────
{
  const src = readFileSync('js/ui/ui_canvas-satellites.js', 'utf8');
  claim(/sig \+=.*isOn|isOn[\s\S]{0,200}sig \+=/.test(src) || src.includes('on ? 1 : 0'),
    'the satellite signature includes each button\u2019s on-state');
  claim(src.includes('Bake.layer'), 'satellites blit a baked layer');
}

// ── 9 · THE STAR SIGNATURE HAS EXACTLY ONE PRODUCER ───────────────────────
// 1.009 shipped a rebake storm to the POCO: 10fps, and "STARS clamped" in the
// update feed many times a frame. The signature existed TWICE as identical
// template literals — one in em_stars.js to compare against, one in em_bake.js
// to store. Identical is not shared. One was edited, they stopped matching,
// and the whole atlas rebaked every frame while the log blamed the clamp.
//
// SunAtlas has a THRASH guard for precisely this and names it §43. The star
// field has none, so the disagreement must be impossible rather than caught.
{
  const bake  = readFileSync('js/rendering/effects-module/em_bake.js', 'utf8');
  const stars = readFileSync('js/rendering/effects-module/em_stars.js', 'utf8');
  const budg  = readFileSync('js/rendering/effects-module/em_budget.js', 'utf8');

  claim(/_starSigOf\s*\(/.test(budg), 'the star signature has a named owner');
  claim(bake.includes('this._starSigOf(') && stars.includes('this._starSigOf('),
    'both the comparer and the storer call that one owner');

  const built = (bake + stars).match(/\$\{rMin\}\|\$\{rMax\}/g) || [];
  claim(built.length === 0,
    `neither side rebuilds the signature inline (found ${built.length})`);
  claim(!/starFrames/.test(stars) && !/starFrames/.test(bake),
    'no star site still reads the retired starFrames knob');
}

for (const m of bad) console.log('  FAIL  ' + m);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log('  NOT COVERED: pixels, and section 7 is a SOURCE read, not a run.\n  It proves the bake is present and its signature is complete;\n  it does not prove the layer looks right on a device.\n');
process.exit(bad.length ? 1 : 0);
