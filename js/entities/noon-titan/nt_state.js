// → nt_state.md#file
// @role: what the Titan IS — position, phase, hp, shots, impacts, and the shot count read-out

import { HP_MAX } from './nt_consts.js';
export const STATE = {
  // → nt_state.md#state
  active:   false,
  phase:    'dormant',
  hp:       HP_MAX,
  x: 0, y: 0,
  _theta:   0,
  _breath:  0,
  _shots:   [],
  _fireAt:  0,
  _shout:   null,
  _shoutUntil: 0,
  _provocations: 0,
  _target:  null,
  _lastX: 0, _lastY: 0,
  _tvx: 0,  _tvy: 0,
  _impacts: [],
  _hitCd:   new Map(),

  get shotCount() { return this._shots.length; },
};
