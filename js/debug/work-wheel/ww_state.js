// → ww_state.md#file
// @role: internal state — the ring, the atlas, the host. A part of WorkWheel, assembled by the barrel

export const state = {
  _ring:     new Float32Array(720),    // → ww_state.md#state

  _ri: 0, _rn: 0,

  _steadyAt: 0,

  _cand:     0,

  _snoozed:  0,

  _atlas: null, _fw: 0, _cols: 0, _tintC: null,

  _t0: 0, _n: 0, _lastSync: 0, _lastAt: 0, _driftF: 0,

  _ready: false, _baking: false,

  _pop: 0, _popOpen: false,

  _gearHold: null, _gearDown: false, _gearAt: 0,

  _bounds: null,

  _gearBox: null,

  _host: null,

  _cardEl: null,

  _bakeFor: 0,

};
