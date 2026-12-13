// → ec_report.md#file
// @role: what the numbers mean — changed knobs, manual keys, the runtime vitals, the device, the snapshot, and the two report bodies

import { config } from '../../core/co_config.js';
import { ManualOverrides, OVERRIDE_DEFAULTS } from '../../core/co_governor.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { QueOps } from '../../core/co_que-ops.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { VsyncProbe } from '../de_vsync-probe.js';
import { _num } from './ec_num.js';
export const REPORT = {
  // → ec_report.md#report
  changed() {
    const out = {};
    for (const [k, base] of Object.entries(OVERRIDE_DEFAULTS)) {
      const o = ManualOverrides[k];
      if (!o || typeof o !== 'object') continue;
      if (o.value !== base) out[k] = { base: _num(base), now: _num(o.value), manual: !!o.isManual };
    }
    return out;
  },

  manualKeys() {
    return Object.entries(ManualOverrides)
      .filter(([, o]) => o && typeof o === 'object' && o.isManual)
      .map(([k]) => k);
  },

  runtime() {
    const probes = {};
    let probeSum = 0;
    for (const st of (MsProbe.all?.() || [])) {           // → ec_report.md#st
      if (!st || !st.calls) continue;
      probes[st.label] = { avg: st.avg, max: st.max, calls: st.calls };
      probeSum += st.avg;
    }
    const S = (typeof window !== 'undefined' && window.Sim) || {};
    return {
      pulseHz:    RenderPulse.hz,
      intervalMs: +RenderPulse.interval.toFixed(2),
      beatsMissed: RenderPulse.beatsMissed,
      keysOn:     RenderPulse.keysOn,
      stepCostMs: S.stepCostMs,
      stepCeiling: S.stepCeiling,
      stepsRan:   S.stepsRan,
      accumulator: _num(S.physicsAccumulator),
      // → ec_report.md#runtime
      bodies:     this.bodyCount,
      frameMs:     +(RenderPulse.beatsMissed * RenderPulse.interval).toFixed(2),
      probedMs:    +probeSum.toFixed(3),
      unmeasuredMs: +((RenderPulse.beatsMissed * RenderPulse.interval) - probeSum).toFixed(2),
      phases: RenderPulse.phaseAvg,
      pulseLedger: RenderPulse.debugInfo?.lastBlame ?? null,
      vsync: VsyncProbe.debugInfo,
      vsyncSeries: VsyncProbe.series(40),
      fit: QueOps.fitInfo,
      costTable: QueOps.costTable.slice(0, 40),
      probes,
    };
  },

  device() {
    if (typeof window === 'undefined') return {};
    return {
      w: window.innerWidth, h: window.innerHeight,
      dpr: window.devicePixelRatio || 1,
      cores: navigator.hardwareConcurrency || 0,
      mem: navigator.deviceMemory || null,
      ua: (navigator.userAgent || '').slice(0, 120),
    };
  },

  snapshot() {
    const ch = this.changed();
    return {
      _about: 'SYANIN — configuration export (diff against frozen base defaults)',
      at: new Date().toISOString(),
      counts: {
        knobsTotal:   Object.keys(OVERRIDE_DEFAULTS).length,
        knobsChanged: Object.keys(ch).length,
        knobsManual:  this.manualKeys().length,
      },
      changed: ch,
      manual: this.manualKeys(),
      // → ec_report.md#snapshot
      ...(this._cap.length
        ? { capture: { ...this._capMeta, intervalMs: this._capIv,
                       stats: this.captureStats(), samples: this._cap } }
        : {}),
      runtime: this.runtime(),
      device: this.device(),
    };
  },

  full() {
    const all = {};
    for (const [k, base] of Object.entries(OVERRIDE_DEFAULTS)) {
      const o = ManualOverrides[k];
      all[k] = { base: _num(base), now: _num(o?.value), manual: !!o?.isManual };
    }
    return { ...this.snapshot(), allKnobs: all, config: { ...config } };
  },

  text(full = false) {
    try { return JSON.stringify(full ? this.full() : this.snapshot(), null, 1); }
    catch (err) { return `export failed: ${err && err.message}`; }
  },
};
