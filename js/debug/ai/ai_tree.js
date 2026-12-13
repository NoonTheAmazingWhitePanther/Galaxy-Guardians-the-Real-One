// → ai_tree.md#file
// @role: MsProbe readings — the tree, the ledger, the coverage. A part of AiConsole, assembled by the barrel
import { MsProbe } from '../../core/co_ms-probe.js';
import { MapRule } from '../../core/maps/ma_map-rule.js';
import { _f, _n, _pad } from './ai_util.js';

export const tree = {
  cmd_tree(a) {
    const n = Math.max(1, Math.min(60, _n(a[0], 12) | 0));
    let map = {};
    try { map = MsProbe.allAsMap() || {}; } catch (_) {}
    const rows = Object.entries(map)
      .map(([label, s]) => ({ label, avg: s?.avg || 0, max: s?.max || 0, calls: s?.calls || 0 }))
      .sort((x, y) => y.avg - x.avg).slice(0, n)
      .map(r => '  ' + _pad(r.label, 34) + _pad(_f(r.avg, 3), 9) + _pad(_f(r.max, 3), 9) + r.calls);
    this._report(`MSPROBE top ${n}  (label / avg ms / max ms / calls)`, rows.join('\n') || '(no probes recorded)');
  },

  // → ai_tree.md#tree

  cmd_coverage() {
    let cov;
    try { cov = MsProbe.coverage(); } catch (e) { return this._say('! ' + e.message, 'bad'); }
    if (!cov.roots.length) return this._say('no probes recorded yet \u2014 run probe first', 'bad');
    const lines = [];
    // → ai_tree.md#cmd-coverage
    const walk = (node, depth) => {
      const pad = '  '.repeat(depth);
      const un = node.children.length
        ? `  kids ${_f(node.childSum, 3)}  self ${node.unaccounted >= 0 ? '+' : ''}${_f(node.unaccounted, 3)} (${node.pct}%)`
        : '';
      lines.push('  ' + pad + _pad(node.label, Math.max(8, 30 - pad.length)) +
                 _pad(_f(node.avg, 3), 9) + _pad(_f(node.mean, 3), 9) +
                 _pad('n=' + node.calls, 9) + un);
      for (const c of node.children) walk(c, depth + 1);
    };
    for (const r of cov.roots) walk(r, 0);
    const V = (typeof window !== 'undefined' && window._VsyncProbe) || null;
    lines.push('');
    lines.push(`  true roots   ${_f(cov.rootTotal, 3)}ms  (${cov.roots.length} orphaned namespaces)`);
    if (V) {
      lines.push(`  vsync js     ${_f(V.jsMs)}ms  \u2014 the callback's real length`);
      lines.push(`  period       ${_f(V.periodMs)}ms  \u2014 MsProbe sees ${V.periodMs ? ((V.jsMs / V.periodMs) * 100).toFixed(0) : '?'}% of the frame`);
    }
    lines.push('');
    lines.push('  avg  = window mean, ms per call (the tree\u2019s number)');
    lines.push('  mean = LIFETIME ms per call \u2014 the ledger subtracts in THIS one');
    lines.push('  kids = children\u2019s lifetime ms, divided by THIS node\u2019s calls');
    lines.push('  self = mean \u2212 kids. Work the parent does that no child measures.');
    this._report('COVERAGE LEDGER  (label / avg / mean / n / kids+self)', lines.join('\n'));
  },

  cmd_ledger() {
    let txt = '';
    try { txt = MapRule.ledgerText ? MapRule.ledgerText() : ''; } catch (e) { txt = '! ' + e.message; }
    this._report('FIELD LEDGER', txt || '(empty)');
  },

};
