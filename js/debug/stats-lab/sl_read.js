// → sl_read.md#file
// @role: reading a row live — one row, all rows, the sparkline series, the chart cycle, and the human description

import { MsProbe } from '../../core/co_ms-probe.js';
import { _engine, RING, _hist, _ring, _read, _combine } from './sl_util.js';
import { _rows } from './sl_rows.js';
import { _pushHist } from './sl_util.js';
export const READ = {
  // → sl_read.md#read

  read(id) {
    const r = _rows.find(x => x.id === id);
    if (!r) return { value: null, ok: false };
    const A = _read(r.a);
    const B = r.b ? _read(r.b) : null;
    const value = _combine(r, A, B);
    if (Number.isFinite(value)) _pushHist(id, value);
    let groupLabel = '';
    if (r.group) {
      const e = _engine.get(r.group);
      if (e?.bucket) { try { groupLabel = String(e.bucket()); } catch (_) {} }
    }
    return { value, groupLabel, aVal: A, bVal: B, ok: Number.isFinite(value) };
  },

  readAll() {
    return _rows.map(r => {
      const live = this.read(r.id);
      return {
        id: r.id, name: r.name, color: r.color, op: r.op,
        a: r.a, b: r.b, unit: r.unit, group: r.group,
        chartType: r.chartType || 'line',
        packs: (r.a && r.a.kind === 'probe') ? (MsProbe.stats(r.a.src).packs || []) : [],
        ...live,
        series: this.series(r.id),
      };
    });
  },

  cycleChart(id) {
    const r = _rows.find(x => x.id === id);
    if (!r) return null;
    const order = ['line', 'columns', 'rows', 'pie'];
    r.chartType = order[(order.indexOf(r.chartType || 'line') + 1) % order.length];
    this._save();
    return r.chartType;
  },

  series(id) {
    // → sl_read.md#series
    const r0 = _rows.find(x => x.id === id);
    if (r0 && (r0.op || 'value') === 'value' && r0.a?.kind === 'engine') {
      const src = _engine.get(r0.a.src);
      if (src?.history) {
        try { const h = src.history(); if (h && h.length) return h; } catch (_) {}
      }
    }
    const r = _hist.get(id);
    if (!r || !r.len) return [];
    const out = new Array(r.len);
    const start = (r.head - r.len + RING) % RING;
    for (let i = 0; i < r.len; i++) out[i] = r.buf[(start + i) % RING];
    return out;
  },

  describe(r) {
    const nm = (p) => p ? (_engine.get(p.src)?.label || p.src) + (p.kind === 'probe' ? `·${p.reducer || 'avg'}` : '') : '—';
    const A = nm(r.a), B = nm(r.b);
    let core;
    switch (r.op) {
      case 'ratio':   core = `${A} per ${B}`; break;
      case 'per':     core = `${A} per ${r.unit || 1} ${B}`; break;
      case 'delta':   core = `${A} − ${B}`; break;
      case 'product': core = `${A} × ${B}`; break;
      case 'percent': core = `${A} as % of ${B}`; break;
      default:        core = A;
    }
    return r.group ? `${core}, grouped by ${_engine.get(r.group)?.label || r.group}` : core;
  },
};
