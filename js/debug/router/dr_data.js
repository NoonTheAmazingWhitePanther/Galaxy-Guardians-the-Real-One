// → dr_data.md#file
// @role: feeding panels their numbers each frame. A part of DebugRouter, assembled by the barrel
import { Paster } from '../../boot/bo_paster.js';
import { InputGov } from '../../core/co_governor.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { QueOps } from '../../core/co_que-ops.js';
import { RenderPulse } from '../../core/co_render-pulse.js';
import { StateCache } from '../../core/co_state-cache.js';
import { GovernorProfiles } from '../../core/governors/go_governor-profiles.js';
import { MasterGovernor } from '../../core/governors/go_master-governor.js';
import { SelectionTool } from '../../input/in_selection-tool.js';
import { Aims } from '../../input/maps/static/ma_aims.js';
import { DrawCallCounter } from '../de_draw-call-counter.js';
import { FpsCounter } from '../de_fps-counter.js';
import { GraphPanel } from '../de_graph-panel.js';
import { PhysicsCounter } from '../de_physics-counter.js';
import { SelectionPanelExtras } from '../de_selection-panel-extras.js';
import { StatsLab } from '../de_stats-lab.js';
import { AnimOps } from '../../core/co_anim-ops.js';
import { SunAtlas } from '../../rendering/re_sun-atlas.js';

export const data = {
  _getDataForPanel(panel) {
    switch (panel.id) {
      case 'governor':   return GovernorProfiles;
      case 'fps':        return FpsCounter.debugInfo;
      case 'physics':    return PhysicsCounter;
      case 'input':      return InputGov;
      case 'drawCalls':  return DrawCallCounter;
      case 'queops':     return QueOps.getDebugInfo();
      // → dr_data.md#getdataforpanel
      case 'animops':    return (() => {
        const c = AnimOps.census, a = SunAtlas.debugInfo;
        return { ...c, state: c.cold ? `${c.cold} COLD` : 'ALL WARM',
                 rows: AnimOps.rows, atlasState: a.state, atlasKB: a.kb,
                 atlasBudgetKB: a.budgetKB, atlasRebakes: a.rebakes };
      })();
      case 'aim':        return Aims.debugInfo;
      case 'msProbe':    return MsProbe.allAsMap();
      case 'stateCache': return StateCache.debugInfo;
      case 'pulse':      return window.RenderPulse?.debugInfo ?? {};
      default:           return {};
    }
  },

  // → dr_data.md#data

  updateData() {
    if (!this._initialized) return;

    const debugOn  = this.masterEnabled;
    const tuningOn = window._TuningLayer?._panels?.length > 0;

    // → dr_data.md#updatedata
    if (!debugOn && !tuningOn) return;

    const now = performance.now();

    if (debugOn && !this._consoleMode) {
      if (Paster._armed !== 'reveal') Paster.arm('reveal');
      Paster.tick(now);
    }

    for (const panel of this.panels) {
      if (!panel.visible && !panel.pinned) continue;

      const shouldUpdate = debugOn || (tuningOn && panel.pinned);
      if (!shouldUpdate) continue;

      if (panel.isDue(now)) {
        panel.markRendered(now);
        if (panel.isGraph) { panel.refreshView(); panel._cachedData = {}; }
        else panel._cachedData = this._getDataForPanel(panel);
        panel._dataDirty  = true;
      }
      if (panel.isGraph && panel._bake) {
        const b = panel._bake;
        if (b.mode === 'baking') {
          panel._dataDirty = true;
        } else if (b.mode === 'ready') {
          const fi = b.frameIndex;
          if (fi !== panel._lastBakeFrame) { panel._lastBakeFrame = fi; panel._dataDirty = true; }
        }
      }
    }
  },

  syncGraphPanels() {
    let rows = [];
    try { rows = StatsLab.rows(); } catch (_) { return; }
    const have = new Map();
    for (const p of this.panels) if (p.isGraph) have.set(p.rowId, p);

    // → dr_data.md#syncgraphpanels
    for (const row of rows) {
      if (!have.has(row.id)) {
        const gp = new GraphPanel(row);
        gp.visible = false; gp._admitted = true;
        try { MasterGovernor.register(gp); } catch (_) {}
        this.panels.push(gp);
      } else {
        const p = have.get(row.id);
        if (p.page !== (row.page || 'user')) p.page = row.page || 'user';
      }
    }
    const live = new Set(rows.map(r => r.id));
    for (let i = this.panels.length - 1; i >= 0; i--) {
      const p = this.panels[i];
      if (p.isGraph && !live.has(p.rowId)) this.panels.splice(i, 1);
    }
    this._applyPage();
  },

  syncSelectionPanel() {
    if (!this._initialized) return;
    const panel = this.panels.find(p => p.id === 'selection');
    if (!panel) return;

    const n = SelectionTool.captured?.length || 0;
    if (this._prevSelCount === 0 && n > 0) {
      panel.visible = true;
      panel.pin();
      // → dr_data.md#syncselectionpanel
      SelectionPanelExtras.resetView();
    } else if (this._prevSelCount > 0 && n === 0) {
      panel.visible = false;
      panel.unpin();
    }
    this._prevSelCount = n;
  },

};
