// → ai_world.md#file
// @role: the verbs that touch the simulation. A part of AiConsole, assembled by the barrel
// @fence split held — V2 thinking is not complete, and a split is arrangement not angle (ru_13)
import { EventSchedule } from '../../core/co_event-schedule.js';
import { ManualOverrides, RENDER_PATHS, ScreenGov } from '../../core/co_governor.js';
import { Scale } from '../../core/co_scale.js';
import { PixelVerse } from '../../rendering/re_pixel-verse.js';
// → ai_world.md#world
import { _n, _pad, _f } from './ai_util.js';
// → ai_world.md#piano-core
// THE BEAT ARITHMETIC MOVED OUT AND DID NOT GET COPIED. `_beatFit`, `_evenRates`
// and the inline bucket loop lived here because the rate sweep was the only
// thing that needed them. The Physics and Input Pianos need the same three, and
// three copies of a signature is ru_08. They are now owned once by pi_core and
// this file is a consumer like any other.
//
// `beatFit` takes the inferred Hz as an ARGUMENT now. It used to read
// `ScreenGov.hz` itself; the sweep already freezes the governor for the whole
// run, and an instrument that reaches into the thing it is measuring is ru_01.
// The read stays here, at the call site, where the freeze is visible.
import { beatFit, evenRates, bucket, topShares } from '../piano/pi_core.js';

export const world = {
  cmd_sim() {
    const S = (typeof window !== 'undefined' && window.Sim) || {};
    const rows = Object.keys(S).sort()
      .filter(k => typeof S[k] !== 'function' && typeof S[k] !== 'object')
      .map(k => '  ' + _pad(k, 22) + ' ' + S[k]);
    this._report('SIM', rows.join('\n') || '(empty)');
  },

  cmd_spawn(a) {
    const n = Math.max(1, Math.min(5000, _n(a[0], 10) | 0));
    const door = (typeof window !== 'undefined') && window.Sim?.spawn;
    if (typeof door !== 'function') {
      return this._say('no spawn door on window.Sim.spawn \u2014 expose one, or use: js <expr>', 'bad');
    }
    try {
      const before = window.Sim.bodyCount?.() ?? '?';
      const reached = door(n);
      const got = (typeof reached === 'number' && typeof before === 'number') ? reached - before : n;
      // → ai_world.md#cmd-spawn
      this._say(got < n
        ? `spawned ${got} of ${n} \u2014 particle ceiling \u00b7 now ${reached} bodies`
        : `spawned ${got} \u00b7 now ${reached} bodies`, 'good');
    } catch (e) { this._say('! ' + e.message, 'bad'); }
  },

  cmd_reset() {
    try { window.Sim?.reset?.(); this._say('simulation reset', 'good'); }
    catch (e) { this._say('! ' + e.message, 'bad'); }
  },

  cmd_scale(a) {
    const px = a && a.length ? Number(a[0]) : NaN;
    if (Number.isFinite(px) && px > 0) {
      const g = Scale.gravityAt(px), v = Scale.orbitalSpeedAt(px), T = Scale.orbitalPeriodAt(px);
      return this._report(`SCALE AT ${px.toLocaleString()} px`, [
        `distance   ${Scale.km(px).toLocaleString(undefined,{maximumFractionDigits:0})} km  (${Scale.au(px).toFixed(5)} AU)`,
        `gravity    ${g.toExponential(4)} m/s\u00b2`,
        `orbit v    ${(v/1000).toFixed(3)} km/s`,
        `period     ${(T/86400).toLocaleString(undefined,{maximumFractionDigits:2})} days  (${(T/3.15576e7).toFixed(4)} yr)`,
      ].join('\n'));
    }
    this._report('THE SCALE', Scale.report());
  },

  cmd_stars() {
    const E = (typeof window !== 'undefined' && window._Effects) || null;
    const b = E && E._starBudgetLast;
    if (!b) return this._say('no bake recorded yet \u2014 the budget reports after the first star bake', 'bad');
    this._report('STAR ATLAS BUDGET', [
      `cap          ${b.capMB}MB`,
      `granted      ${b.frames} frames @ scale ${b.scale}`,
      `size         ${b.mb}MB`,
      `clamped      ${b.clamped ? 'YES \u2014 request exceeded the cap' : 'no'}`,
    ].join('\n'));
  },

  // → ai_world.md#cmd-rates
  // THE RATE SWEEP. Drives screenTargetFps across every rate we care about and
  // asks, for each one, what the glass actually delivered.
  //
  // WHAT IT CANNOT SEE, STATED FIRST. Every period this reads comes from the rAF
  // timestamp, so it can only ever see WHAT THE COMPOSITOR HANDED US. If the OS
  // or the vendor caps the panel below its rated speed, that cap is upstream of
  // every clock we own and this sweep cannot detect it, prove it or rule it out.
  // It measures what we can reach. It does not measure what the hardware could do.
  //
  // SILENT UNTIL THE END. Measured this session: rendering one console report
  // costs ~160ms in the frame that draws it, 35% of all our JS in a 120-frame
  // window. A sweep that printed per rate would measure its own printing at
  // every rung. Collect, then report once. ru_01.
  //
  // THE PANEL IS DETECTED ONCE, NOT PER RUNG. Driven at 5fps the periods are
  // ~200ms, which is 6 x 33.33 as truly as it is 18 x 11.11, so a per-rung beat
  // fit would elect a different panel at every rung and none of the rows would
  // be comparable. Leg 0 runs unclamped, fixes the beat, and every later rung is
  // expressed in multiples of THAT.
  //
  // IT WRITES THE KNOB THROUGH setMachine, NOT THROUGH THE PIANO. Not because
  // the Piano clamps — that clamp was removed at 1.022 and every key is now
  // pressable — but because a sweep is a machine write and must not land in the
  // undo stack or read back as something the hand set. ScreenGov is frozen for
  // the whole run: it infers Hz from frame deltas and this drives frame deltas,
  // which is the exact feedback loop of the 1.021 oscillation bug.
  async cmd_rates(a) {
    const V = (typeof window !== 'undefined' && window._VsyncProbe) || null;
    if (!V || typeof V.ringMeans !== 'function') return this._say('VsyncProbe ring door unavailable', 'bad');
    if (this._busy) return this._say('a measurement is already running', 'bad');

    const DEFAULT = [5, 6, 9, 10, 12, 15, 18, 20, 24, 30, 36, 45, 60, 72, 90, 120];
    const list = (a && a.length ? a.map(x => _n(x, NaN)) : DEFAULT)
      .filter(x => Number.isFinite(x) && x >= 1 && x <= 240)
      .sort((x, y) => x - y);
    if (!list.length) return this._say('usage: rates [hz hz hz]  \u2014 default sweeps 5..120', 'bad');

    const KNOB = 'screenTargetFps';
    const wasManual = ManualOverrides.isManual(KNOB);
    // .base(), NOT .get() — see ai_stats.md#base-restore. The knob-master
    // page's gain tree and this console share the same ManualOverrides
    // singleton; opening that page and running `rates` in the same session
    // would otherwise bake a live master multiplier into this restore.
    const wasValue  = ManualOverrides.base(KNOB, null);
    const canFreeze = typeof ScreenGov.freeze === 'function';

    const SETTLE_F = 24, SETTLE_MS = 2000;
    const RUN_F = 200, RUN_MS = 3000, MIN_ROWS = 8;
    const secs = Math.ceil(((list.length + 1) * (SETTLE_MS + RUN_MS)) / 1000);
    this._say(`sweeping ${list.length} rates \u00b7 ~${secs}s \u00b7 silent until done \u2014 do not touch the screen`, 'good');

    this._busy = true;
    if (canFreeze) ScreenGov.freeze();
    const legs = [];
    let panel = null;

    const measure = async () => {
      await this._sample(SETTLE_F, SETTLE_MS);
      V.reset();
      await this._sample(RUN_F, RUN_MS);
      const m = V.ringMeans();
      const rows = V.rings().rows.filter(r => r.filled);
      // TWO CLOCKS, KEPT APART ON PURPOSE. `periods` is callback-to-callback and
      // the screen knob cannot move it; `draws` is draw-to-draw and is the only
      // one that answers what rate the app actually presented at.
      return {
        m,
        periods: rows.map(r => r.period).filter(p => p > 0.5),
        draws: (typeof V.drawIntervals === 'function') ? V.drawIntervals() : [],
      };
    };

    try {
      // LEG 0 — UNCLAMPED. Ask for more than any panel can give, so the rate we
      // measure is the one the compositor chose and not one we imposed.
      ManualOverrides.setMachine(KNOB, 240);
      const nat = await measure();
      panel = beatFit(nat.periods, Math.round(ScreenGov?.hz || 0));
      legs.push({ rate: 'native', want: null, m: nat.m, n: nat.periods.length, periods: nat.periods, draws: nat.draws });

      for (const rate of list) {
        ManualOverrides.setMachine(KNOB, rate);
        const got = ManualOverrides.get(KNOB, null);
        const leg = await measure();
        legs.push({ rate, want: 1000 / rate, applied: got, m: leg.m, n: leg.periods.length, periods: leg.periods, draws: leg.draws });
      }
    } catch (e) {
      this._say('! ' + (e?.message || e), 'bad');
    } finally {
      try {
        if (wasManual) ManualOverrides.setMachine(KNOB, wasValue);
        else ManualOverrides.reset(KNOB);
      } catch (_) {}
      if (canFreeze) ScreenGov.thaw();
      this._busy = false;
    }

    if (!panel || !panel.win) {
      return this._report('RATE SWEEP', [
        'PANEL UNQUANTISED at leg 0 \u2014 no candidate beat fits the native periods.',
        'Every rung below would be expressed in a beat that was never established,',
        'so no row is reported. Re-run idle, or run `bands raw` and read leg 0 by hand.',
      ].join('\n'));
    }

    const beat = panel.win.beat, phz = panel.win.hz;
    const nat = legs[0];
    const out = [
      `panel        ${phz}Hz \u00b7 ${_f(beat)}ms beat \u00b7 miss ${_f(panel.win.mean)}ms over ${nat.n} frames`,
      `native       call ${_f(1000 / (nat.m.periodMs || 1), 1)}fps \u00b7 draw ${
        nat.draws.length >= 4
          ? _f(1000 / (nat.draws.reduce((x, y) => x + y, 0) / nat.draws.length), 1) + 'fps'
          : '\u2014'} \u00b7 js ${_f(nat.m.jsMs)}ms`,
      `ScreenGov INFERS ${panel.inferred || '?'}Hz \u2014 not read from glass, and it cannot see`,
      'an OS or vendor cap upstream of the compositor. This sweep measures REACH,',
      'not capability. A rate absent here is unreachable BY US, not proven absent.',
      '',
      'want is the rate asked of screenTargetFps. DRAW is the rate the app then',
      'presented at, measured draw-to-draw. CALL is how often rAF ran, which the',
      'knob does NOT gate \u2014 mn_loop requests every frame unconditionally.',
      '',
      '  ' + _pad('want', 7) + _pad('draw', 9) + _pad('call', 9) + _pad('k', 7)
           + _pad('even', 7) + _pad('held', 15) + 'js',
    ];

    for (let i = 1; i < legs.length; i++) {
      const L = legs[i];
      if (!L.m || L.n < MIN_ROWS) {
        out.push('  ' + _pad(L.rate + 'Hz', 7) + `THIN \u2014 only ${L.n} frames in ${RUN_MS}ms, not reported`);
        continue;
      }
      const kIdeal = phz / L.rate;
      // k BELOW 1 IS NOT ODD, IT IS UNREACHABLE. A request above the panel cannot
      // alternate its way to the answer; there is no shorter frame to borrow.
      // Reporting 120Hz on 90Hz glass as `k 0.75 even NO` was wrong twice over.
      const above = kIdeal < 1;
      const even = !above && Number.isInteger(kIdeal);
      const callFps = 1000 / (L.m.periodMs || 1);

      // HELD IS MEASURED ON THE DRAW CLOCK. Bucketing callback periods produced
      // x1:100% at every rate below 24 — true, meaningless, and it read as a rate
      // held perfectly. One bucket here is an even rate actually held; two is
      // alternation, which averages right and stutters on the thumb.
      const dr = L.draws || [];
      let drawFps = null, held = 'no draws';
      if (dr.length >= 4) {
        const dmean = dr.reduce((x, y) => x + y, 0) / dr.length;
        drawFps = 1000 / (dmean || 1);
        held = topShares(bucket(dr, p => Math.max(1, Math.round(p / beat))), dr.length);
      }
      const appliedNote = (L.applied != null && Math.round(L.applied) !== L.rate) ? `!${L.applied}` : '';
      out.push('  ' + _pad(L.rate + 'Hz' + appliedNote, 7)
        + _pad(drawFps == null ? '\u2014' : _f(drawFps, 1) + 'fps', 9)
        + _pad(_f(callFps, 1) + 'fps', 9)
        + _pad(above ? '<1' : even ? String(kIdeal) : _f(kIdeal, 2), 7)
        + _pad(above ? 'ABOVE' : even ? 'yes' : 'NO', 7)
        + _pad(held, 15) + _f(L.m.jsMs));
    }

    out.push('',
      'k is panel beats per requested frame. INTEGER k is the only kind a panel',
      'can hold evenly; a fractional k MUST alternate long and short frames, which',
      'averages to the right number, graphs clean, and stutters on the thumb.',
      'k BELOW 1 is ABOVE the panel and cannot be reached at all.',
      `On ${phz}Hz the even rates are: ` + evenRates(phz).join(', '),
      'Even on 60, 90 AND 120 alike: 5, 6, 10, 15, 30 \u2014 the rates that need no',
      'ruling about which panel the person holding the phone happens to own.');
    this._report('RATE SWEEP', out.join('\n'));
  },

  cmd_bands(a) {
    const V = (typeof window !== 'undefined' && window._VsyncProbe) || null;
    if (!V || typeof V.bands !== 'function') return this._say('VsyncProbe.bands() unavailable', 'bad');
    const mode = ((a && a[0]) || '').toLowerCase();
    // → ai_world.md#cmd-bands
    if (mode === 'raw' || mode === 'rings') return this._bandsRaw(V, _n(a[1], 12) | 0);
    const b = V.bands();
    const R = (typeof V.ringMeans === 'function') ? V.ringMeans() : null;
    // → ai_world.md#bands-source
    // THE HEADLINE IS THE RING MEAN. The EMA line stays underneath so that every
    // figure quoted from this verb before 1.022 remains locatable — deleting it
    // would make the old readings incomparable with nothing to say why.
    if (!R) {
      return this._report('FRAME BANDS', [
        'source       EMA ONLY \u2014 ring means unavailable in this build',
        `period       ${_f(b.periodMs)}ms`,
        `lag ${_f(b.lagMs)}   js ${_f(b.jsMs)}   gap ${_f(b.gapMs)}`,
      ].join('\n'));
    }
    const p = R.periodMs || 1;
    const pct = (v) => ((v / p) * 100).toFixed(1);
    const ours = Math.min(R.idleMs, R.lagMs);
    this._report('FRAME BANDS', [
      `source       ring mean over ${R.n} frames (flat, telescopes)`,
      `period       ${_f(R.periodMs)}ms   ${_f(1000 / p, 1)}fps`,
      '',
      `lag          ${_f(R.lagMs)}ms  (${pct(R.lagMs)}%)   ← before our callback`,
      `  ours       ${_f(ours)}ms   main thread busy`,
      `  theirs     ${_f(R.lagMs - ours)}ms   browser dispatched late`,
      `js           ${_f(R.jsMs)}ms  (${pct(R.jsMs)}%)   ← ALL MsProbe can see`,
      `gap          ${_f(R.gapMs)}ms  (${pct(R.gapMs)}%)   ← after exit, compositor/GPU`,
      `             sum ${_f(R.sumMs)} vs period ${_f(R.periodMs)}  resid ${_f(R.residMs)}`,
      '',
      `contention   ${_f(R.idleMs)}ms avg, ${_f(b.contentionMax)}ms worst`,
      `verdict      ${b.verdict}`,
      '',
      `EMA (old headline, kept for comparability, biased LOW on skew):`,
      `  period ${_f(b.periodMs)}  lag ${_f(b.lagMs)}  js ${_f(b.jsMs)}  gap ${_f(b.gapMs)}`,
      `  EMA sum ${_f(b.lagMs + b.jsMs + b.gapMs)} vs EMA period ${_f(b.periodMs)} \u2014 these need not agree`,
    ].join('\n'));
  },

  // → ai_world.md#bandsraw
  // THE DISCRIMINATOR. Per frame the band identity is exact and t cancels out of
  // it, so this run separates two faults that look identical in the EMA report:
  //   identity HOLDS per frame -> the timestamps are sound and the fault is in
  //     the four separately-maintained means. Fix the bookkeeping.
  //   identity FAILS per frame -> a timestamp is wrong. gap is the only line
  //     that mixes the rAF stamp with performance.now(), and W.VSYNC-NEGATIVE
  //     says it has already been seen going negative.
  // It does NOT rule which. It names which half to open.
  _bandsRaw(V, want) {
    if (typeof V.rings !== 'function') {
      return this._say('VsyncProbe.rings() unavailable \u2014 this build predates the ring door', 'bad');
    }
    const R = V.rings();
    const f = R.rows.filter(r => r.filled);
    if (!f.length) return this._say('ring is empty \u2014 no frames recorded yet', 'bad');

    const mean = (k) => f.reduce((s, r) => s + r[k], 0) / f.length;
    // THE TEST IS THE MEAN, NOT THE ROW. period is t-to-t, the sum is
    // exit-to-exit, so every row carries that frame's jitter delta and a
    // per-row residual of zero is NOT expected. Across the ring the deltas
    // telescope to (exit_last - exit_first) - (t_last - t_first) over N, which
    // is ~0 for any bounded jitter. A synthetic clean stream reads median
    // |resid| 0.39ms and 13 rows over 1ms while the mean sits at zero: judging
    // this on the median would have called a healthy probe broken.
    const sorted = f.map(r => Math.abs(r.resid)).sort((x, y) => x - y);
    const med  = sorted[sorted.length >> 1];
    const over = f.filter(r => Math.abs(r.resid) > 1).length;
    const negGap = f.filter(r => r.gap < 0).length;
    const negLag = f.filter(r => r.lag < 0).length;
    const negJs  = f.filter(r => r.js  < 0).length;
    const ghost  = R.rows.filter(r => !r.filled && r.js !== 0).length;
    const zeroIdle = f.filter(r => r.idle === 0).length;

    const b = V.bands();
    const emaSum = b.lagMs + b.jsMs + b.gapMs;

    // THE HISTOGRAM READS EVERY FILLED ROW. The table below is the worst rows
    // by residual, which is a biased sample and must never be the evidence for
    // a claim about the panel.
    const periods = f.map(r => r.period).filter(p => p > 0.5);
    const B = beatFit(periods, Math.round(ScreenGov?.hz || 0));
    const beatBlock = [];
    beatBlock.push('PERIOD QUANTISATION \u2014 all ' + periods.length + ' filled rows');
    for (const x of B.fits) {
      const mark = (B.win && x.hz === B.win.hz) ? '  <- LARGEST BEAT THAT FITS' : '';
      beatBlock.push('  ' + _pad(x.hz + 'Hz', 7) + _pad(_f(x.beat) + 'ms', 9)
        + 'miss ' + _pad(_f(x.mean) + 'ms', 8) + _pad(x.off + '/' + periods.length, 9) + mark);
    }
    beatBlock.push(`  ScreenGov INFERS ${B.inferred || '?'}Hz from frame deltas \u2014 not read from glass`);
    if (!B.win) {
      beatBlock.push('  UNQUANTISED \u2014 no candidate beat fits. Report nothing about the panel.');
    } else {
      const beat = B.win.beat;
      const hist = new Map();
      for (const p of periods) {
        const k = Math.max(1, Math.round(p / beat));
        hist.set(k, (hist.get(k) || 0) + 1);
      }
      const keys = [...hist.keys()].sort((x, y) => x - y).slice(0, 12);
      beatBlock.push('', `  beats of ${_f(beat)}ms (${B.win.hz}Hz)`);
      for (const k of keys) {
        const c = hist.get(k);
        beatBlock.push('  ' + _pad('x' + k, 5) + _pad(_f(k * beat) + 'ms', 10)
          + _pad(String(c), 5) + '\u2588'.repeat(Math.max(1, Math.round(c / periods.length * 30))));
      }
    }
    const n = Math.max(1, Math.min(R.ring, want || 12));    const worst = f.slice().sort((x, y) => Math.abs(y.resid) - Math.abs(x.resid)).slice(0, n);
    const head = '  ' + _pad('#', 4) + _pad('lag', 8) + _pad('js', 8) + _pad('gap', 8) + _pad('sum', 8) + _pad('period', 8) + 'resid';
    const table = worst.map(r => '  ' + _pad(String(r.i), 4)
      + _pad(_f(r.lag, 1), 8) + _pad(_f(r.js, 1), 8) + _pad(_f(r.gap, 1), 8)
      + _pad(_f(r.sum, 1), 8) + _pad(_f(r.period, 1), 8) + _f(r.resid, 1));

    const meanResid = mean('resid');
    const tol = Math.max(1, mean('period') * 0.02);
    const holds = Math.abs(meanResid) <= tol;
    const verdict = holds
      ? 'IDENTITY HOLDS \u2014 the timestamps are sound. The EMA disagreement is in\n             the four separately-maintained means, NOT in the clocks.'
      : 'IDENTITY FAILS \u2014 a timestamp is wrong, not the bookkeeping.'
        + (negGap ? '\n             gap went NEGATIVE ' + negGap + ' times. That is W.VSYNC-NEGATIVE,\n             and gap is the only line mixing the rAF stamp with now().' : '');

    this._report(`FRAME BANDS \u2014 RAW RINGS (worst ${worst.length} of ${f.length})`, [
      `filled       ${f.length} of ${R.ring} slots \u00b7 ${R.frames} frames seen \u00b7 head ${R.head}`,
      '',
      'THE IDENTITY   gap + lag + js  ==  period   (t cancels; test the MEAN)',
      `  mean resid       ${_f(meanResid)}ms   tolerance \u00b1${_f(tol)}ms  <- THE TEST`,
      `  verdict          ${verdict}`,
      '',
      'JITTER \u2014 NOT THE FAULT. period is t-to-t, the sum is exit-to-exit, so',
      'each row carries its own jitter delta. These two are expected to be large.',
      `  median |resid|   ${_f(med)}ms`,
      `  rows over 1ms    ${over} of ${f.length}`,
      '',
      'UNWEIGHTED RING MEANS   (compare against the EMAs bands prints)',
      `  lag ${_f(mean('lag'))}   js ${_f(mean('js'))}   gap ${_f(mean('gap'))}   period ${_f(mean('period'))}`,
      `  sum ${_f(mean('sum'))}  vs period ${_f(mean('period'))}`,
      `  EMA sum ${_f(emaSum)}  vs EMA period ${_f(b.periodMs)}`,
      '',
      'SIGN FAULTS',
      `  negative gap ${negGap} \u00b7 lag ${negLag} \u00b7 js ${negJs}`,
      `  js in unwritten slot ${ghost}   (frame-1 artifact if 1, a fault if more)`,
      `  idle exactly 0 in ${zeroIdle} of ${f.length} rows`,
      '',
      'CAVEAT \u2014 idle may sit in the WRONG ROW. _pingContention posts at exit(N)',
      'and the reply writes to _i-1 whenever it ARRIVES, which under load is a',
      'later frame. idle is the sole source of the ours/theirs split. NOT CHANGED',
      'this run: fixing an instrument mid-measurement is the fault ru_01 names.',
      '',
      ...beatBlock,
      '',
      head,
      ...table,
    ].join('\n'));
  },

  cmd_predict() {
    const tick = (typeof window !== 'undefined' && window.Sim?.tick) || 0;
    const tps  = ManualOverrides.get('physicsTimeScale', 1);
    const fms  = (typeof window !== 'undefined' && window._RenderPulse?.interval) || 16.7;
    this._report('THE EVENT SCHEDULE', EventSchedule.report(tick, tps, fms));
  },

  cmd_residue(a) {
    const mode = (a[0] || '').toLowerCase();
    let r;
    try { r = ManualOverrides.residue(); } catch (e) { return this._say('! ' + e.message, 'bad'); }
    if (mode === 'purge' || mode === 'purgeall') {
      const freed = ManualOverrides.purgeResidue({ purgeAll: mode === 'purgeall' });
      return this._say(`released ${freed.length} to AUTO: ${freed.join(', ') || '(none)'}`, 'good');
    }
    const body = [
      `manual ${r.manual}   user ${r.user}   machine ${r.machine}   unknown ${r.unknown}`,
      '',
      ...r.rows.map(x => '  ' + _pad(x.key, 26) + _pad(x.value, 12) + x.origin),
      '',
      'machine/unknown were never a human choice \u2014 `residue purge` releases those only.',
    ].join('\n');
    this._report(`RESIDUE (${r.manual} knobs pinning governors)`, body);
  },

  cmd_pixels(a) {
    const n = (a && a.length) ? Math.max(1, Math.min(600, Number(a[0]) | 0)) : 30;
    const W = 360, H = 800, S = 64;
    let cv, sc;
    try {
      cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const ctx = cv.getContext('2d', { alpha: false });

      // → ai_world.md#cmd-pixels
      sc = document.createElement('canvas'); sc.width = S; sc.height = S;
      const sctx = sc.getContext('2d');
      const grad = sctx.createRadialGradient(S / 2, S / 2, 2, S / 2, S / 2, S / 2);
      grad.addColorStop(0, '#cfe8ff'); grad.addColorStop(1, '#20406a');
      sctx.fillStyle = grad; sctx.beginPath();
      sctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); sctx.fill();

      const pv = new PixelVerse(W, H);
      const sprite = { w: S, h: S, px: new Uint32Array(S * S) };
      for (let i = 0; i < S * S; i++) sprite.px[i] = PixelVerse.pack(90, 140, 200, 255);

      const pos = [];
      let seed = 1337;
      const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
      for (let i = 0; i < n; i++) pos.push([(rnd() * (W - S)) | 0, (rnd() * (H - S)) | 0]);

      const REPS = 20;
      const time = (fn) => {
        fn(); fn();                                    // → ai_world.md#time
        const t0 = performance.now();
        for (let k = 0; k < REPS; k++) fn();
        return (performance.now() - t0) / REPS;
      };

      const legA = time(() => {
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < n; i++) ctx.drawImage(sc, pos[i][0], pos[i][1]);
      });

      const legB = time(() => {
        pv.clear(0);
        for (let i = 0; i < n; i++) pv.stamp(sprite, pos[i][0], pos[i][1]);
        pv.present(ctx);
      });

      const legC = time(() => {
        pv.clear(0);
        for (let i = 0; i < n; i++) {
          pv._resetDirty();
          pv.stamp(sprite, pos[i][0], pos[i][1]);
          pv.present(ctx);
        }
      });

      const cpuOnly = time(() => {
        pv.clear(0);
        for (let i = 0; i < n; i++) pv.stamp(sprite, pos[i][0], pos[i][1]);
        pv._resetDirty();
      });

      const best = Math.min(legA, legB, legC);
      const winner = best === legA ? RENDER_PATHS[0]
                   : best === legB ? RENDER_PATHS[1]
                   : RENDER_PATHS[2];
      const budget = 16.7;
      const per = (ms) => (ms / n).toFixed(4);

      this._report(`RENDER PATH \u2014 ${n} sprites, ${W}\u00d7${H}`, [
        `A  ${RENDER_PATHS[0].tag.padEnd(4)} drawImage \u00d7${n} ......... ${legA.toFixed(2)} ms   (${per(legA)} ms each)`,
        `B  ${RENDER_PATHS[1].tag.padEnd(4)} stamp + 1 upload ....... ${legB.toFixed(2)} ms   (${per(legB)} ms each)`,
        `C  ${RENDER_PATHS[2].tag.padEnd(4)} stamp + ${n} uploads .... ${legC.toFixed(2)} ms   (${per(legC)} ms each)`,
        ``,
        `   of B, the CPU stamping alone .... ${cpuOnly.toFixed(2)} ms`,
        `   so the union upload costs ....... ${(legB - cpuOnly).toFixed(2)} ms`,
        ``,
        `FASTEST: ${winner.name}  (renderMode ${winner.v})`,
        `60fps budget is ${budget} ms/frame \u2014 ${best < budget ? 'fits with ' + (budget - best).toFixed(1) + ' ms to spare' : 'OVER by ' + (best - budget).toFixed(1) + ' ms'}`,
        ``,
        legC < legB
          ? 'N disjoint uploads beat one union \u2014 the driver charges by AREA.'
          : 'One union upload beats N \u2014 the driver charges per CALL, so batch.',
        legA < legB && legA < legC
          ? 'The GPU wins here. Software emulation buys per-pixel maths, not speed.'
          : 'Software emulation is competitive \u2014 the pixel verse is affordable.',
        ``,
        `Select it with the RENDER PATH button \u2014 TAP reads, LONG-PRESS advances \u2014`,
        `or by hand with knob renderMode:`,
        ...RENDER_PATHS.map(p => `   ${p.v} = ${p.name}`),
        ``,
        `Nothing in js/rendering/ reads renderMode yet, so the knob states the`,
        `intent and not the frame. This race is the evidence for wiring it.`,
      ].join('\n'));
    } catch (e) {
      this._say('! pixels: ' + e.message, 'bad');
    } finally {
      if (cv) { cv.width = 0; cv.height = 0; }
      if (sc) { sc.width = 0; sc.height = 0; }
    }
  },

  cmd_js(a, line) {
    const expr = String(line).slice(String(line).indexOf('js') + 2).trim();
    if (!expr) return this._say('usage: js <expr>', 'bad');
    try {
      // → ai_world.md#cmd-js
      const out = (0, eval)(expr);
      this._report('JS', typeof out === 'object' ? JSON.stringify(out, null, 1) : String(out));
    } catch (e) { this._say('! ' + (e?.message || e), 'bad'); }
  },

};
