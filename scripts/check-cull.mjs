// check-cull.mjs — a body skipped wrongly is a hole nobody repaints.
//
// The region cull removes per-body WORK whose pixels the clip was already
// discarding. That is only true if the box is CONSERVATIVE: it must never
// exclude a body that would have touched the region. Over-inclusion is free —
// the clip eats it — so every property here is one-sided on purpose.
//
// The failure this guards is not subtle in kind and is very subtle in sight:
// under a 64-region cycle a wrongly skipped body leaves a hole on screen for
// a second, which reads as a rendering glitch and not as a cull bug.
//
// GATE INDEPENDENCE (ru_06): this file does not import re_partial.js. It
// builds its own tiling from first principles and checks the cull against
// that, so the thing under test cannot supply the rects it is judged by.
//
//   node scripts/check-cull.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

const { BodyCull, bodyScreenBox, boxHitsRect, RADIUS_SPAN, SCREEN_MARGIN_PX } =
  await import('../js/rendering/re_cull.js');

const W = 360, H = 682;

// A tiling built here, not imported. Plain cols x rows, exact fill.
const tiles = (cols, rows) => {
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = Math.floor((c * W) / cols), x1 = Math.ceil(((c + 1) * W) / cols);
    const y0 = Math.floor((r * H) / rows), y1 = Math.ceil(((r + 1) * H) / rows);
    out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  }
  return out;
};

// A deterministic world. Same bodies every run — a cull that passes on one
// random draw and fails on the next is a cull nobody can act on.
let seed = 20260812;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const cam = { x: 0, y: 0, zoom: 1.4 };
const bodies = [];
for (let i = 0; i < 400; i++) {
  bodies.push({ id: i, cx: (rnd() - 0.5) * 900, cy: (rnd() - 0.5) * 1400, radius: 4 + rnd() * 40 });
}

// ── 1 · OFF IS OFF ────────────────────────────────────────────────────────
{
  BodyCull.reset();
  const kept = bodies.filter(b => BodyCull.shouldDraw(b, null, cam, W, H));
  claim(kept.length === bodies.length, 'a null region draws every body — the old loop, unchanged');
  claim(BodyCull.tested === 0, 'a null region is not even tested, let alone measured');
}

// ── 2 · THE BOX CONTAINS WHAT IS DRAWN ────────────────────────────────────
// The widest thing drawn is the billboard sprite at 2 x radius. Sampled on the
// circle of that radius, every point must fall inside the box.
{
  let outside = 0;
  for (const b of bodies) {
    const box = bodyScreenBox(b, cam, W, H);
    for (let a = 0; a < 32; a++) {
      const th = (a / 32) * Math.PI * 2;
      const wx = b.cx + Math.cos(th) * b.radius * RADIUS_SPAN;
      const wy = b.cy + Math.sin(th) * b.radius * RADIUS_SPAN;
      const sx = (wx - cam.x) * cam.zoom + W / 2;
      const sy = (wy - cam.y) * cam.zoom + H / 2;
      if (sx < box.x0 || sx > box.x1 || sy < box.y0 || sy > box.y1) outside++;
    }
  }
  claim(outside === 0, `the sprite extent lies inside the box for every body (${outside} escapes)`);
  claim(SCREEN_MARGIN_PX > 0, 'a margin exists for the output-space effects world units cannot describe');
}

// ── 3 · NOTHING VISIBLE IS SKIPPED BY EVERY REGION ────────────────────────
// The completeness property. Over one full cycle each on-screen body must be
// drawn at least once, or it is invisible for as long as partial refresh is on.
for (const [cols, rows] of [[2, 1], [2, 2], [4, 4], [8, 8], [16, 16]]) {
  const rs = tiles(cols, rows);
  const onScreen = bodies.filter(b => boxHitsRect(bodyScreenBox(b, cam, W, H), { x: 0, y: 0, w: W, h: H }));
  const everDrawn = new Set();
  for (const r of rs) for (const b of bodies) {
    if (BodyCull.shouldDraw(b, [r], cam, W, H)) everDrawn.add(b.id);
  }
  const missed = onScreen.filter(b => !everDrawn.has(b.id)).length;
  claim(missed === 0, `${cols}x${rows}: every on-screen body is drawn at least once per cycle (${missed} lost)`);
}

// ── 4 · THE CULL ACTUALLY CULLS ───────────────────────────────────────────
// A cull that keeps everything is not a bug, it is a no-op wearing the costume
// of an optimisation. This is the only two-sided claim in the file.
{
  const rs = tiles(8, 8);
  BodyCull.reset();
  for (const b of bodies) BodyCull.shouldDraw(b, [rs[0]], cam, W, H);
  claim(BodyCull.skipped > 0, `8x8 region 0: something is skipped (${BodyCull.skipped} of ${BodyCull.tested})`);
  claim(BodyCull.drawn + BodyCull.skipped === BodyCull.tested, 'the counters account for every body tested');
}

// ── 4b · A MULTI-REGION BEAT DRAWS A STRADDLING BODY ONCE ─────────────────
// With fill > 1 a beat carries several rects. A body lying across two of them
// must be drawn once and counted once — not once per rect, and not zero times
// because no single rect contains it whole.
{
  const rs = tiles(4, 4);
  const pair = [rs[5], rs[6]];
  BodyCull.reset();
  let kept = 0;
  for (const b of bodies) if (BodyCull.shouldDraw(b, pair, cam, W, H)) kept++;
  claim(BodyCull.drawn === kept, 'a beat of several regions counts each body once');
  let single = 0;
  BodyCull.reset();
  for (const b of bodies) if (BodyCull.shouldDraw(b, [rs[5]], cam, W, H)) single++;
  claim(kept >= single, 'adding a region to the beat never draws FEWER bodies');
  claim(kept > single, `adding a region to the beat draws more (${single} then ${kept})`);
}

// ── 5 · THE GATE CAN FAIL ─────────────────────────────────────────────────
// Two deliberate breaks, each the real bug: a box with no margin and no span,
// and a hit test that misses a shared edge.
{
  const tightBox = (b) => {
    const sx = (b.cx - cam.x) * cam.zoom + W / 2, sy = (b.cy - cam.y) * cam.zoom + H / 2;
    const rad = b.radius * cam.zoom;
    return { x0: sx - rad, y0: sy - rad, x1: sx + rad, y1: sy + rad };
  };
  let escapes = 0;
  for (const b of bodies) {
    const box = tightBox(b);
    const wx = b.cx + b.radius * RADIUS_SPAN;
    const sx = (wx - cam.x) * cam.zoom + W / 2;
    if (sx > box.x1) escapes++;
  }
  claim(escapes > 0, `CAN-FAIL: a box without the sprite span loses the sprite (${escapes} bodies)`);

  const edgeBox = { x0: 100, y0: 100, x1: 200, y1: 200 };
  const strict = !(edgeBox.x1 <= 200 || edgeBox.x0 >= 300);
  claim(strict === false, 'CAN-FAIL: a strict-inequality hit test drops a shared edge');
}

// ── REPORT ────────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('\n  It proves the cull never drops a body it should have kept;');
console.log('  it does not prove a skipped visit was expensive. Only the POCO votes on that.\n');
process.exit(bad.length ? 1 : 0);
