// → de_graph-panel.md#file
// @role: a StatsLab reading wearing the Panel's body. The fork was settled as INHERIT, so drag, viewZoom, pin, minimize, marquee and group sizing all come for free and unchanged

import { Panel } from './de_panel.js';
import { StatsLab } from './de_stats-lab.js';
import { DEBUG_STATE } from './de_state.js';

let _seq = 0;

export class GraphPanel extends Panel {
  constructor(row, x, y) {
    // → de_graph-panel.md#constructor
    const config = {
      id: `graph_${row.id}`,
      title: row.name || 'READING',
      page: row.page || 'user',
      lines: [],
      position: row.position || { x: x ?? 24 + (_seq % 4) * 12, y: y ?? 96 + (_seq % 6) * 10 },
      refreshRate: row.refreshRate ?? 200,
    };
    _seq++;
    super(config, config.position.x, config.position.y);

    this.isGraph = true;
    this.rowId   = row.id;

    if (this._userW == null) this._userW = row.w || 190;
    if (this._userH == null) this._userH = row.h || 120;

    this.baked  = false;
    this._atlas = null;

    this._view = null;
  }

  // → de_graph-panel.md#graphpanel
  refreshView() {
    try { this._view = StatsLab.read(this.rowId); } catch (_) { this._view = null; }
    return this._view;
  }

  get graphData() {
    let base = null;
    try {
      base = StatsLab.rows().find(r => r.id === this.rowId) || null;
    } catch (_) {}
    const live = this._view || this.refreshView() || {};
    return {
      name: base?.name || this.title,
      color: base?.color,
      chartType: base?.chartType || 'line',
      value: live.value,
      groupLabel: live.groupLabel || '',
      series: (() => { try { return StatsLab.series(this.rowId); } catch (_) { return []; } })(),
      packs: (() => {
        try {
          const r = StatsLab.rows().find(x => x.id === this.rowId);
          if (r && r.a && r.a.kind === 'probe') return (window.MsProbe?.stats(r.a.src)?.packs) || [];
        } catch (_) {}
        return [];
      })(),
    };
  }

  get summaryValue() {
    const v = this._view?.value ?? this.refreshView()?.value;
    if (!Number.isFinite(v)) return '—';
    const a = Math.abs(v);
    return a >= 100 ? Math.round(v).toString() : a >= 1 ? v.toFixed(1) : v.toFixed(2);
  }

  onLongPress() {
    const t = StatsLab.cycleChart(this.rowId);
    this._chromeDirty = true;
    this._dataDirty   = true;
    if (this._bake) this._bake._sig = '';
    return t;
  }

  computeLayout() {
    const sc = DEBUG_STATE.scale * (this.contentScale || 1);

    if (this.shrunk) {
      const h = Math.max(18, Math.round(20 * sc));
      const w = Math.max(110, Math.round(150 * sc));
      this.w = w; this.h = h;
      return { w, h, minimized: true, shrunk: true, lines: [], controls: [], scrollOffset: 0 };
    }

    if (this.minimized) {
      // → de_graph-panel.md#computelayout
      const w = Math.max(this._userMinW || 96, 72);
      const h = Math.max(this._userMinH || 34, 28);
      this.w = w; this.h = h;
      return { w, h, minimized: true, lines: [], controls: [] };
    }

    const MIN_W = 96, MIN_H = 56;
    const w = Math.max(MIN_W, this._userW || 190);
    const h = Math.max(MIN_H, this._userH || 120);
    this.w = w; this.h = h;
    return { w, h, lines: [], controls: [], minimized: false, isGraph: true };
  }
}

export default GraphPanel;
