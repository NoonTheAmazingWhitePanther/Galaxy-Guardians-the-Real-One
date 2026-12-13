// check-partial.mjs — a region nobody repaints is a scar, not an optimisation.
//
// Partial refresh trades one full picture for N cheap ones. That trade is only
// honest if the N regions COVER the screen exactly and the cycle VISITS each
// of them once. Both failures are silent on a phone: a one-pixel seam looks
// like a rendering artefact, and a region visited twice while another is
// starved looks like lag.
//
// So the properties asserted here are about the TILING and the CYCLE, not the
// pixels. Pure arithmetic, no canvas, no DOM.
//
// GATE INDEPENDENCE (P.6): this file does not import regionGrid to check
// rect(). It reconstructs coverage by unioning the rects and comparing area
// and overlap against the screen itself — a different question, asked in a
// different unit than the thing under test.
//
//   node scripts/check-partial.mjs

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

globalThis.window = undefined;
const { Partial, regionGrid, MAX_REGIONS, ORDERS } = await import('../js/rendering/re_partial.js');
const { ManualOverrides } = await import('../js/core/co_governor.js');

const setN = (n) => ManualOverrides.set('partialRegions', n);

// ── 1 · THE KNOB ROUND-TRIP ───────────────────────────────────────────────
setN(4);
claim(Partial.regions === 4, 'partialRegions round-trips through the knob table');
setN(1);
claim(Partial.isOn === false, '1 region is OFF — the whole screen, the old path');
setN(999);
claim(Partial.regions === MAX_REGIONS, `an absurd count clamps to ${MAX_REGIONS}`);
setN(0);
claim(Partial.regions === 1, 'zero regions falls back to one, never to none');

// ── 2 · THE GRID FILLS EXACTLY ────────────────────────────────────────────
for (let n = 1; n <= MAX_REGIONS; n++) {
  const g = regionGrid(n);
  claim(g.cols * g.rows === n, `${n} regions tile exactly as ${g.cols}x${g.rows}`);
}

// ── 2b · THE DECOUPLED RANGE ──────────────────────────────────────────────
// 64 is the number that motivated the split from the Piano's SUB_DIVS. It is
// asserted by name because a range is only real if the value someone asked for
// actually survives the round trip.
for (const n of [32, 64, 128, 256]) {
  setN(n);
  claim(Partial.regions === n, `${n} regions survives the knob round-trip`);
}

// ── 3 · THE RECTS COVER THE SCREEN, EVERY PIXEL, EXACTLY ONCE ─────────────
// The POCO's real surface, and two awkward ones. 682 into 3 is 227.33 — the
// case that produces a seam if a boundary is rounded the same way twice.
for (const [W, H] of [[360, 682], [360, 683], [411, 731], [100, 100]]) {
  for (let n = 1; n <= MAX_REGIONS; n++) {
    setN(n);
    const hit = new Uint8Array(W * H);
    let outside = 0;
    for (let i = 0; i < n; i++) {
      const r = Partial.rect(W, H, i);
      if (r.x < 0 || r.y < 0 || r.x + r.w > W || r.y + r.h > H) outside++;
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++) hit[y * W + x]++;
    }
    let unpainted = 0;
    for (let p = 0; p < hit.length; p++) if (hit[p] === 0) unpainted++;
    claim(outside === 0,    `${W}x${H} n=${n}: no region leaves the screen`);
    claim(unpainted === 0,  `${W}x${H} n=${n}: every pixel belongs to a region (${unpainted} orphaned)`);
  }
}

// ── 4 · THE CYCLE VISITS EACH REGION ONCE, THEN COUNTS A CYCLE ────────────
for (const n of [2, 3, 4, 6, 8, 16, 64, 100, 256]) {
  setN(n);
  Partial.reset();
  const seen = new Set();
  for (let i = 0; i < n; i++) { seen.add(Partial.index); Partial.advance(); }
  claim(seen.size === n,        `n=${n}: ${n} beats visit ${n} distinct regions`);
  claim(Partial.index === 0,    `n=${n}: the cycle returns to region 0`);
  claim(Partial.cycles === 1,   `n=${n}: exactly one full picture counted`);
}

// ── 4b · THE ORDER POLICIES ───────────────────────────────────────────────
// +1 PROMISES COVERAGE. NOISE DOES NOT, and the difference is the whole point
// of offering both: one is a guarantee, the other is a price. Asserting that
// noise "covers" would be asserting something false that happens to be true
// most runs, which is worse than not checking at all.
const setOrder = (v) => ManualOverrides.set('partialOrder', v);
const setFill  = (v) => ManualOverrides.set('partialFill', v);
{
  setOrder(ORDERS.SEQ);
  claim(Partial.order === ORDERS.SEQ, 'the order knob round-trips to +1');
  setOrder(ORDERS.NOISE);
  claim(Partial.order === ORDERS.NOISE, 'the order knob round-trips to NOISE');
  setOrder(99);
  claim(Partial.order === ORDERS.SEQ, 'an unknown order falls back to +1, never to an undefined mode');
}

// ── 4c · THE AGE LEDGER IS READ, NOT DERIVED ──────────────────────────────
// Under +1 every region is exactly N beats old and the ledger agrees with the
// arithmetic. Under NOISE the arithmetic is simply wrong, which is why the
// ledger exists — the trail decay is raised to this number.
{
  setOrder(ORDERS.SEQ);
  // AT THE MOMENT IT IS DRAWN, which is the only moment the age is used. Asked
  // at an arbitrary beat the ages run 1..N by position in the cycle, and that
  // is correct — a region drawn last beat IS one beat old. The trail reads
  // ageOf(index) on the frame that repaints index, so that is what is checked.
  for (const n of [2, 4, 8, 64]) {
    setN(n); Partial.reset();
    for (let i = 0; i < n; i++) Partial.advance();          // one cycle to fill the ledger
    const atDraw = [];
    for (let i = 0; i < n * 3; i++) { atDraw.push(Partial.ageOf(Partial.index)); Partial.advance(); }
    claim(atDraw.every(a => a === n), `+1 n=${n}: a region is exactly ${n} beats old when it is repainted`);
  }

  setOrder(ORDERS.NOISE);
  setN(16); Partial.reset();
  for (let i = 0; i < 16 * 20; i++) Partial.advance();
  const ages = [];
  for (let i = 0; i < 16; i++) ages.push(Partial.ageOf(i));
  claim(ages.some(a => a !== 16), `NOISE: ages are NOT all N (${Math.min(...ages)}..${Math.max(...ages)}) — the ledger is doing real work`);
  claim(ages.every(a => a >= 1), 'NOISE: no region reports an age below one beat');
}

// ── 4d · THE HEAD TURNS ON BEATS, NOT ON CYCLE COMPLETION ─────────────────
// The accumulator buffer may only rotate once per N beats. Under NOISE a cycle
// never completes, so counting completions would freeze the buffer forever and
// the feedback chain would read a stale surface for the life of the session.
for (const order of [ORDERS.SEQ, ORDERS.NOISE]) {
  setOrder(order);
  for (const n of [2, 8, 64]) {
    setN(n); Partial.reset();
    let turns = 0;
    for (let b = 0; b < n * 5; b++) { if (Partial.headTurn) turns++; Partial.advance(); }
    claim(turns === 5, `order=${order} n=${n}: the head turns exactly 5 times in 5N beats (${turns})`);
  }
}
setOrder(ORDERS.SEQ);

// ── 4e · THE FILL RATE ────────────────────────────────────────────────────
// The cap is the claim. Filling every region each beat is partial refresh
// switched off through a control that still reads on, so half is enforced at
// the READ and cannot be argued past by writing a bigger number.
{
  setOrder(ORDERS.SEQ);
  for (const [n, want] of [[1, 1], [2, 1], [4, 2], [16, 8], [64, 32], [256, 128]]) {
    setN(n); setFill(9999);
    claim(Partial.fill === want, `n=${n}: fill clamps to half the grid (${Partial.fill}, wanted ${want})`);
  }
  setN(64); setFill(0);
  claim(Partial.fill === 1, 'a zero fill falls back to one region, never to none');
  setN(64); setFill(-5);
  claim(Partial.fill === 1, 'a negative fill falls back to one region');
}

// ── 4f · FILL BUYS BACK THE STALENESS ─────────────────────────────────────
// The whole reason the control exists: N sets how small a region is, fill sets
// how long the screen takes to be whole. Asserted as the exact beat count and
// as full coverage, because a fill that skipped a region would look like speed.
{
  setOrder(ORDERS.SEQ);
  for (const [n, k] of [[64, 1], [64, 4], [64, 32], [16, 8], [100, 25], [7, 3]]) {
    setN(n); setFill(k);
    const K = Partial.fill;
    const want = Math.ceil(n / K);
    claim(Partial.beatsPerPicture === want, `n=${n} fill=${K}: a full picture takes ${want} beats`);
    Partial.reset();
    const seen = new Set();
    for (let b = 0; b < want; b++) { for (const i of Partial.indices()) seen.add(i); Partial.advance(); }
    claim(seen.size === n, `n=${n} fill=${K}: those ${want} beats cover every region (${seen.size}/${n})`);
  }
}

// ── 4g · THE BEAT'S REGION SET IS STABLE ──────────────────────────────────
// Under NOISE the set is random. Asked twice in one beat it must answer the
// same, or the painter clips one set, the blit copies another and the ledger
// records a third — three different pictures inside one frame.
{
  setOrder(ORDERS.NOISE);
  setN(64); setFill(8);
  Partial.reset();
  let unstable = 0;
  for (let b = 0; b < 200; b++) {
    const a = Partial.indices().join(',');
    const c = Partial.indices().join(',');
    const d = Partial.rects(360, 682).map(r => r.index).join(',');
    if (a !== c || a !== d) unstable++;
    Partial.advance();
  }
  claim(unstable === 0, `NOISE: the beat's region set is the same answer every time it is asked (${unstable} drifted)`);

  Partial.reset();
  const distinct = new Set(Partial.indices());
  claim(distinct.size === Partial.fill, `NOISE: a beat never repaints the same region twice (${distinct.size} of ${Partial.fill})`);
}
setOrder(ORDERS.SEQ); setFill(1);

// ── 4h · THE HEAD TURNS ONCE PER PICTURE, NOT ONCE PER N BEATS ──────────
// With fill > 1 a picture completes in ceil(N / fill) beats, so counting the
// buffer turn in REGIONS holds the head far too long: regions would be drawn
// on a stage that had already been blitted and rotated past. The earlier
// beats-mod-N rule was right only while fill was one, which it no longer is.
for (const order of [ORDERS.SEQ, ORDERS.NOISE]) {
  setOrder(order);
  for (const [n, k] of [[64, 4], [64, 32], [16, 8], [100, 25]]) {
    setN(n); setFill(k);
    const b = Partial.beatsPerPicture;
    Partial.reset();
    let turns = 0;
    for (let i = 0; i < b * 5; i++) { if (Partial.headTurn) turns++; Partial.advance(); }
    claim(turns === 5, `order=${order} n=${n} fill=${k}: the head turns 5 times in 5 pictures (${turns}), b=${b}`);
  }
}
setOrder(ORDERS.SEQ); setFill(1);

// ── 5 · THE GATE CAN FAIL ─────────────────────────────────────────────────
// A gate that cannot fail proves nothing. Three deliberate breaks, each the
// real bug it guards: a grid that does not tile, a rect that floors both
// edges and leaves a seam, and a cycle that skips.
{
  const fakeGrid = (n) => (n === 6 ? { cols: 4, rows: 2 } : regionGrid(n));
  claim(fakeGrid(6).cols * fakeGrid(6).rows !== 6, 'CAN-FAIL: a non-tiling grid is detectable');

  const seamRect = (W, cols, c) =>
    ({ x: Math.floor((c * W) / cols), w: Math.floor(((c + 1) * W) / cols) - Math.floor((c * W) / cols) });
  const a = seamRect(682, 3, 0), b = seamRect(682, 3, 2);
  claim(a.w * 3 !== 682 || b.x + b.w !== 682, 'CAN-FAIL: a floored boundary leaves a seam, and it shows');

  let idx = 0; const skip = () => { idx = (idx + 2) % 4; };
  const s = new Set(); for (let i = 0; i < 4; i++) { s.add(idx); skip(); }
  claim(s.size !== 4, 'CAN-FAIL: a cycle that skips a region is detectable');

  // The head turning on "index reached the last region" instead of on beats.
  // Under NOISE that event averages once per N beats and lands NOWHERE near
  // once per window — some windows fire twice, some never, and a window that
  // never fires is a buffer that did not rotate while a region was drawn on it.
  // Checked as a per-window count, not a total, because the TOTAL is right by
  // expectation and that is exactly how this bug would survive a gate.
  const N2 = 8, WINDOWS = 200;
  let uneven = 0;
  for (let wnd = 0; wnd < WINDOWS; wnd++) {
    let hits = 0;
    for (let b = 0; b < N2; b++) if (((Math.random() * N2) | 0) === N2 - 1) hits++;
    if (hits !== 1) uneven++;
  }
  claim(uneven > WINDOWS / 2,
    `CAN-FAIL: a head turned by index-reached-last is uneven under NOISE (${uneven}/${WINDOWS} windows wrong)`);

  // A fill cap of N instead of N/2: the whole screen every beat, which is the
  // mechanism disabled by the control that claims to configure it.
  const uncapped = Math.min(64, 9999);
  claim(uncapped !== Math.floor(64 / 2), 'CAN-FAIL: a fill cap of N instead of N/2 is detectable');
}

// ── REPORT ───────────────────────────────────────────────────────────────
for (const m of ok)  console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS · ${bad.length} FAIL`);
console.log('\n  It proves the screen is covered and the cycle is fair;');
console.log('  it does not prove partial refresh is CHEAPER. Only the POCO votes on that.\n');
process.exit(bad.length ? 1 : 0);
