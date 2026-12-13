// → ma_sun-grav-map.md#file
// @role: the sun as a literal constant — a READ-ONLY renter holding the analytic near ring and the grow-outward build law. G, sun mass, gravMult and particle mass are ALL factored out to apply time, so a mass change costs no rebuild
import { SUN } from '../../../core/co_state.js';
import { ManualOverrides } from '../../../core/co_governor.js';
import { MapRule } from '../../../core/maps/ma_map-rule.js';

const ROWS_PER_TICK = 8;             // → ma_sun-grav-map.md#rows-per-tick

export const SunGravMap = {
  _renter: null,
  _geomV: -1,                        // → ma_sun-grav-map.md#sungravmap
  _builtLo: -1,
  _builtHi: -1,
  _sunRow: 0,

  _data: null, _cols: 0, _rows: 0,
  _x0: 0, _y0: 0, _invCw: 1, _invCh: 1,

  _r() {
    if (this._renter) return this._renter;
    this._renter = MapRule.declare('sunGravMap', {
      channels: ['ux', 'uy'],
      cellSize: 46.875,              // → ma_sun-grav-map.md#r
      smoothing: 0,
      skip: 30,
      decay: {},
    });
    return this._renter;
  },

  get enabled() { return ManualOverrides.get('sunGravMap', 1) >= 0.5; },
  get nearR2() { const r = ManualOverrides.get('sunMapNearR', 1500); return r * r; },
  get ready()  { return this._builtLo >= 0; },
  get coveragePct() {
    return (this._builtLo < 0 || this._rows === 0) ? 0
      : Math.round(100 * (this._builtHi - this._builtLo + 1) / this._rows);
  },

  _buildRow(r) {
    const d = this._data, cols = this._cols;
    const g = this._renter.grid;
    const y = g.y0 + (r + 0.5) * g.cellH;
    const dy = SUN.y - y;
    const base = r * cols * 2;
    for (let c = 0; c < cols; c++) {
      const x = g.x0 + (c + 0.5) * g.cellW;
      const dx = SUN.x - x;
      const d2 = dx * dx + dy * dy;
      const dd = Math.sqrt(d2) + 0.1;
      const u = 1 / (dd * (d2 + 500));
      d[base + c * 2]     = dx * u;
      d[base + c * 2 + 1] = dy * u;
    }
  },

  update() {
    if (!this.enabled) return;
    const r = this._r();
    // → ma_sun-grav-map.md#update
    MapRule.anchorWatch();
    r._applyResolution(ManualOverrides.get('mapRuleRes', 1));
    if (r.version !== this._geomV) {
      this._geomV = r.version;
      const g = r.grid;
      this._data = g.data; this._cols = g.cols; this._rows = g.rows;
      this._x0 = g.x0; this._y0 = g.y0; this._invCw = g.invCW; this._invCh = g.invCH;
      this._sunRow = g.rowOf(SUN.y);
      this._builtLo = -1; this._builtHi = -1;
    }
    if (this._builtLo === 0 && this._builtHi === this._rows - 1) return;
    for (let i = 0; i < ROWS_PER_TICK; i++) {
      if (this._builtLo < 0) {
        this._builtLo = this._builtHi = this._sunRow;
        this._buildRow(this._sunRow);
        continue;
      }
      const canUp = this._builtLo > 0, canDn = this._builtHi < this._rows - 1;
      if (!canUp && !canDn) return;
      if (canUp && (!canDn || (this._sunRow - this._builtLo) <= (this._builtHi - this._sunRow))) {
        this._buildRow(--this._builtLo);
      } else if (canDn) {
        this._buildRow(++this._builtHi);
      }
    }
  },

  sampleInto(x, y, out) {
    if (this._builtLo < 0) return false;
    const dx = SUN.x - x, dy = SUN.y - y;
    if (dx * dx + dy * dy < this.nearR2) return false;       // → ma_sun-grav-map.md#sampleinto
    const c = ((x - this._x0) * this._invCw) | 0;
    const r = ((y - this._y0) * this._invCh) | 0;
    if (c < 0 || c >= this._cols || r < this._builtLo || r > this._builtHi) return false;
    const i = (r * this._cols + c) * 2;
    out.x = this._data[i];
    out.y = this._data[i + 1];
    return true;
  },
};
