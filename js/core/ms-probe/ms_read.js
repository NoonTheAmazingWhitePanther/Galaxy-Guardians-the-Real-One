// → ms_read.md#file
// @role: the read side — all, reset, resetAll, allAsMap, topAvg, topLabel, dotAtlasMetrics, log. Nothing here takes a sample

import { _probes } from './ms_entry.js';
export const READ = {
  // → ms_read.md#read
  get _probes() { return _probes; },

  all() {
    const out = [];
    for (const label of _probes.keys()) out.push(this.stats(label));
    out.sort((a, b) => b.avg - a.avg);
    return out;
  },

  reset(label) {
    _probes.delete(label);
  },

  resetAll() {
    _probes.clear();
  },

  allAsMap() {
    const out = {};
    for (const label of _probes.keys()) {
      const s = this.stats(label);
      out[label] = s;
    }
    return out;
  },

  get topAvg() {
    let best = null;
    for (const label of _probes.keys()) {
      const a = this.stats(label).avg;
      if (!best || a > best.avg) best = { avg: a, label };
    }
    return best ? +best.avg.toFixed(2) : 0;
  },

  get topLabel() {
    let best = null;
    for (const label of _probes.keys()) {
      const a = this.stats(label).avg;
      if (!best || a > best.avg) best = { avg: a, label };
    }
    return best ? best.label : '—';
  },

  dotAtlasMetrics() {
    const cacheInit = this.stats('dotatlas.initBody');
    const cacheDraw = this.stats('dotatlas.draw');
    const cacheCapture = this.stats('dotatlas.captureSprite');
    const fadeCycles = this.stats('dotatlas.fade');

    return {
      initBodyCalls: cacheInit.calls,
      drawCalls: cacheDraw.calls,
      captureSpriteCalls: cacheCapture.calls,
      drawAvgMs: cacheDraw.avg,
      captureAvgMs: cacheCapture.avg,
      fadeAvgMs: fadeCycles.avg,
      totalMs: cacheDraw.total + cacheCapture.total
    };
  },

  log() {
    console.table(this.all());
  }
};
