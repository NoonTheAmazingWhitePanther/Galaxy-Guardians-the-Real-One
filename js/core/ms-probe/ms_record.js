// → ms_record.md#file
// @role: the measuring surface — enabled, call, callAsync, wrap, wrapAsync, record, stats. Everything that takes a sample

import { WINDOW, _record, _calc, _probes, _get } from './ms_entry.js';
export const RECORD = {
  // → ms_record.md#record
  enabled: true,

  call(label, fn, ...args) {
    if (!this.enabled) return fn(...args);
    const entry = _get(label);
    const t0 = performance.now();
    const result = fn(...args);
    _record(entry, performance.now() - t0);
    return result;
  },

  async callAsync(label, fn, ...args) {
    if (!this.enabled) return await fn(...args);
    const entry = _get(label);
    const t0 = performance.now();
    const result = await fn(...args);
    _record(entry, performance.now() - t0);
    return result;
  },

  wrap(label, fn) {
    return (...args) => this.call(label, fn, ...args);
  },

  wrapAsync(label, fn) {
    return (...args) => this.callAsync(label, fn, ...args);
  },

  record(label, ms) {
    if (!this.enabled) return;
    _record(_get(label), ms);
  },

  stats(label) {
    const e = _probes.get(label);
    if (!e) return { label, anchor: this.anchor(label), calls: 0, last: 0, avg: 0, min: 0, max: 0, total: 0, n: 0, packs: [], crowd: 0 };
    // → ms_record.md#stats
    const view = e.pub || (e.i > 0 ? _calc(e.buf, e.i) : null);
    if (!view) return { label, anchor: this.anchor(label), calls: 0, last: 0, avg: 0, min: 0, max: 0, total: 0, n: 0, packs: [], crowd: 0 };
    const last = e.i > 0 ? e.buf[e.i - 1] : view.last;    // → ms_record.md#last
    let partial = 0;
    if (e.pub && e.i > 0) for (let k = 0; k < e.i; k++) partial += e.buf[k];
    return {
      label,
      anchor: this.anchor(label),
      calls: e.windows * WINDOW + e.i,
      last:  +last.toFixed(3),
      avg:   +view.avg.toFixed(3),
      min:   +view.min.toFixed(3),
      max:   +view.max.toFixed(3),
      total: +(e.grandTotal + partial).toFixed(2),
      n:     view.n,
      packs: view.packs.map(v => +v.toFixed(3)),
      crowd: +view.crowd.toFixed(3),
    };
  },
};
