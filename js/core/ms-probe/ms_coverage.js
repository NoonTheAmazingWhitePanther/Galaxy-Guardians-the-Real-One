// → ms_coverage.md#file
// @role: coverage — the auditor. One member, 99 lines, and the only thing in this file that judges rather than reports

import { _probes } from './ms_entry.js';
export const COVERAGE = {
  // → ms_coverage.md#coverage
  coverage() {
    const labels = [...this._probes.keys()];
    const byLabel = new Map();
    for (const label of labels) {
      const st = this.stats(label);
      byLabel.set(label, {
        label, avg: st.avg,
        // → ms_coverage.md#coverage
        calls: st.calls || 0,
        total: st.total || 0,
        mean: st.calls > 0 ? +((st.total || 0) / st.calls).toFixed(3) : 0,
        children: [], childSum: 0, childTotal: 0,
        unaccounted: 0, unaccountedTotal: 0, pct: 0, orphan: false,
      });
    }
    const roots = [];
    for (const node of byLabel.values()) {
      const parts = node.label.split('.');
      let parent = null;
      if (!this.NEST_EXACT[node.label]) {
        for (let cut = parts.length - 1; cut > 0 && !parent; cut--) {
          const cand = parts.slice(0, cut).join('.');
          if (byLabel.has(cand)) parent = byLabel.get(cand);
        }
      }
      const exact = this.NEST_EXACT[node.label];
      if (exact && exact !== node.label && byLabel.has(exact)) parent = byLabel.get(exact);
      if (!parent) {
        const target = this.NEST[parts[0]];
        if (target && target !== node.label && byLabel.has(target)) parent = byLabel.get(target);
      }
      if (parent) parent.children.push(node);
      else { node.orphan = true; roots.push(node); }
    }
    for (const node of byLabel.values()) {
      node.childTotal       = +node.children.reduce((s, c) => s + (c.total || 0), 0).toFixed(2);
      node.unaccountedTotal = +(node.total - node.childTotal).toFixed(2);
      node.pct = node.total > 0
        ? +((node.unaccountedTotal / node.total) * 100).toFixed(1) : 0;
      node.childSum    = node.calls > 0 ? +(node.childTotal / node.calls).toFixed(3) : 0;
      node.unaccounted = node.calls > 0 ? +(node.unaccountedTotal / node.calls).toFixed(3) : 0;
      node.children.sort((a, b) => (b.total || 0) - (a.total || 0));
    }
    roots.sort((a, b) => b.avg - a.avg);
    return {
      roots, nodes: byLabel,
      rootTotal: +roots.reduce((s, r) => s + r.avg, 0).toFixed(3),
    };
  },
};
