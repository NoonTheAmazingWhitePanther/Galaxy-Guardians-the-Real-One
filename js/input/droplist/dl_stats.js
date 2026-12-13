// → dl_stats.md#file
// @role: USER STATS, GRAPH BAKE, and the stat-editor family — the door to the StatsLab surface

import { InDroplist } from './dl_core.js';

// → dl_stats.md#section
InDroplist.section('STATS');
// → dl_stats.md#probe
import { DebugRouter } from '../../debug/de_router.js';
InDroplist.register({
  id: 'user-stat', name: 'USER STAT', glyph: '\ud83d\udcca', kind: 'action', directional: false,
  probe: () => typeof window._GraphPages?.goto === 'function'
            && typeof DebugRouter.setStatsMode === 'function',
  desc: 'Open the USER statistics page \u2014 build readings from any MsProbe source, grouped and compared (\u201cper 10 planets\u2026\u201d).',
  fn() {
    try {
      if (!DebugRouter.masterEnabled) DebugRouter.toggleAll();
      // → dl_stats.md#fn
      window._GraphPages?.goto?.(window._GraphPages.count - 1);
      DebugRouter.setStatsMode?.(true);
    } catch (_) {}
  },
});

InDroplist.register({
  id: 'graph-bake', name: 'GRAPH BAKE', glyph: '\ud83c\udf9e\ufe0f', kind: 'toggle', directional: false,
  probe: () => !!window.GraphBake && typeof window._ManualOverrides?.set === 'function',
  desc: 'Bake graph animations to an atlas \u2014 one blit/frame instead of a live redraw. Lazy: fills behind a loading veil, then loops.',
  state: () => !!window.GraphBake?.on,
  fn() { try { window._ManualOverrides?.set('graphBakeOn', window.GraphBake?.on ? 0 : 1); } catch (_) {} },
});
InDroplist.register({
  id: 'graph-bake-frames', name: 'BAKE FRAMES', kind: 'action', directional: false,
  probe: () => typeof window.GraphBake?.cycleFrames === 'function',
  glyph: '\u23f1\ufe0f',
  desc: 'Declare the bake divisor 1 \u2192 2 \u2192 3 \u2192 4. Every baked animation owns rate\u00f7div frames; the loop is always div seconds.',
  label: () => { const d = Math.max(1, window._ManualOverrides?.get('bakeFrameDiv', 1) | 0); const f = window._ScreenGov?.bakeFrames ?? 0; return `1/${d} \u00b7 ${f}f \u00b7 ${window.GraphBake?.secondsFor(f) ?? '?'}s`; },
  fn() { try { window.GraphBake?.cycleFrames(); } catch (_) {} },
});

// → dl_stats.md#lastrow
function _lastRow() {
  try { const r = window.StatsLab?.rows?.(); return r && r.length ? r[r.length - 1] : null; } catch (_) { return null; }
}
function _allSources() {
  const S = window.StatsLab; if (!S) return [];
  return [
    ...S.engineSources().map(src => ({ kind: 'engine', src })),
    ...S.probeSources().map(src => ({ kind: 'probe', src, reducer: 'avg' })),
  ];
}
function _stepSource(pick) {
  const all = _allSources(); if (!all.length) return pick;
  const i = all.findIndex(s => s.kind === pick?.kind && s.src === pick?.src);
  return all[(i + 1) % all.length];
}

InDroplist.register({
  id: 'stat-add', name: 'ADD READING', glyph: '\u2795', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.addRow === 'function',
  desc: 'Add a new USER statistics reading. Then use SOURCE A / SOURCE B / OP to shape it.',
  fn() { try { window.StatsLab?.addRow({ name: 'READING' }); } catch (_) {} },
});
InDroplist.register({
  id: 'stat-src-a', name: 'SOURCE A', glyph: '\ud83c\udd70\ufe0f', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.updateRow === 'function' && typeof window.StatsLab?.engineSources === 'function',
  desc: 'Step the newest reading\u2019s FIRST source through every MsProbe label and engine readout.',
  label: () => _lastRow()?.a?.src || '\u2014',
  fn() {
    const r = _lastRow(); if (!r) return;
    try { window.StatsLab.updateRow(r.id, { a: _stepSource(r.a) }); } catch (_) {}
  },
});
InDroplist.register({
  id: 'stat-src-b', name: 'SOURCE B', glyph: '\ud83c\udd71\ufe0f', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.updateRow === 'function' && typeof window.StatsLab?.probeSources === 'function',
  desc: 'Step the newest reading\u2019s SECOND source \u2014 the one it is compared against. Cycles to none.',
  label: () => _lastRow()?.b?.src || 'none',
  fn() {
    const r = _lastRow(); if (!r) return;
    const all = _allSources();
    let next;
    if (!r.b) next = all[0] || null;
    else {
      const i = all.findIndex(s => s.kind === r.b.kind && s.src === r.b.src);
      next = (i < 0 || i === all.length - 1) ? null : all[i + 1];
    }
    try { window.StatsLab.updateRow(r.id, { b: next }); } catch (_) {}
  },
});
InDroplist.register({
  id: 'stat-op', name: 'READING OP', glyph: '\u2797', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.updateRow === 'function',
  desc: 'How the two sources combine: value \u00b7 ratio \u00b7 per N \u00b7 delta \u00b7 product \u00b7 percent.',
  label: () => _lastRow()?.op || '\u2014',
  fn() {
    const r = _lastRow(); if (!r) return;
    const ops = ['value', 'ratio', 'per', 'delta', 'product', 'percent'];
    const next = ops[(ops.indexOf(r.op) + 1) % ops.length];
    try { window.StatsLab.updateRow(r.id, { op: next }); } catch (_) {}
  },
});
InDroplist.register({
  id: 'stat-unit', name: 'PER N', glyph: '\ud83d\udd22', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.updateRow === 'function',
  desc: 'The N in \u201cper N\u201d \u2014 1, 10, 30, 100. \u201cPer 10 planets\u2026\u201d',
  label: () => String(_lastRow()?.unit ?? 1),
  fn() {
    const r = _lastRow(); if (!r) return;
    const units = [1, 10, 30, 100];
    const next = units[(units.indexOf(r.unit) + 1) % units.length];
    try { window.StatsLab.updateRow(r.id, { unit: next }); } catch (_) {}
  },
});
InDroplist.register({
  id: 'stat-chart', name: 'CHART TYPE', glyph: '\u25d5', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.cycleChart === 'function',
  desc: 'Cycle the newest reading\u2019s chart: line \u2192 columns \u2192 rows \u2192 pie.',
  label: () => _lastRow()?.chartType || 'line',
  fn() {
    const r = _lastRow(); if (!r) return;
    try { window.StatsLab.cycleChart(r.id); } catch (_) {}
  },
});
InDroplist.register({
  id: 'stat-remove', name: 'DROP READING', glyph: '\ud83d\uddd1\ufe0f', kind: 'action', directional: false,
  probe: () => typeof window.StatsLab?.removeRow === 'function',
  desc: 'Remove the newest USER reading and its graph panel.',
  fn() {
    const r = _lastRow(); if (!r) return;
    try { window.StatsLab.removeRow(r.id); } catch (_) {}
  },
});

InDroplist.register({
  id: 'stat-export', name: 'EXPORT STATS', glyph: '\ud83d\udcd1', kind: 'action', directional: false,
  probe: () => typeof window.StatsExport?.sheet === 'function',
  desc: 'Open the statistics as TSV \u2014 readings, probes and a device stamp, ready to paste into a sheet. Runs stack as rows; two phones line up as columns.',
  fn() { try { window.StatsExport?.sheet(); } catch (_) {} },
});

InDroplist.register({
  id: 'stat-editor', name: 'EDIT READING', glyph: '\u270f\ufe0f', kind: 'action', directional: false,
  probe: () => typeof window.StatsEditor?.open === 'function',
  desc: 'Open the reading editor \u2014 every field as a real dropdown, with a live preview. Opens on the selected graph, else the newest reading.',
  fn() { try { window.StatsEditor?.open(); } catch (_) {} },
});

