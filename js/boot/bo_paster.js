// → bo_paster.md#file
// @role: THE PASTER — nothing comes into existence all at once. Existence is pasted one thing at a time on a path the engine chooses, because 22 panels arriving in one frame takes the budget from ~16ms to ~200ms

export const Paster = {
  // → bo_paster.md#paster
  MODE: { INSTANT: 0, STAGED: 1, FRAMED: 2, MANUAL: 3 },

  mode:      1,
  bootMode:  2,
  stepMs:    350,
  settleMs:  600,
  measure:   1,
  wasm:      0,
  workers:   0,

  _q:        [],
  _armed:    null,
  _phase:    'idle',
  _cursor:   0,
  _at:       0,
  _baseMs:   0,

  _last:     0,
  _sum:      0,
  _n:        0,

  ledger:    [],

  enqueue(group, name, fn) {
    this._q.push({ group, name, fn, state: 'wait' });
    return this;
  },

  clear(group) {
    this._q = this._q.filter(b => b.group !== group);
    this.ledger = this.ledger.filter(r => r.group !== group);
    if (this._armed === group) { this._armed = null; this._phase = 'idle'; }
  },

  async build(items, buildFn, label = 'boot') {
    const out = [];
    const t0  = performance.now();
    const M   = this.MODE;
    for (let i = 0; i < items.length; i++) {
      try {
        out.push(buildFn(items[i], i));
      } catch (err) {
        console.warn(`[Paster] ${label} build failed at #${i}:`, err);
        out.push(null);
      }
      if (this.bootMode === M.INSTANT) continue;
      if (i === items.length - 1) break;               // → bo_paster.md#build
      await (this.bootMode === M.STAGED
        ? new Promise(r => setTimeout(r, this.stepMs))
        : new Promise(r => requestAnimationFrame(r)));
    }
    this.bootMs = Math.round(performance.now() - t0);
    console.log(`[Paster] ${label}: pasted ${out.filter(Boolean).length}/${items.length} in ${this.bootMs}ms (bootMode ${this.bootMode})`);
    return out;
  },

  arm(group) {
    if (this._armed === group && this._phase !== 'done') return;
    if (!this._q.some(b => b.group === group && b.state === 'wait')) {
      this._armed = group; this._phase = 'done'; return;
    }
    this._armed  = group;
    this._cursor = 0;
    this._phase  = 'settle';
    this._at     = performance.now();
    this._resetSampler();

    if (this.mode === this.MODE.INSTANT) {
      for (const b of this._q) if (b.group === group && b.state === 'wait') this._birth(b);
      this._phase = 'done';
    }
  },

  step() {
    const b = this._next();
    if (!b) { this._phase = 'done'; return false; }
    this._baseMs = this._avgMs();
    this._birth(b);
    this._phase = 'settle';
    this._at    = performance.now();
    this._resetSampler();
    return true;
  },

  rush() {
    while (this._next()) this._birth(this._next());
    this._phase = 'done';
  },

  tick(now) {
    // → bo_paster.md#tick
    if (this._last) {
      const dt = now - this._last;
      if (dt > 0 && dt < 2000) { this._sum += dt; this._n++; }
    }
    this._last = now;

    if (!this._armed || this._phase === 'idle' || this._phase === 'done') return;

    if (this._phase === 'settle') {
      if (now - this._at < this.settleMs || this._n < 3) return;
      this._score();
      this._phase = 'ready';
      this._at    = now;
      this._baseMs = this._avgMs();
      this._resetSampler();
      return;
    }

    if (this.mode === this.MODE.MANUAL) return;
    if (this.mode === this.MODE.STAGED && (now - this._at) < this.stepMs) return;

    const b = this._next();
    if (!b) { this._phase = 'done'; return; }
    this._birth(b);
    this._phase = 'settle';
    this._at    = now;
    this._resetSampler();
  },

  _next() {
    return this._q.find(b => b.group === this._armed && b.state === 'wait') || null;
  },

  _birth(b) {
    if (!b || b.state !== 'wait') return;
    try {
      b.fn();
      b.state = 'live';
    } catch (err) {
      b.state = 'fail';
      console.warn(`[Paster] birth "${b.name}" failed:`, err);
      if (this.measure) {
        this.ledger.push({ name: b.name, group: b.group, beforeMs: 0, afterMs: 0, costMs: 0, fps: 0, failed: true });
      }
      return;
    }
    if (this.measure) {
      // → bo_paster.md#birth
      this.ledger.push({
        name: b.name, group: b.group,
        beforeMs: +this._baseMs.toFixed(2),
        afterMs: 0, costMs: 0, fps: 0, failed: false, _open: true,
      });
    }
    this._cursor++;
  },

  _score() {
    if (!this.measure) return;
    const row = [...this.ledger].reverse().find(r => r._open);
    if (!row) return;
    const after = this._avgMs();
    row.afterMs = +after.toFixed(2);
    row.costMs  = +(after - row.beforeMs).toFixed(2);
    row.fps     = after > 0 ? Math.round(1000 / after) : 0;
    delete row._open;
  },

  // → bo_paster.md#paintveil
  // THE VEIL WRITES MOVED OUT, 1.017. This claimed the Paster "is the only
  // thing that knows how much has actually arrived, so it writes the veil" —
  // and the claim was false in the direction that mattered: the Paster is
  // enqueued from ONE place (dr_modes.js, group 'reveal') behind debugOn, so
  // during boot its queue was empty, pct was 0, and this method was never
  // called at all. The corner read 0% in every artifact that shipped it.
  //
  // The percentage is now js/main/mn_veil.js, walking init's declared steps.
  // The build string is now js/core/co_version.js, which is the only module
  // that knows the build. ONE PRODUCER PER CORNER, held by
  // scripts/check-boot-steps.mjs.
  //
  // The Paster keeps its real job — staging births for the reveal — untouched.

  _avgMs()      { return this._n ? this._sum / this._n : 0; },
  _resetSampler() { this._sum = 0; this._n = 0; },

  get total()   { return this._q.filter(b => b.group === this._armed).length; },
  get live()    { return this._q.filter(b => b.group === this._armed && b.state === 'live').length; },
  get pct()     { const t = this.total; return t ? Math.round(this.live / t * 100) : 0; },
  get phase()   { return this._phase; },
  get modeName(){ return ['INSTANT', 'STAGED', 'FRAMED', 'MANUAL'][this.mode] || '?'; },
  get frameMs() { const v = this._avgMs(); return v ? +v.toFixed(1) : 0; },
  get fps()     { const v = this._avgMs(); return v ? Math.round(1000 / v) : 0; },
  get nextName(){ return this._next()?.name || '—'; },
  get lastName(){ const r = this.ledger[this.ledger.length - 1]; return r ? r.name : '—'; },
  get lastCost(){ const r = this.ledger[this.ledger.length - 1]; return r ? r.costMs : 0; },

  get worst() {
    let w = null;
    for (const r of this.ledger) if (!r.failed && (!w || r.costMs > w.costMs)) w = r;
    return w;
  },
  get worstName() { return this.worst?.name ?? '—'; },
  get worstCost() { return this.worst?.costMs ?? 0; },
  get sumCost()   { return +this.ledger.reduce((a, r) => a + (r.costMs > 0 ? r.costMs : 0), 0).toFixed(1); },

  get doStep()    { return 0; },
  set doStep(v)   { if (v) this.step(); },

  get doRush()    { return 0; },
  set doRush(v)   { if (v) this.rush(); },

  get doLedger()  { return 0; },
  set doLedger(v) { if (v) this.dump(); },

  get doRepaste() { return 0; },
  set doRepaste(v) { if (v) { try { window._DebugRouter?.repaste(); } catch (e) { console.warn('[Paster] repaste failed:', e); } } },

  dump() {
    const rows = this.ledger
      .filter(r => !r.failed)
      .slice()
      .sort((a, b) => b.costMs - a.costMs)
      .map(r => ({ birth: r.name, 'cost ms': r.costMs, 'frame ms': r.afterMs, fps: r.fps }));
    console.log(`%c[Paster] COST LEDGER — ${rows.length} births, ${this.sumCost}ms total`,
                'color:#82d2ff;font-weight:bold');
    console.table(rows);
    return rows;
  },
};
