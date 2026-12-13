// → ec_capture.md#file
// @role: the timed sampler — TARGET_SAMPLES, the capture state, and everything that runs while a capture is live

import { ManualOverrides, ScreenGov } from '../../core/co_governor.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { state } from '../../core/co_state.js';
export const CAPTURE = {
  // → ec_capture.md#capture
  TARGET_SAMPLES: 120,

  _cap: [],
  _capping: false,
  _capT0: 0,
  _capEnd: 0,
  _capNext: 0,
  _capIv: 50,
  _capMeta: null,
  _capFrames: 0,
  _onDone: null,

  MAX_CAPTURE_MS: 10000,

  get captureMs() {
    const v = ManualOverrides.get('exportHistoryMs', 0);
    return Math.max(0, Math.min(this.MAX_CAPTURE_MS, Math.round(v)));
  },

  get bodyCount() {
    try { return (state?.bodies?.length ?? 0) + (state?.loose?.length ?? 0); }
    catch (_) { return null; }
  },

  capture(ms, then = null) {
    const dur = Math.max(100, Math.min(this.MAX_CAPTURE_MS, Math.round(ms || this.captureMs || this.MAX_CAPTURE_MS)));
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    this._cap = [];
    this._capFrames = 0;       // → ec_capture.md#capture
    this._capping = true;
    this._capT0 = now;
    this._capEnd = now + dur;
    this._capIv = Math.max(16, Math.round(dur / this.TARGET_SAMPLES));
    this._capNext = now;
    this._onDone = then;
    this._capMeta = { durationMs: dur, bodiesAtStart: this.bodyCount, startedAt: new Date().toISOString() };
    try { window.UpdateFeed?.push(`CAPTURE ARMED — ${dur}ms @ ${this._capIv}ms · ${this._capMeta.bodiesAtStart} bodies`); } catch (_) {}
    return dur;
  },

  sample(nowMs) {
    if (!this._capping) return;
    const now = nowMs ?? (typeof performance !== 'undefined' ? performance.now() : Date.now());

    // → ec_capture.md#sample
    this._capFrames++;

    if (now >= this._capNext) {
      this._capNext = now + this._capIv;
      const S = (typeof window !== 'undefined' && window.Sim) || {};
      const ph = RenderPulse.phaseAvg || {};
      this._cap.push({
        ms:     Math.round(now - this._capT0),
        bodies: this.bodyCount,
        frame:  +(RenderPulse.beatsMissed * RenderPulse.interval).toFixed(1),
        miss:   RenderPulse.beatsMissed,
        steps:  S.stepsRan ?? null,
        stepMs: S.stepCostMs ?? null,
        ph: { q: ph.queops ?? 0, p: ph.physics ?? 0, d: ph.data ?? 0,
              r: ph.render ?? 0, g: ph.debug ?? 0, o: ph.other ?? 0 },
      });
    }

    if (now >= this._capEnd) {
      this._capping = false;
      this._capMeta.bodiesAtEnd = this.bodyCount;
      this._capMeta.samples = this._cap.length;
      try { window.UpdateFeed?.push(`CAPTURE DONE — ${this._cap.length} samples`); } catch (_) {}
      const done = this._onDone; this._onDone = null;
      if (done) { try { done(); } catch (err) { console.error('[ExportConfig] capture callback:', err); } }
    }
  },

  clearHistory() { this._cap = []; this._capMeta = null; this._capping = false; },

  captureStats() {
    const n = this._cap.length;
    if (!n) return { samples: 0 };
    const f = this._cap.map(s => s.frame);
    const sum = (a) => a.reduce((x, y) => x + (y || 0), 0);
    const worst = this._cap.reduce((a, s) => (s.frame > a.frame ? s : a), this._cap[0]);
    const avgPh = (k) => +(sum(this._cap.map(s => s.ph[k])) / n).toFixed(2);
    return {
      samples: n,
      spanMs:  this._cap[n - 1].ms - this._cap[0].ms,
      // → ec_capture.md#capturestats
      frames: (() => {
        const span    = this._capMeta?.durationMs ?? (this._cap[n - 1].ms - this._cap[0].ms);
        const hz      = ScreenGov.hz || 60;
        const refresh = 1000 / hz;
        const expected = span / refresh;
        const delivered = this._capFrames;
        return {
          displayHz: hz,
          expected:  +expected.toFixed(1),
          delivered,
          ratio:     +(delivered / Math.max(1, expected)).toFixed(3),
          everyNth:  +(expected / Math.max(1, delivered)).toFixed(2),
          realFps:   +((delivered * 1000) / Math.max(1, span)).toFixed(2),
        };
      })(),
      bodies:  { start: this._capMeta?.bodiesAtStart ?? null, end: this._capMeta?.bodiesAtEnd ?? null },
      frameMs: {
        avg:  +(sum(f) / n).toFixed(1),
        min:  +Math.min(...f).toFixed(1),
        max:  +Math.max(...f).toFixed(1),
        med:  +[...f].sort((a, b) => a - b)[n >> 1].toFixed(1),
      },
      fpsAvg:  +(1000 / Math.max(0.01, sum(f) / n)).toFixed(1),
      worst:   { ms: worst.ms, frameMs: worst.frame },
      avgPhases: { queops: avgPh('q'), physics: avgPh('p'), data: avgPh('d'),
                   render: avgPh('r'), debug: avgPh('g'), other: avgPh('o') },
    };
  },

  get historyInfo() {
    const st = this.captureStats();
    return {
      state:    this._capping ? 'RECORDING…' : (st.samples ? `${st.samples} samples` : 'idle'),
      samples:  st.samples || 0,
      avgFrame: st.frameMs?.avg ?? 0,
      fps:      st.fpsAvg ?? 0,
      bodies:   this.bodyCount,
    };
  },
};
