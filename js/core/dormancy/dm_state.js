// → dm_state.md#file
// @role: what the system knows — the per-body states, the id index, the coast phase, and the two cheap read-outs the tick asks first
export const STATE = {
  _states: [],           // → dm_state.md#state
  _lastScan: 0,
  _rad: [],
  _coldIdx: [],
  _tweenA: 0,
  _info: { bodies: 0, cold: 0, hot: 0, coldPct: 0, horizon: 0, scanMs: 0, reason: 'idle' },

  _byId: new Map(),
  _coastPhase: new Map(),

  isCold(i)   { return this._states[i]?.cold === true; },
  wakeTick(i) { return this._states[i]?.wakeTick ?? 0; },

  _lastScanTick: -1,
};
