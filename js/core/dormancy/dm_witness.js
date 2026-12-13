// → dm_witness.md#file
// @role: drawWitness and debugInfo — showing the work. Nothing in the tick path depends on either

import { state } from '../co_state.js';
import { FutureCache } from '../co_future-cache.js';
import { ManualOverrides } from '../co_governor.js';
import { centroid } from './dm_geom.js';
import { accent } from '../../debug/de_ink.js';
export const WITNESS = {
  // → dm_witness.md#witness
  drawWitness(sCtx) {
    if (ManualOverrides.get('dormancyTween', 0) === 0) return;
    const idx = this._coldIdx;
    if (!idx || !idx.length) return;

    const from = FutureCache.bufferedRange.from;
    const kfA = FutureCache.peekAt(from);         // → dm_witness.md#kfa
    const kfB = FutureCache.peekAt(from + 1);     // → dm_witness.md#kfb
    if (!kfA || !kfB) return;
    const N = state.bodies.length;
    if (kfA.bodies.length !== N || kfB.bodies.length !== N) return;

    // → dm_witness.md#drawwitness
    const lock = Math.max(2, Math.round(ManualOverrides.get('dormancyTweenLock', 8)));
    this._tweenA += 1 / lock;
    if (this._tweenA >= 1) this._tweenA -= 1;
    const e = this._tweenA;    // → dm_witness.md#e

    sCtx.save();
    for (let k = 0; k < idx.length; k++) {
      const i = idx[k];
      const bA = kfA.bodies[i], bB = kfB.bodies[i];
      if (!bA || !bB) continue;
      const ca = centroid(bA), cb = centroid(bB);
      const x = ca[0] + (cb[0] - ca[0]) * e;
      const y = ca[1] + (cb[1] - ca[1]) * e;
      const r = this._rad[i] || 12;
      const lw = Math.max(1, r * 0.06);           // → dm_witness.md#lw

      sCtx.strokeStyle = accent(0.22);
      sCtx.lineWidth = lw;
      sCtx.beginPath(); sCtx.moveTo(ca[0], ca[1]); sCtx.lineTo(cb[0], cb[1]); sCtx.stroke();

      sCtx.strokeStyle = accent(0.9);
      sCtx.lineWidth = lw * 1.5;
      sCtx.beginPath(); sCtx.arc(x, y, r, 0, Math.PI * 2); sCtx.stroke();
      sCtx.fillStyle = 'rgba(190,235,255,0.95)';
      sCtx.beginPath(); sCtx.arc(x, y, Math.max(1.5, r * 0.14), 0, Math.PI * 2); sCtx.fill();
    }
    sCtx.restore();
  },

  get debugInfo() {
    const i = this._info;
    return {
      cold:    `${i.cold}/${i.bodies}`,
      coldPct: `${i.coldPct}%`,
      hot:     i.hot,
      horizon: i.horizon,
      margin:  Math.round(i.margin ?? 0) + 'px',
      senses:  `T${i.threatWakes ?? 0} C${i.contactWakes ?? 0}`,
      scanMs:  `${i.scanMs}ms`,
      status:  i.reason,
    };
  },
};
