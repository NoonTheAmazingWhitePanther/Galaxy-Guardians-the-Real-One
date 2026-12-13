// → gf_state.md#file
// @role: the renters, the double-buffered frames, the occupancy arrays — every piece of state the field owns, and nothing that acts on it

import { MapRule } from '../../../../core/maps/ma_map-rule.js';
import { CELL_PX, _mkFrame } from './gf_consts.js';
// → gf_state.md#state
import { ManualOverrides } from '../../../../core/co_governor.js';
export const STATE = {
  _renter: null,
  _collRenter: null,
  _geomV: -1,

  _r() {
    if (this._renter) return this._renter;
    this._renter = MapRule.declare('gravityField', {
      channels: ['m', 'mx', 'my'],
      cellSize: CELL_PX,
      smoothing: 0,           // → gf_state.md#r
      skip: 4,
      decay: {},
    });
    return this._renter;
  },
  _cr() {
    if (this._collRenter) return this._collRenter;
    this._collRenter = MapRule.declare('gravityCollision', {
      channels: ['hard', 'soft'],
      cellSize: CELL_PX,      // → gf_state.md#cr
      smoothing: 0,
      skip: 4,
      decay: {},
    });
    return this._collRenter;
  },

  get grid() { return this._r().grid; },

  cellBodies: [],
  _cellBodiesLen: 0,

  _front: _mkFrame(),
  _back:  _mkFrame(),

  _building: false,
  _cursor: 0,
  _occ: [],
  _occLen: 0,
  _occC0: 0, _occC1: 0, _occR0: 0, _occR1: 0,

  _G: 120,
  ghostMode: false,
  dominant: null,

  _collOn: false,
  _awake: false,

  stats: {
    on: 0, occupied: 0, bodies: 0, dominantMass: 0,
    cellSize: 0, cols: 0, buildPct: 0, gridHits: 0, directFalls: 0, mode: 'OFF',
    collHard: 0, collSoft: 0, collCells: 0,
    msUpdate: 0, msDeposit: 0, msBuild: 0,
  },

  get enabled() { return ManualOverrides.get('gravGridOn', 1) >= 0.5; },

  get active() {
    return this.enabled && !this.ghostMode && this._front.ready;
  },

  _sleep() {
    this._front.ready = false;
    this._building = false;
    this._collOn = false;
    if (this._awake) { this._r().wipe(); this._awake = false; }
  },
};
