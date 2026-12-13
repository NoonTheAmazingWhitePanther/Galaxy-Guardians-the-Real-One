// → ww_measure.md#file
// @role: baking a frame and measuring the drift — the split between the rendered-frame wheel and the wall-clock wheel IS the dropped frame
import { LADDER } from './ww_util.js';

export const measure = {
  _bakeFrame(x, ox, oy, fw, a) {
    const r = fw / 2;
    x.save();
    x.translate(ox + r, oy + r);
    x.rotate(a);
    const R = r * 0.86;

    x.beginPath();
    x.arc(0, 0, R, 0, Math.PI * 2);
    x.strokeStyle = 'rgba(255,255,255,0.30)';
    x.lineWidth = Math.max(1, fw * 0.04);
    x.stroke();

    // → ww_measure.md#bakeframe
    x.strokeStyle = 'rgba(255,255,255,0.16)';
    x.lineWidth = Math.max(1, fw * 0.03);
    for (let k = 1; k < 6; k++) {
      const t = (k / 6) * Math.PI * 2;
      x.beginPath();
      x.moveTo(Math.cos(t) * R * 0.25, Math.sin(t) * R * 0.25);
      x.lineTo(Math.cos(t) * R * 0.92, Math.sin(t) * R * 0.92);
      x.stroke();
    }

    x.strokeStyle = 'rgba(255,255,255,0.95)';
    x.lineWidth = Math.max(2, fw * 0.09);
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, -R * 0.95);
    x.stroke();

    x.beginPath();
    x.arc(0, -R * 0.95, Math.max(1.5, fw * 0.07), 0, Math.PI * 2);
    x.fillStyle = 'rgba(255,255,255,0.95)';
    x.fill();

    x.beginPath();
    x.arc(0, 0, Math.max(1.5, fw * 0.07), 0, Math.PI * 2);
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.fill();
    x.restore();
  },

  // → ww_measure.md#measure

  _measure(dtMs, now) {
    if (!this.rgvOn) { this.offer = 0; return; }
    if (dtMs <= 0 || dtMs > 200) return;       // → ww_measure.md#measure

    this._ring[this._ri] = dtMs;
    this._ri = (this._ri + 1) % this._ring.length;
    if (this._rn < this._ring.length) this._rn++;

    if (this._rn < 120) return;
    if ((now - (this._evalAt || 0)) < 250) return;
    this._evalAt = now;

    const w = Array.prototype.slice.call(this._ring, 0, this._rn).sort((a, b) => a - b);
    const med = w[(w.length * 0.5) | 0];
    const p90 = w[(w.length * 0.9) | 0];
    if (!med) return;

    const jitter = (p90 - med) / med;
    const hzNow  = 1000 / med;

    let rung = 0;
    for (const L of LADDER) if (hzNow >= L * 0.97) rung = L;

    if (jitter > this.spread || !rung) { this._cand = 0; this._steadyAt = 0; return; }
    if (rung !== this._cand) { this._cand = rung; this._steadyAt = now; return; }
    if (now - this._steadyAt < this.holdSec * 1000) return;

    this.rgv   = rung;
    this.offer = (rung > this.hz && rung !== this._snoozed) ? rung : 0;
  },

};
