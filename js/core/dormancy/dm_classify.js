// → dm_classify.md#file
// @role: classify — 166 lines, THE PREDICTION. Walks a body's cached future and decides whether the next ticks can be skipped

import { state, SUN } from '../co_state.js';
import { FutureCache } from '../co_future-cache.js';
import { ManualOverrides } from '../co_governor.js';
import { MapRule } from '../maps/ma_map-rule.js';
import { MAX_SAMPLES, MIN_HORIZON, DEF_MARGIN, DEF_SUN_PAD, DEF_HORIZON, centroid, declaredRadius } from './dm_geom.js';
export const CLASSIFY = {
  classify() {
    const t0 = performance.now();
    const N = state.bodies.length;
    if (N === 0) { this._reset(0, 'no bodies'); return; }

    // → dm_classify.md#classify
    const LEAD        = ManualOverrides.get('dormancyMargin', DEF_MARGIN);    // → dm_classify.md#lead
    const SUN_MARGIN  = ManualOverrides.get('dormancySunPad', DEF_SUN_PAD);
    const RAD_K       = ManualOverrides.get('dormancyRadiusK', 1.0);          // → dm_classify.md#rad-k
    const H_CAP       = Math.max(MIN_HORIZON, Math.round(ManualOverrides.get('dormancyHorizon', DEF_HORIZON)));

    const range = FutureCache.bufferedRange;
    const from  = range.from;
    const to = Math.min(range.to, from + H_CAP - 1);
    const horizon = to - from + 1;
    if (horizon < MIN_HORIZON) { this._reset(N, 'cache warming'); return; }

    const stride = Math.max(1, Math.ceil(horizon / MAX_SAMPLES));
    const snaps = [];
    for (let t = from; t <= to; t += stride) {
      const snap = FutureCache.peekAt(t);
      if (snap && snap.bodies && snap.bodies.length === N) snaps.push(snap);
    }
    if (snaps.length < 2) { this._reset(N, 'window unusable'); return; }

    const rad = new Array(N);
    const traj = new Array(N);       // → dm_classify.md#traj
    const box = new Array(N);        // → dm_classify.md#box
    for (let i = 0; i < N; i++) {
      const path = new Array(snaps.length);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let s = 0; s < snaps.length; s++) {
        const b = snaps[s].bodies[i];
        const [x, y] = centroid(b);
        path[s] = [x, y];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const [c0x, c0y] = path[0];
      const r = declaredRadius(snaps[0].bodies[i]) * RAD_K;
      rad[i] = r; traj[i] = path;
      const pad = r + LEAD;    // → dm_classify.md#pad
      box[i] = { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
    }

    const states = new Array(N);
    for (let i = 0; i < N; i++) states[i] = { cold: true, wakeTick: to, reason: 'coast' };

    const markHot = (i, tick, reason) => {
      const st = states[i];
      if (st.cold || tick < st.wakeTick) { st.cold = false; st.wakeTick = Math.min(st.wakeTick, tick); st.reason = reason; }
    };

    for (let i = 0; i < N; i++) {
      const thr = SUN.burnRadius + rad[i] + SUN_MARGIN, thr2 = thr * thr;
      for (let s = 0; s < snaps.length; s++) {
        const dx = traj[i][s][0] - SUN.x, dy = traj[i][s][1] - SUN.y;
        if (dx * dx + dy * dy < thr2) { markHot(i, from + s * stride, 'sun'); break; }
      }
    }

    const planeOf = new Array(N);
    for (let i = 0; i < N; i++) planeOf[i] = snaps[0].bodies[i]?.plane | 0;
    let pairTests = 0;
    for (let i = 0; i < N; i++) {
      const bi = box[i];
      for (let j = i + 1; j < N; j++) {
        if (planeOf[i] !== planeOf[j]) continue;
        const bj = box[j];
        if (bi.maxX < bj.minX || bj.maxX < bi.minX || bi.maxY < bj.minY || bj.maxY < bi.minY) continue;
        pairTests++;
        const wake = (rad[i] + rad[j]) + LEAD, wake2 = wake * wake;
        for (let s = 0; s < snaps.length; s++) {
          const dx = traj[i][s][0] - traj[j][s][0];
          const dy = traj[i][s][1] - traj[j][s][1];
          if (dx * dx + dy * dy < wake2) {
            const tick = from + s * stride;
            markHot(i, tick, 'pair'); markHot(j, tick, 'pair');
            break;
          }
        }
      }
    }

    let threatWakes = 0, contactWakes = 0;
    if (ManualOverrides.get('dormancySenses', 1) >= 0.5
        && ManualOverrides.get('mapRuleOn', 1) >= 0.5) {
      const bf = MapRule.get('bodyFields');
      const cf = MapRule.get('collisionFields');
      const thrT = ManualOverrides.get('dormancySenseThreat', 0.35);
      const thrC = ManualOverrides.get('dormancySenseContact', 1.0);
      const S = snaps.length, mid = S >> 1, last = S - 1;
      for (let i = 0; i < N; i++) {
        if (!states[i].cold) continue;
        const p0 = traj[i][0], pM = traj[i][mid], pL = traj[i][last];
        if (cf && (cf.absorb(p0[0], p0[1], 'contact') > thrC
                || cf.absorb(pM[0], pM[1], 'contact') > thrC)) {
          markHot(i, from, 'contact'); contactWakes++;
          continue;
        }
        if (bf) {
          const dx = pL[0] - p0[0], dy = pL[1] - p0[1];
          if (dx * dx + dy * dy < 96 * 96) continue;
          if (bf.absorb(pM[0], pM[1], 'threat') > thrT) {
            markHot(i, from + mid * stride, 'threat'); threatWakes++;
          } else if (bf.absorb(pL[0], pL[1], 'threat') > thrT) {
            markHot(i, from + last * stride, 'threat'); threatWakes++;
          }
        }
      }
    }

    let cold = 0;
    const coldIdx = [];
    for (let i = 0; i < N; i++) if (states[i].cold) { cold++; coldIdx.push(i); }

    this._states = states;
    this._rad = rad;
    this._coldIdx = coldIdx;
    this._info = {
      bodies: N, cold, hot: N - cold,
      coldPct: Math.round((cold / N) * 100),
      horizon, pairTests, margin: LEAD,
      threatWakes, contactWakes,
      scanMs: +(performance.now() - t0).toFixed(2),
      reason: 'ok',
    };

    this._byId.clear();
    for (let i = 0; i < N; i++) {
      const b = snaps[0].bodies[i];
      if (b && b.id != null) this._byId.set(b.id, states[i]);
    }
    for (const id of this._coastPhase.keys()) {
      if (!this._byId.has(id)) this._coastPhase.delete(id);
    }
  },

  _reset(n, reason) {
    this._states = [];
    this._coldIdx = [];
    this._info = { bodies: n, cold: 0, hot: n, coldPct: 0, horizon: FutureCache.bufferedAhead, pairTests: 0, scanMs: 0, reason };
  },
};
