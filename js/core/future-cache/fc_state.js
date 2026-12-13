// → fc_state.md#file
// @role: the ring buffer and every counter kept about it. A part of FutureCache, assembled by the barrel
import { ManualOverrides } from '../co_governor.js';

export const state = {
  _buffer: new Map(),      // → fc_state.md#state

  _frontierTick: 0,

  _playheadTick: 0,

  _hits: 0,

  _misses: 0,

  _phantoms: 0,

  _ws: null,

  _wsSig: null,

  _wsGen: 0,

  _liveGen: -1,

  _genSeq: 0,

  _bytes: 0,

  get packed() { return ManualOverrides.get('cachePacked', 1) >= 0.5; },

  _sig(bodies) {
    const s = new Array(bodies.length);
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      s[i] = { id: b.id, np: b.particles.length, ns: b.springs.length };
    }
    return s;
  },

  _sigMatches(bodies) {
    const s = this._wsSig;
    if (!s || s.length !== bodies.length) return false;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i], e = s[i];
      if (b.id !== e.id || b.particles.length !== e.np || b.springs.length !== e.ns) return false;
    }
    return true;
  },

  _entryBytes(e) {
    if (e.kind === 'packed') {
      return e.pdata.byteLength + e.pdead.byteLength + e.sbrk.byteLength
        + e.bodies.length * 400 + e.loose.length * 200 + 512;
    }
    // → fc_state.md#entrybytes
    let p = 0, sN = 0;
    for (const b of e.bodies) { p += b.particles ? b.particles.length : 0; sN += b.springs ? b.springs.length : 0; }
    return p * 180 + sN * 100 + e.bodies.length * 400 + e.loose.length * 200 + 512;
  },

  _store(tick, e) { this._buffer.set(tick, e); this._bytes += e._sz = this._entryBytes(e); },
};
