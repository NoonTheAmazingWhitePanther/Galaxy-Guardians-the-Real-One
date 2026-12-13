// → mr_renter.md#file
// @role: the Renter class — THE ALIGNMENT LAW. One shared anchor, one span, private bounds forbidden

import { FieldGrid } from '../ma_field-grid.js';
import { SUN } from '../../co_state.js';
import { MapRule } from './mr_maprule.js';
// → mr_renter.md#renter
class Renter {
  constructor(name, contract) {
    this.name = name;
    this.channels = contract.channels.slice();           // → mr_renter.md#constructor
    this.cellSize = contract.cellSize || 96;
    this.smoothing = contract.smoothing ?? 1;
    this.skip = Math.max(1, contract.skip ?? 4);
    this.decay = contract.decay || {};
    this.resBias = contract.resBias ?? 1;
    this.resKnob = contract.resKnob || null;
    this._baseBias = this.resBias;
    this.version = 0;
    this._res = 0;
    this._deposits = new Map();
    this._lastSmoothTick = -1;
    this._lastDecayTick = -1;
    this.grid = null;
    this.smoothed = null;
    this._scratch = null;
    this._bbC0 = 0; this._bbC1 = -1;
    this._bbR0 = 0; this._bbR1 = -1;
    this._splatEnergy = false;
    this._lastEmptyScan = -1e9;
    this.win = { ticks: 0, decayMs: 0, smoothMs: 0, smoothRuns: 0, idleTicks: 0, paintMs: 0, paintOps: 0 };
    this._applyResolution(1);
  }

  _applyResolution(mult) {
    const m = Math.max(0.25, Math.min(4, (mult || 1) * this.resBias));
    const span = MapRule.anchorSpan;
    const n = Math.max(8, Math.min(512, Math.round(MapRule.latticeN * m)));
    if (n === this._n && m === this._res && span === this._span) return;
    this._res = m;
    this._n = n;
    this.cellSize = span / n;                            // → mr_renter.md#applyresolution
    this.version++;
    if (!this.grid) this.grid = new FieldGrid(n, n, this.channels.length);
    else this.grid.resize(n, n, this.channels.length);
    this.grid.setBounds(SUN.x - span / 2, SUN.y - span / 2, span, span);
    this._span = span;
    this.smoothed = new Float32Array(this.grid.data.length);
    this._scratch = new Float32Array(this.grid.data.length);
    this._deposits.clear();
    this.grid.clear();
    this._bbReset();
  }

  _bbEmpty() { return this._bbC1 < this._bbC0 || this._bbR1 < this._bbR0; }

  _bbReset() { this._bbC0 = 0; this._bbC1 = -1; this._bbR0 = 0; this._bbR1 = -1; }

  _bbTouch(c0, r0, c1 = c0, r1 = r0) {
    if (this._bbEmpty()) { this._bbC0 = c0; this._bbC1 = c1; this._bbR0 = r0; this._bbR1 = r1; return; }
    if (c0 < this._bbC0) this._bbC0 = c0;
    if (c1 > this._bbC1) this._bbC1 = c1;
    if (r0 < this._bbR0) this._bbR0 = r0;
    if (r1 > this._bbR1) this._bbR1 = r1;
  }

  _bbRect(pad = 0) {
    const g = this.grid;
    return {
      c0: Math.max(0, this._bbC0 - pad),
      c1: Math.min(g.cols - 1, this._bbC1 + pad),
      r0: Math.max(0, this._bbR0 - pad),
      r1: Math.min(g.rows - 1, this._bbR1 + pad),
    };
  }

  chIndex(chName) { return this.channels.indexOf(chName); }

  deposit(id, x, y, vals) {
    const g = this.grid, ch = g.channels;
    const cx = g.colOf(x), cy = g.rowOf(y);
    let rec = this._deposits.get(id);
    if (!rec) {
      rec = { cx, cy, vals: new Float32Array(ch) };
      this._deposits.set(id, rec);
      const i = g.index(cx, cy);
      for (let c = 0; c < ch; c++) { g.data[i + c] += vals[c]; rec.vals[c] = vals[c]; }
      this._bbTouch(cx, cy);
      return;
    }
    if (rec.cx === cx && rec.cy === cy) {
      const i = g.index(cx, cy);
      for (let c = 0; c < ch; c++) {
        const d = vals[c] - rec.vals[c];
        if (d !== 0) { g.data[i + c] += d; rec.vals[c] = vals[c]; }
      }
      this._bbTouch(cx, cy);
      return;
    }
    const iOld = g.index(rec.cx, rec.cy);
    const iNew = g.index(cx, cy);
    for (let c = 0; c < ch; c++) {
      g.data[iOld + c] -= rec.vals[c];
      g.data[iNew + c] += vals[c];
      rec.vals[c] = vals[c];
    }
    // → mr_renter.md#deposit
    this._bbTouch(rec.cx, rec.cy);
    this._bbTouch(cx, cy);
    rec.cx = cx; rec.cy = cy;
  }

  pulse(x, y, chName, v, radius = 0) {
    const c = this.chIndex(chName);
    if (c < 0) return;
    this._splatEnergy = true;    // → mr_renter.md#pulse
    const g = this.grid;
    if (radius <= g.cellW) { g.splat(x, y, c, v); this._bbTouch(g.colOf(x), g.rowOf(y)); return; }
    const c0 = g.colOf(x - radius), c1 = g.colOf(x + radius);
    const r0 = g.rowOf(y - radius), r1 = g.rowOf(y + radius);
    const inv = 1 / radius;
    this._bbTouch(c0, r0, c1, r1);
    for (let rr = r0; rr <= r1; rr++) {
      const cy = g.y0 + (rr + 0.5) * g.cellH - y;
      for (let cc = c0; cc <= c1; cc++) {
        const cx = g.x0 + (cc + 0.5) * g.cellW - x;
        const d = Math.sqrt(cx * cx + cy * cy) * inv;
        if (d >= 1) continue;
        g.data[g.index(cc, rr) + c] += v * (1 - d);
      }
    }
  }

  retire(id) {
    const rec = this._deposits.get(id);
    if (!rec) return;
    const i = this.grid.index(rec.cx, rec.cy);
    for (let c = 0; c < this.grid.channels; c++) this.grid.data[i + c] -= rec.vals[c];
    this._bbTouch(rec.cx, rec.cy);    // → mr_renter.md#retire
    this._deposits.delete(id);
  }

  refresh(tick) {
    this.win.ticks++;
    // → mr_renter.md#refresh
    if (this._deposits.size === 0) {
      if (this._splatEnergy) {
        if (tick - this._lastEmptyScan >= 60) {
          this._lastEmptyScan = tick;
          if (!this._anyNonZero()) {
            this._splatEnergy = false;
            this.smoothed.fill(0);
            this._bbReset();
          }
        }
      } else {
        this._lastDecayTick = tick;
        this._lastSmoothTick = tick;
        this.win.idleTicks++;
        return;
      }
    }
    if (this._lastDecayTick < 0) this._lastDecayTick = tick;
    const dt = tick - this._lastDecayTick;
    const _t0 = performance.now();
    if (dt > 0) {
      const rect = this._bbRect(0);
      const g = this.grid, CH = g.channels, C = g.cols;
      for (const [chName, f] of Object.entries(this.decay)) {
        const c = this.chIndex(chName);
        if (c < 0) continue;
        const k = Math.pow(f, dt);
        const d = g.data;
        for (let r = rect.r0; r <= rect.r1; r++) {
          const row = r * C;
          for (let cc = rect.c0; cc <= rect.c1; cc++) d[(row + cc) * CH + c] *= k;
        }
      }
      this._lastDecayTick = tick;
    }
    const _t1 = performance.now();
    this.win.decayMs += _t1 - _t0;
    if (this.smoothing > 0 &&
        (this._lastSmoothTick < 0 || tick - this._lastSmoothTick >= this.skip)) {
      this._lastSmoothTick = tick;
      this._smooth();
      this.win.smoothMs += performance.now() - _t1;
      this.win.smoothRuns++;
    }
  }

  notePaint(ms, ops = 0) { this.win.paintMs += ms; this.win.paintOps += ops; }

  _anyNonZero() {
    const d = this.grid.data;
    for (let i = 0; i < d.length; i++) if (d[i] !== 0) return true;
    return false;
  }

  wipe() {
    this.grid.clear();
    this.smoothed.fill(0);
    this._deposits.clear();
    this._bbReset();
  }

  _smooth() {
    const g = this.grid, C = g.cols, R = g.rows, CH = g.channels;
    let src = g.data, dst = this.smoothed;
    // → mr_renter.md#smooth
    const passes = Math.max(1, this.smoothing);
    const rect = this._bbRect(passes);
    for (let pass = 0; pass < passes; pass++) {
      for (let r = rect.r0; r <= rect.r1; r++) {
        const rU = r > 0 ? r - 1 : r, rD = r < R - 1 ? r + 1 : r;
        for (let c = rect.c0; c <= rect.c1; c++) {
          const cL = c > 0 ? c - 1 : c, cR = c < C - 1 ? c + 1 : c;
          const i = (r * C + c) * CH;
          const iU = (rU * C + c) * CH, iD = (rD * C + c) * CH;
          const iL = (r * C + cL) * CH, iR = (r * C + cR) * CH;
          for (let ch = 0; ch < CH; ch++) {
            dst[i + ch] = (src[i + ch] * 4 + src[iU + ch] + src[iD + ch] + src[iL + ch] + src[iR + ch]) / 8;
          }
        }
      }
      if (pass + 1 < Math.max(1, this.smoothing)) {
        const t = dst === this.smoothed ? this._scratch : this.smoothed;
        src = dst; dst = t;
      }
    }
    if (dst !== this.smoothed) {
      for (let r = rect.r0; r <= rect.r1; r++) {
        const base = (r * C + rect.c0) * CH;
        const len  = (rect.c1 - rect.c0 + 1) * CH;
        this.smoothed.set(dst.subarray(base, base + len), base);
      }
    }
    this._bbTouch(rect.c0, rect.r0, rect.c1, rect.r1);
  }

  absorb(x, y, chName) {
    const c = this.chIndex(chName);
    if (c < 0) return 0;
    _abs2.x = 0; _abs2.y = 0;
    // → mr_renter.md#absorb
    return this.grid.sample2(x, y, c, c, _abs2, this.smoothed) ? _abs2.x : 0;
  }

  absorb2(x, y, chA, chB, out) {
    const a = this.chIndex(chA), b = this.chIndex(chB);
    if (a < 0 || b < 0) { out.x = 0; out.y = 0; return false; }
    return this.grid.sample2(x, y, a, b, out, this.smoothed);
  }
}
const _abs2 = { x: 0, y: 0 };

export { Renter };
