// → gf_deposit.md#file
// @role: the DEPOSIT side — _deposit and _buildSlice. What writes into the field

import { config } from '../../../../core/co_config.js';
import { SOFT, _v3, _seen } from './gf_consts.js';
export const DEPOSIT = {
  // → gf_deposit.md#deposit
  _deposit(bodies, n) {
    const r = this._r(), g = r.grid;
    const cells = g.cols * g.rows;
    // → gf_deposit.md#deposit
    if (this._cellBodiesLen !== cells) {
      this.cellBodies.length = cells;
      for (let i = 0; i < cells; i++) this.cellBodies[i] = null;
      this._cellBodiesLen = cells;
    } else {
      for (let i = 0; i < cells; i++) { const a = this.cellBodies[i]; if (a) a.length = 0; }
    }

    let dom = null, domM = -1;
    _seen.clear();
    for (let i = 0; i < n; i++) {
      const b = bodies[i];
      const key = b.id != null ? b.id : b;    // → gf_deposit.md#key
      _seen.add(key);
      _v3[0] = b.mass;
      _v3[1] = b.mass * b.cx;
      _v3[2] = b.mass * b.cy;
      r.deposit(key, b.cx, b.cy, _v3);
      const ci = g.rowOf(b.cy) * g.cols + g.colOf(b.cx);
      (this.cellBodies[ci] || (this.cellBodies[ci] = [])).push(b);
      if (b.mass > domM) { domM = b.mass; dom = b; }
    }
    for (const key of r._deposits.keys()) {
      if (!_seen.has(key)) r.retire(key);
    }
    this.dominant = dom;
    this.stats.dominantMass = Math.round(domM);
  },

  _buildSlice(budget) {
    const g = this._r().grid;

    if (!this._building) {
      // → gf_deposit.md#buildslice
      const d = g.data;
      let k = 0;
      let c0 = g.cols, c1 = -1, r0 = g.rows, r1 = -1;
      const G = config.GRAV_CONST;
      for (let cy = 0; cy < g.rows; cy++) {
        for (let cx = 0; cx < g.cols; cx++) {
          const di = (cy * g.cols + cx) * 3;
          const m = d[di];
          if (m <= 0) continue;
          const o = this._occ[k] || (this._occ[k] = { x: 0, y: 0, gm: 0 });
          o.x = d[di + 1] / m;
          o.y = d[di + 2] / m;
          o.gm = G * m;
          k++;
          if (cx < c0) c0 = cx;
          if (cx > c1) c1 = cx;
          if (cy < r0) r0 = cy;
          if (cy > r1) r1 = cy;
        }
      }
      this._occLen = k;
      this.stats.occupied = k;
      if (k === 0) { this._front.ready = false; return; }

      const extW = (c1 - c0 + 1) * g.cellW, extH = (r1 - r0 + 1) * g.cellH;
      const pad = Math.max(extW, extH) * 0.15 + 600;
      const padC = Math.ceil(pad / Math.min(g.cellW, g.cellH));
      c0 = Math.max(0, c0 - padC); c1 = Math.min(g.cols - 1, c1 + padC);
      r0 = Math.max(0, r0 - padC); r1 = Math.min(g.rows - 1, r1 + padC);
      this._occC0 = c0; this._occC1 = c1; this._occR0 = r0; this._occR1 = r1;

      const f = this._back;
      f.cellW = g.cellW; f.cellH = g.cellH; f.invCW = g.invCW; f.invCH = g.invCH;
      f.x0 = g.x0 + c0 * g.cellW;
      f.y0 = g.y0 + r0 * g.cellH;
      f.cols = c1 - c0 + 1;
      f.rows = r1 - r0 + 1;
      f.w = f.cols * f.cellW; f.h = f.rows * f.cellH;
      f.R2 = this.splitR2;
      const fcells = f.cols * f.rows;
      if (!f.fx || f.fx.length !== fcells) { f.fx = new Float32Array(fcells); f.fy = new Float32Array(fcells); }
      this._cursor = 0;
      this._building = true;
    }

    const f = this._back;
    const fcells = f.cols * f.rows;

    const R2 = f.R2, R1 = R2 * 0.5, invRange = R2 > R1 ? 1 / (R2 - R1) : 0;
    const occ = this._occ, occLen = this._occLen;
    const end = Math.min(fcells, this._cursor + budget);

    for (let ci = this._cursor; ci < end; ci++) {
      const tcx = ci % f.cols, tcy = (ci / f.cols) | 0;
      const px = f.x0 + (tcx + 0.5) * f.cellW;
      const py = f.y0 + (tcy + 0.5) * f.cellH;
      let ax = 0, ay = 0;
      for (let oi = 0; oi < occLen; oi++) {
        const o = occ[oi];
        const dx = o.x - px, dy = o.y - py;
        const d2 = dx * dx + dy * dy;
        const dist = Math.sqrt(d2) + 0.1;
        let S = 1;
        if (R2 > 0 && dist < R2) {
          if (dist <= R1) { continue; }
          const t = (dist - R1) * invRange;                 // → gf_deposit.md#t
          S = t * t * (3 - 2 * t);
        }
        const fF = (o.gm / (d2 + SOFT)) * S;    // → gf_deposit.md#ff
        ax += (dx / dist) * fF;
        ay += (dy / dist) * fF;
      }
      f.fx[ci] = ax;
      f.fy[ci] = ay;
    }
    this._cursor = end;
    this.stats.buildPct = Math.round((end / fcells) * 100);

    if (end >= fcells) {
      f.ready = true;
      const t = this._front; this._front = this._back; this._back = t;
      this._building = false;
    }
  },
};
