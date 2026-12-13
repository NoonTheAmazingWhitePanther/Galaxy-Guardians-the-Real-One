// → gf_gather.md#file
// @role: the GATHER side — THE HOT PATH, called per particle from applyGravity. sampleInto, gatherNear, and the three radius getters that gate them

import { ManualOverrides } from '../../../../core/co_governor.js';
import { SOFT } from './gf_consts.js';
export const GATHER = {
  // → gf_gather.md#gather

  sampleInto(x, y, out) {
    const f = this._front;
    const fx = (x - f.x0) * f.invCW - 0.5;
    const fy = (y - f.y0) * f.invCH - 0.5;
    if (fx < -0.5 || fy < -0.5 || fx > f.cols - 0.5 || fy > f.rows - 0.5) { this.stats.directFalls++; return false; }
    let cx0 = Math.floor(fx), cy0 = Math.floor(fy);
    let tx = fx - cx0, ty = fy - cy0;
    if (cx0 < 0) { cx0 = 0; tx = 0; }
    if (cy0 < 0) { cy0 = 0; ty = 0; }
    let cx1 = cx0 + 1, cy1 = cy0 + 1;
    if (cx1 >= f.cols) { cx1 = f.cols - 1; tx = 0; }
    if (cy1 >= f.rows) { cy1 = f.rows - 1; ty = 0; }
    const i00 = cy0 * f.cols + cx0, i10 = cy0 * f.cols + cx1;
    const i01 = cy1 * f.cols + cx0, i11 = cy1 * f.cols + cx1;
    const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty);
    const w01 = (1 - tx) * ty,       w11 = tx * ty;
    out.x = f.fx[i00] * w00 + f.fx[i10] * w10 + f.fx[i01] * w01 + f.fx[i11] * w11;
    out.y = f.fy[i00] * w00 + f.fy[i10] * w10 + f.fy[i01] * w01 + f.fy[i11] * w11;
    this.stats.gridHits++;
    return true;
  },

  get near() { return Math.max(0, Math.min(3, ManualOverrides.get('gravGridNear', 2) | 0)); },

  get splitR2() {
    const g = this.grid;
    return this.near * Math.min(g.cellW, g.cellH);
  },

  get frontR2() { return this._front.R2; },

  gatherNear(px, py, pBody, out) {
    out.x = 0; out.y = 0;
    const fr = this._front;
    const R2 = fr.R2;
    if (R2 <= 0) return 0;                      // → gf_gather.md#gathernear
    let checks = 0;                             // → gf_gather.md#checks
    const R1 = R2 * 0.5, inv = 1 / (R2 - R1);
    const G = this._G;

    const sx = (px - fr.x0) * fr.invCW - 0.5;
    const sy = (py - fr.y0) * fr.invCH - 0.5;
    let cx0 = Math.floor(sx), cy0 = Math.floor(sy);
    let tx = sx - cx0, ty = sy - cy0;
    if (cx0 < 0) { cx0 = 0; tx = 0; }
    if (cy0 < 0) { cy0 = 0; ty = 0; }
    let cx1 = cx0 + 1, cy1 = cy0 + 1;
    if (cx1 >= fr.cols) { cx1 = fr.cols - 1; tx = 0; }
    if (cy1 >= fr.rows) { cy1 = fr.rows - 1; ty = 0; }
    const q0x = fr.x0 + (cx0 + 0.5) * fr.cellW, q1x = fr.x0 + (cx1 + 0.5) * fr.cellW;
    const q0y = fr.y0 + (cy0 + 0.5) * fr.cellH, q1y = fr.y0 + (cy1 + 0.5) * fr.cellH;
    const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty);
    const w01 = (1 - tx) * ty,       w11 = tx * ty;

    const g = this.grid, d = g.data;
    const ring = this.scanRing;
    const pcx = g.colOf(px), pcy = g.rowOf(py);
    const gx0 = Math.max(0, pcx - ring), gx1 = Math.min(g.cols - 1, pcx + ring);
    const gy0 = Math.max(0, pcy - ring), gy1 = Math.min(g.rows - 1, pcy + ring);

    for (let gy = gy0; gy <= gy1; gy++) {
      for (let gx = gx0; gx <= gx1; gx++) {
        const ci = gy * g.cols + gx;
        const list = this.cellBodies[ci];
        if (!list || list.length === 0) continue;

        for (let li = 0; li < list.length; li++) {
          const b = list[li];
          if (b === pBody) continue;
          checks++;
          const dx = b.cx - px, dy = b.cy - py;
          const d2 = dx * dx + dy * dy;
          const dist = Math.sqrt(d2) + 0.1;
          const fF = G * b.mass / (d2 + SOFT);
          out.x += (dx / dist) * fF;
          out.y += (dy / dist) * fF;
        }

        const m = d[ci * 3];
        if (m <= 0) continue;
        const comX = d[ci * 3 + 1] / m, comY = d[ci * 3 + 2] / m;
        const gm = G * m;
        this._subShare(comX, comY, gm, q0x, q0y, w00, R1, R2, inv, out);
        this._subShare(comX, comY, gm, q1x, q0y, w10, R1, R2, inv, out);
        this._subShare(comX, comY, gm, q0x, q1y, w01, R1, R2, inv, out);
        this._subShare(comX, comY, gm, q1x, q1y, w11, R1, R2, inv, out);
      }
    }
    return checks;
  },

  _subShare(mx, my, gm, qx, qy, w, R1, R2, inv, out) {
    if (w <= 0) return;
    const dx = mx - qx, dy = my - qy;
    const d2 = dx * dx + dy * dy;
    const dist = Math.sqrt(d2) + 0.1;
    let S = 1;
    if (dist < R2) {
      if (dist <= R1) return;                   // → gf_gather.md#subshare
      const t = (dist - R1) * inv;
      S = t * t * (3 - 2 * t);
    }
    const fF = (gm / (d2 + SOFT)) * S * w;
    out.x -= (dx / dist) * fF;
    out.y -= (dy / dist) * fF;
  },

  get scanRing() {
    const g = this.grid;
    const cell = Math.min(g.cellW, g.cellH);
    return Math.ceil(this._front.R2 / cell) + 1;
  },
};
