// → fc_pack.md#file
// @role: packing a tick into typed arrays and reading it back. A part of FutureCache, assembled by the barrel
import { state } from '../co_state.js';
import { PSTRIDE, cloneAsteroids, cloneLoose } from './fc_util.js';

export const pack = {
  _packEntry(gen, events) {
    const bodies = this._ws.bodies;
    let tp = 0, ts = 0;
    for (let i = 0; i < bodies.length; i++) { tp += bodies[i].particles.length; ts += bodies[i].springs.length; }
    const desc = new Array(bodies.length);
    const pdata = new Float64Array(tp * PSTRIDE);
    const pdead = new Uint8Array(tp);
    const sbrk = new Uint8Array(ts);
    let pi = 0, di = 0, si = 0;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const d = { ...b };
      d.particles = null;                  // → fc_pack.md#packentry
      d.springs = null;
      desc[i] = d;
      const ps = b.particles;
      for (let k = 0; k < ps.length; k++) {
        const p = ps[k];
        pdata[di]     = p.x;
        pdata[di + 1] = p.y;
        pdata[di + 2] = p.vx;
        pdata[di + 3] = p.vy;
        pdata[di + 4] = p.heat;
        di += PSTRIDE;
        pdead[pi++] = p.dead ? 1 : 0;
      }
      const ss = b.springs;
      for (let k = 0; k < ss.length; k++) sbrk[si++] = ss[k].broken ? 1 : 0;
    }
    return {
      kind: 'packed', gen,
      bodies: desc, pdata, pdead, sbrk,
      loose: cloneLoose(this._ws.loose),
      asteroids: cloneAsteroids(this._ws.asteroids),
      astTimer: this._ws.astTimer,
      events,
    };
  },

  // → fc_pack.md#pack

  _materialize(e) {
    if (e.gen !== this._liveGen) return false;
    const live = state.bodies;
    const desc = e.bodies, pdata = e.pdata, pdead = e.pdead, sbrk = e.sbrk;
    let map = null;                                  // → fc_pack.md#map
    let di = 0, pi = 0, si = 0;
    for (let i = 0; i < desc.length; i++) {
      const d = desc[i];
      if (d.particles) continue;                     // → fc_pack.md#materialize
      let lb = live[i];
      if (!lb || lb.id !== d.id) {
        if (!map) { map = new Map(); for (let j = 0; j < live.length; j++) map.set(live[j].id, live[j]); }
        lb = map.get(d.id);
        if (!lb) return false;
      }
      d.particles = lb.particles;
      d.springs = lb.springs;
      const ps = lb.particles;
      for (let k = 0; k < ps.length; k++) {
        const p = ps[k];
        p.x    = pdata[di];
        p.y    = pdata[di + 1];
        p.vx   = pdata[di + 2];
        p.vy   = pdata[di + 3];
        p.heat = pdata[di + 4];
        di += PSTRIDE;
        p.dead = pdead[pi++] === 1;
        p.fx = 0; p.fy = 0;
      }
      const ss = lb.springs;
      for (let k = 0; k < ss.length; k++) ss[k].broken = sbrk[si++] === 1;
    }
    state.bodies = desc;
    return true;
  },

  peekAt(tick) {
    return this._buffer.get(tick) || null;
  },

};
