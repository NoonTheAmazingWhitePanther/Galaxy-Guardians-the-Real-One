// → gf_update.md#file
// @role: update and the collision upkeep — the once-per-tick side that decides what the field is this frame

import { config } from '../../../../core/co_config.js';
import { state } from '../../../../core/co_state.js';
import { ManualOverrides } from '../../../../core/co_governor.js';
import { MsProbe } from '../../../../core/co_ms-probe.js';
import { MapRule } from '../../../../core/maps/ma_map-rule.js';
import { BASE_COLS } from './gf_consts.js';
export const UPDATE = {
  // → gf_update.md#update
  update() {
    const s = this.stats;
    s.gridHits = 0; s.directFalls = 0;
    s.collHard = 0; s.collSoft = 0;                        // → gf_update.md#update
    if (!this.enabled) { s.mode = 'OFF'; s.on = 0; this._sleep(); return; }
    s.on = 1;
    this._G = config.GRAV_CONST;

    const gr = this._r(), cr = this._cr();
    MapRule.anchorWatch();
    const cols = Math.max(8, Math.min(96, ManualOverrides.get('gravGridCols', BASE_COLS) | 0));
    gr.resBias = cols / BASE_COLS;
    cr.resBias = cols / BASE_COLS;
    const res = ManualOverrides.get('mapRuleRes', 1);
    gr._applyResolution(res);
    cr._applyResolution(res);
    if (gr.version !== this._geomV) {
      this._geomV = gr.version;
      this._front.ready = false;
      this._building = false;
      this._cellBodiesLen = 0;
    }

    const bodies = state.bodies;
    const n = bodies.length;
    s.bodies = n;
    if (n === 0) { s.mode = 'EMPTY'; s.occupied = 0; this.dominant = null; this._sleep(); return; }

    if (n < ManualOverrides.get('gravGridMinBodies', 80)) {
      s.mode = 'SMALL'; s.occupied = 0;
      this._sleep();
      let dom = null, domM = -1;
      for (let i = 0; i < n; i++) { const b = bodies[i]; if (b.mass > domM) { domM = b.mass; dom = b; } }
      this.dominant = dom; s.dominantMass = Math.round(domM);
      return;
    }
    this._awake = true;

    const _t0 = performance.now();
    this._collUpkeep();
    this._deposit(bodies, n);
    const _t1 = performance.now();
    this._buildSlice(Math.max(16, ManualOverrides.get('gravGridBudget', 512) | 0));
    const _t2 = performance.now();
    MsProbe.record('physics.gravField.deposit', _t1 - _t0);
    MsProbe.record('physics.gravField.build',   _t2 - _t1);
    s.msDeposit = +(_t1 - _t0).toFixed(2);
    s.msBuild   = +(_t2 - _t1).toFixed(2);
    s.msUpdate  = +(_t2 - _t0).toFixed(2);

    s.cols = gr.grid.cols;
    s.cellSize = Math.round(gr.grid.cellW);
    s.mode = this._front.ready ? 'GRID' : 'WARMUP';
  },

  _collUpkeep() {
    const g = this._cr().grid;
    const d = g.data, cells = g.cols * g.rows;
    let hot = 0;
    for (let i = 0; i < cells; i++) {
      const j = i * 2;
      let h = d[j], sf = d[j + 1];
      if (h > 0) { h *= 0.94; if (h < 0.05) h = 0; d[j] = h; }
      if (sf > 0) { sf *= 0.94; if (sf < 0.05) sf = 0; d[j + 1] = sf; }
      if (h + sf > 0.5) hot++;
    }
    this.stats.collCells = hot;
    this._collOn = true;
  },

  noteCollision(x, y, hard) {
    if (this.ghostMode || !this._collOn) return;
    const g = this._cr().grid;
    const j = (g.rowOf(y) * g.cols + g.colOf(x)) * 2;
    if (hard) { g.data[j] += 1;     this.stats.collHard++; }
    else      { g.data[j + 1] += 1; this.stats.collSoft++; }
  },
};
