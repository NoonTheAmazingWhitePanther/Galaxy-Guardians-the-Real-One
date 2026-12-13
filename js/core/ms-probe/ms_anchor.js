// → ms_anchor.md#file
// @role: anchor(), unanchoredCount and exportAnchored — resolving a label against THE ANCHOR and reporting what is not covered

import { WINDOW, _probes } from './ms_entry.js';
export const ANCHORING = {
  // → ms_anchor.md#anchoring
  anchor(label) {
    const exact = this.ANCHOR[label];
    if (exact) return exact;
    let best = null, bestLen = 0;
    for (const key in this.ANCHOR) {
      if (label.startsWith(key + '.') && key.length > bestLen) {
        best = this.ANCHOR[key]; bestLen = key.length;
      }
    }
    return best;
  },

  unanchoredCount() {
    const labels = [..._probes.keys()];
    const missing = labels.filter(l => !this.anchor(l));
    return { total: labels.length, unanchored: missing.length, labels: missing };
  },

  exportAnchored(meta = {}) {
    const out = [];
    // → ms_anchor.md#exportanchored
    const load = Number.isFinite(meta.load) ? (meta.load | 0) : null;
    const holdSec = Number.isFinite(meta.holdSec) ? +meta.holdSec.toFixed(2) : null;
    for (const label of _probes.keys()) {
      const a = this.anchor(label);
      if (!a) continue;
      const st = this.stats(label);
      out.push({
        anchor: a, label,
        idle:  st.min, work: st.avg, bench: st.max,
        calls: st.calls, n: st.n,
        thin:  st.n < WINDOW,
        load, holdSec,
      });
    }
    return out.sort((x, y) => y.work - x.work);
  },
};
