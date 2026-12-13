// → ma_burn-map.md#file
// @role: burn heat as a spatial grid, and the FIRST outlaw brought under the Map Rule. Founder of THE PAINT LAW — clear and repaint every tick, MAX-blend. The shared sun anchor also fixed the old private grid's blind spot at negative coordinates
import { MapRule } from '../../../core/maps/ma_map-rule.js';

export const BurnMap = {
  _renter: null,

  _r() {
    if (this._renter) return this._renter;
    this._renter = MapRule.declare('burnMap', {
      channels: ['heat'],
      cellSize: 400,            // → ma_burn-map.md#r
      smoothing: 1,
      skip: 4,
      decay: {},
      resKnob: 'fieldResBurn',
    });
    return this._renter;
  },

  // → ma_burn-map.md#burnmap
  get cellSize() { return this._r().grid.cellW; },
  get gridSize() { return this._r().grid.cols; },
  get grid()     { return this._r().grid.data; },

  clear() { this._r().grid.clear(); },

  set(cellX, cellY, intensity) {
    const g = this._r().grid;
    if (cellX < 0 || cellX >= g.cols || cellY < 0 || cellY >= g.rows) return;
    const idx = g.index(cellX, cellY);           // → ma_burn-map.md#idx
    g.data[idx] = Math.max(g.data[idx], Math.min(intensity, 1.0));
  },

  get(cellX, cellY) {
    const g = this._r().grid;
    if (cellX < 0 || cellX >= g.cols || cellY < 0 || cellY >= g.rows) return 0;
    return g.data[g.index(cellX, cellY)];
  },

  queryHeat(worldX, worldY) {
    const g = this._r().grid;
    if (!g.contains(worldX, worldY)) return 0;   // → ma_burn-map.md#queryheat
    return g.data[g.index(g.colOf(worldX), g.rowOf(worldY))];
  },

  writeSource(srcX, srcY, radius, intensity, lifeAlpha = 1.0) {
    const g = this._r().grid;
    const c0 = g.colOf(srcX - radius), c1 = g.colOf(srcX + radius);
    const r0 = g.rowOf(srcY - radius), r1 = g.rowOf(srcY + radius);
    for (let cy = r0; cy <= r1; cy++) {
      const wy = g.y0 + (cy + 0.5) * g.cellH;
      for (let cx = c0; cx <= c1; cx++) {
        const wx = g.x0 + (cx + 0.5) * g.cellW;
        const dist = Math.hypot(wx - srcX, wy - srcY);
        if (dist < radius) {
          const falloff = 1.0 - (dist / radius);
          this.set(cx, cy, intensity * falloff * lifeAlpha);
        }
      }
    }
  },

  _sig: '',
  update(suns, novas, supernovas) {
    const r = this._r();
    const hot = (novas && novas.some(n => n.life > 0)) ||
                (supernovas && supernovas.some(sn => sn.life > 0));
    const sig = suns
      ? `${r.version}:${suns.x | 0}:${suns.y | 0}:${suns.burnRadius | 0}`
      : `${r.version}:none`;
    if (!hot && sig === this._sig) return;    // → ma_burn-map.md#update
    this._sig = hot ? '' : sig;
    const _t0 = performance.now();
    this.clear();
    let ops = 0;
    if (suns) { this.writeSource(suns.x, suns.y, suns.burnRadius, 1.0, 1.0); ops++; }
    if (novas && novas.length) {
      for (const nova of novas) {
        if (nova.life > 0) { this.writeSource(nova.x, nova.y, 500, 0.7, nova.life); ops++; }
      }
    }
    if (supernovas && supernovas.length) {
      for (const sn of supernovas) {
        if (sn.life > 0) { this.writeSource(sn.x, sn.y, 1500, 0.95, sn.life); ops++; }
      }
    }
    r.notePaint(performance.now() - _t0, ops);
  },

  debugVisible: 0,
  debugOpacity: 0.3,

  drawOverlay(ctx) {
    if (!this.debugVisible) return;
    this.debugDraw(ctx, 0, 0, this.debugOpacity);
  },

  debugDraw(ctx, offsetX = 0, offsetY = 0, alpha = 0.3) {
    const g = this._r().grid;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let cy = 0; cy < g.rows; cy++) {
      for (let cx = 0; cx < g.cols; cx++) {
        const heat = g.data[g.index(cx, cy)];
        if (heat > 0.01) {
          const r = Math.floor(30 + heat * 225);
          ctx.fillStyle = `rgba(${r}, 0, 0, ${heat * 0.5})`;
          ctx.fillRect(offsetX + g.x0 + cx * g.cellW,
                       offsetY + g.y0 + cy * g.cellH, g.cellW, g.cellH);
        }
      }
    }
    ctx.restore();
  },
};
