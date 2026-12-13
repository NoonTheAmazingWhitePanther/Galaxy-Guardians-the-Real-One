// → ai_stats.md#file
// @role: sampling, the statistics face, probe and A/B. A part of AiConsole, assembled by the barrel
import { ManualOverrides } from '../../core/co_governor.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { state } from '../../core/co_state.js';
import { MapRule } from '../../core/maps/ma_map-rule.js';
// → ai_stats.md#stats
import { DEFAULT_MAX_MS, MIN_HONEST_FRAMES, MIN_HONEST_MS, _n, _f, _pad } from './ai_util.js';

export const stats = {
  _sample(frames, maxMs = DEFAULT_MAX_MS, onFrame = null) {
    // → ai_stats.md#sample
    const HARD_CEILING_MS = 20000;    // → ai_stats.md#hard-ceiling-ms
    const REL_STALL = 8;              // → ai_stats.md#rel-stall
    return new Promise((resolve) => {
      const dt = [];
      const t0 = performance.now();
      let last = t0, n = 0, dropped = 0, hidden = false, stoppedBy = 'frames';
      const onHide = () => { if (document.hidden) hidden = true; };
      document.addEventListener('visibilitychange', onHide);
      const done = () => {
        document.removeEventListener('visibilitychange', onHide);
        const elapsed = performance.now() - t0;
        let kept = dt.slice(1);                     // → ai_stats.md#kept
        // → ai_stats.md#done
        if (kept.length >= 5) {
          const sorted = [...kept].sort((a, b) => a - b);
          const med = sorted[sorted.length >> 1];
          const before = kept.length;
          kept = kept.filter(v => v <= med * REL_STALL);
          dropped += before - kept.length;
        }
        if (dropped) this._say(`  (dropped ${dropped} stalled frame${dropped > 1 ? 's' : ''})`);
        if (hidden) this._say('  ! app was backgrounded \u2014 this sample is void', 'bad');
        resolve({ dt: kept, elapsed, stoppedBy, asked: frames, hidden });
      };
      const step = (t) => {
        const d = t - last; last = t;
        if (d > HARD_CEILING_MS) dropped++; else dt.push(d);
        if (onFrame) onFrame();
        if (++n >= frames) { stoppedBy = 'frames'; return done(); }
        if (t - t0 >= maxMs) { stoppedBy = 'time'; return done(); }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  },

  _measure(sample) {
    const st = this._stats(sample.dt);
    st.elapsed = sample.elapsed;
    st.stoppedBy = sample.stoppedBy;
    st.asked = sample.asked;
    // → ai_stats.md#measure
    st.thin = st.n < MIN_HONEST_FRAMES && st.elapsed < MIN_HONEST_MS;
    return st;
  },

  _sampleNote(st) {
    const base = `${st.n} frames in ${(st.elapsed / 1000).toFixed(1)}s` +
                 (st.stoppedBy === 'time' ? ` \u2014 TIME-BOXED at ${(st.elapsed / 1000).toFixed(1)}s (asked ${st.asked})` : '');
    return st.thin
      ? base + `  \u26a0 THIN SAMPLE \u2014 under ${MIN_HONEST_FRAMES} frames, treat p95/max as indicative only`
      : base;
  },

  _stats(dt) {
    if (!dt.length) return { fps: 0, avg: 0, min: 0, max: 0, p95: 0, n: 0 };
    const s = [...dt].sort((a, b) => a - b);
    const avg = dt.reduce((a, b) => a + b, 0) / dt.length;
    return {
      n: dt.length, avg,
      min: s[0], max: s[s.length - 1],
      p95: s[Math.min(s.length - 1, Math.floor(s.length * 0.95))],
      fps: avg > 0 ? 1000 / avg : 0,
    };
  },

  async cmd_probe(a) {
    const frames = Math.max(30, Math.min(1800, _n(a[0], 180) | 0));
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;
    this._say(`measuring ${frames} frames\u2026`);
    try {
      // → ai_stats.md#cmd-probe
      const boxArg = _n(a[1], 0);
      const maxMs = boxArg > 0
        ? Math.max(500, Math.min(60000, boxArg * 1000))
        : this._autoBox(frames);
      try { MsProbe.resetAll(); } catch (_) {}
      const st = this._measure(await this._sample(frames, maxMs));
      const S = (typeof window !== 'undefined' && window.Sim) || {};
      const V = (typeof window !== 'undefined' && window._VsyncProbe) || null;
      let top = [];
      try {
        top = Object.entries(MsProbe.allAsMap() || {})
          .map(([l, s]) => [l, s?.avg || 0]).sort((x, y) => y[1] - x[1]).slice(0, 6);
      } catch (_) {}
      const body = [
        `sample       ${this._sampleNote(st)}`,
        `fps avg      ${_f(st.fps, 1)}`,
        `frame ms     avg ${_f(st.avg)}   min ${_f(st.min)}   p95 ${_f(st.p95)}   max ${_f(st.max)}`,
        V ? `vsync        lag ${_f(V.lagMs)}  js ${_f(V.jsMs)}  gap ${_f(V.gapMs)}  period ${_f(V.periodMs)}` : 'vsync        (probe not exposed on window._VsyncProbe)',
        V && typeof V.bands === 'function'
          ? `contention   ${_f(V.idleMs)}ms — ${V.bands().verdict}`
          : 'contention   (contention probe unavailable)',
        `bodies       ${state?.bodies?.length ?? '?'}`,
        // → ai_stats.md#body
        `gravgrid     ${this._gridState().label}`,
        `buffer       ${S.bufferPx ?? '?'}   ui ${S.uiPx ?? '?'}`,
        `scales       world ${S.renderScale ?? '?'}  gui ${S.guiScale ?? '?'}  worldDpr ${S.worldDpr ?? '?'}`,
        `viewport     ${window.innerWidth | 0}\u00d7${window.innerHeight | 0}  dpr ${window.devicePixelRatio || 1}`,
        `anchorMoves  ${MapRule?.stats?.anchorMoves ?? '?'}   fieldMs ${MapRule?.stats?.fieldMs ?? '?'}   idle ${MapRule?.stats?.idle ?? '?'}/${MapRule?.stats?.renters ?? '?'}`,
        'top probes   ' + (top.length ? top.map(([l, v]) => `${l} ${_f(v, 3)}`).join('  ') : '(none)'),
      ].join('\n');
      this._report(`PROBE ${frames}f`, body);
    } finally { this._busy = false; }
  },

  async cmd_ab(a) {
    const [key, aRaw, bRaw] = a;
    if (!key || aRaw === undefined || bRaw === undefined) {
      return this._say('usage: ab <knob> <a> <b> [frames=180]', 'bad');
    }
    const A = _n(aRaw, NaN), B = _n(bRaw, NaN);
    if (!Number.isFinite(A) || !Number.isFinite(B)) return this._say('A and B must be numbers', 'bad');
    const frames = Math.max(30, Math.min(1800, _n(a[3], 180) | 0));
    const SETTLE = 12;
    if (this._busy) return this._say('a measurement is already running', 'bad');
    this._busy = true;

    const wasManual = ManualOverrides.isManual(key);
    // → ai_stats.md#base-restore
    // .base(), NOT .get(). A live master over this knob's group would make
    // .get() return the GAINED value — restoring THAT after the A/B test would
    // permanently bake the current gain multiplier into the hand-set value,
    // even after the master returns to neutral. Found by proof, not by a
    // screen: gv_gain.js's own law is that gain is never written into a knob;
    // this restore path was the one place still capable of writing it in.
    const wasValue  = ManualOverrides.base(key, null);
    // → ai_stats.md#cmd-ab
    const boxArg = _n(a[4], 0);
    const maxMs = boxArg > 0
      ? Math.max(500, Math.min(60000, boxArg * 1000))
      : this._autoBox(frames);
    const needGrid = this._gridState().ok;
    const _bodies = () => state?.bodies?.length ?? 0;
    const leg = async (v) => {
      // → ai_stats.md#leg
      ManualOverrides.setMachine(key, v);
      if (needGrid && !(await this._stabilize())) {
        this._say('  ! grid did not stabilise for this leg \u2014 the verdict will be void', 'bad');
      }
      await this._sample(SETTLE, 2000);
      if (needGrid && !this._gridState().ok) {
        await this._regrid();
        await this._sample(SETTLE, 2000);
      }
      const grid0 = this._gridState().mode, b0 = _bodies();
      let live = 0, seen = 0;
      const r = this._measure(await this._sample(frames, maxMs, () => {
        seen++; if (this._gridOk()) live++;
      }));
      r.duty = seen ? live / seen : 1;
      r.grid0 = grid0; r.grid1 = this._gridState().mode;
      r.b0 = b0;       r.b1 = _bodies();
      return r;
    };

    try {
      this._say(`A/B ${key}: ${A} vs ${B}, ${frames} frames each (+${SETTLE} discarded)\u2026`);
      const ra = await leg(A);
      const rb = await leg(B);
      const dF = rb.fps - ra.fps;
      const dMs = rb.avg - ra.avg;
      const pct = ra.avg > 0 ? (dMs / ra.avg) * 100 : 0;
      const thin = ra.thin || rb.thin;
      const NOISE_MS = Math.max(0.40, 0.025 * ra.avg), GATE = NOISE_MS * 1.5;
      const dutyGap = Math.abs(ra.duty - rb.duty);
      const gridEnds = new Set([ra.grid0, ra.grid1, rb.grid0, rb.grid1]).size > 1;
      const gridMoved = gridEnds || dutyGap > 0.05;
      const bDrift = ra.b0 > 0 ? Math.abs(rb.b1 - ra.b0) / ra.b0 : 0;
      const uneven = (ra.stoppedBy === 'time' || rb.stoppedBy === 'time') &&
                     Math.abs(ra.n - rb.n) > 0.10 * Math.max(ra.n, rb.n);
      const soft = [
        bDrift > 0.02 ? `load drifted ${(bDrift * 100).toFixed(0)}% (favours B)` : '',
        uneven ? `legs unequal (${ra.n} vs ${rb.n} frames, time-boxed)` : '',
        Math.min(ra.duty, rb.duty) < 0.98 && !gridMoved
          ? `grid flickered (${(Math.min(ra.duty, rb.duty) * 100).toFixed(0)}% live)` : '',
      ].filter(Boolean);
      const verdict =
        gridMoved
          ? `VOID \u2014 THE LEGS RAN DIFFERENT ENGINES. ${
              gridEnds ? `Grid state changed mid-test (A ${ra.grid0}\u2192${ra.grid1}, B ${rb.grid0}\u2192${rb.grid1}).` : ''
            }${
              dutyGap > 0.05 ? ` Grid was live ${(ra.duty * 100).toFixed(0)}% of leg A but ${(rb.duty * 100).toFixed(0)}% of leg B.` : ''
            } warm first, confirm GRID, then re-run.`
        : thin
          ? 'INCONCLUSIVE \u2014 thin sample; raise the time box: ab ' + key + ' ' + A + ' ' + B + ' ' + frames + ' 20'
        : Math.abs(dMs) < GATE
          ? `NO MEASURABLE DIFFERENCE \u2014 |${_f(dMs)}ms| under the ${_f(GATE)}ms noise gate`
          : (dMs < 0 ? 'B is faster' : 'A is faster') +
            (Math.abs(dMs) < GATE * 2 ? ' (WEAK \u2014 within 2x the noise gate; repeat it)' : '') +
            (soft.length ? ' \u00b7 SOFT: ' + soft.join('; ') : '');
      const body = [
        `knob         ${key}`,
        `A = ${_pad(A, 10)} fps ${_f(ra.fps, 1)}   ms avg ${_f(ra.avg)}  p95 ${_f(ra.p95)}  max ${_f(ra.max)}`,
        `             ${this._sampleNote(ra)}`,
        `B = ${_pad(B, 10)} fps ${_f(rb.fps, 1)}   ms avg ${_f(rb.avg)}  p95 ${_f(rb.p95)}  max ${_f(rb.max)}`,
        `             ${this._sampleNote(rb)}`,
        `delta        ${dF >= 0 ? '+' : ''}${_f(dF, 1)} fps   ${dMs >= 0 ? '+' : ''}${_f(dMs)} ms   ${pct >= 0 ? '+' : ''}${_f(pct, 1)}%`,
        `verdict      ${verdict}`,
        `grid         A ${ra.grid0}\u2192${ra.grid1} live ${(ra.duty * 100).toFixed(0)}%   B ${rb.grid0}\u2192${rb.grid1} live ${(rb.duty * 100).toFixed(0)}%`,
        `bodies       A ${ra.b0}\u2192${ra.b1}   B ${rb.b0}\u2192${rb.b1}   buffer ${window.Sim?.bufferPx ?? '?'}`,
      ].join('\n');
      this._report(`A/B ${key}`, body);
    } catch (e) {
      this._say('! ' + (e?.message || e), 'bad');
    } finally {
      try {
        if (wasManual) ManualOverrides.setMachine(key, wasValue);
        else ManualOverrides.reset(key);
      } catch (_) {}
      try {
        if (needGrid && !this._gridState().ok) {
          this._say('  restoring grid after knob revert\u2026');
          await this._regrid();
        }
      } catch (_) {}
      this._busy = false;
    }
  },
};
