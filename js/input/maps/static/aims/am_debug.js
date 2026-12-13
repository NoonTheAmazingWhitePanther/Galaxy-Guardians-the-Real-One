// → am_debug.md#file
// @role: debugDraw, test and debugInfo — the read-only window on all of it

import { _items, _layers, _aim } from './am_state.js';
import { _map, _mapW, _mapH, _dirty } from './am_map.js';
import { accent } from '../../../../debug/de_ink.js';
export const DEBUG = {
  // → am_debug.md#debug

  debugDraw(ctx, showMap = false) {
    const aim = _aim;
    const dpr = (typeof DEBUG_STATE !== 'undefined' && DEBUG_STATE.dpr) || window.devicePixelRatio || 1;

    // → am_debug.md#debugdraw
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.arc(aim.ex * dpr, aim.ey * dpr, aim.radius * dpr, 0, Math.PI * 2);
    ctx.strokeStyle = accent(0.6);
    ctx.lineWidth   = 1.5 * dpr;
    ctx.stroke();

    if (aim.offsetX !== 0 || aim.offsetY !== 0) {
      ctx.beginPath();
      ctx.moveTo(aim.x * dpr, aim.y * dpr);
      ctx.lineTo(aim.ex * dpr, aim.ey * dpr);
      ctx.strokeStyle = 'rgba(255,200,80,0.5)';
      ctx.lineWidth   = 1 * dpr;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(aim.x * dpr, aim.y * dpr, 3 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,200,80,0.7)';
      ctx.fill();
    }

    if (showMap) {
      const depths = [..._layers.keys()].sort();
      const colors = ['rgba(255,80,80,0.3)', 'rgba(80,200,255,0.3)', 'rgba(80,255,130,0.3)',
                      'rgba(255,255,80,0.3)', 'rgba(200,80,255,0.3)'];
      for (const depth of depths) {
        const col = colors[(depth - 1) % colors.length];
        for (const id of (_layers.get(depth) ?? [])) {
          const item = _items.get(id);
          if (!item || !item.enabled) continue;
          const { x, y, w, h } = item.bounds;
          const sx = x * dpr, sy = y * dpr, sw = w * dpr, sh = h * dpr;
          ctx.fillStyle   = col;
          ctx.strokeStyle = col.replace('0.3', '0.8');
          ctx.lineWidth   = 1;
          ctx.fillRect(sx, sy, sw, sh);
          ctx.strokeRect(sx, sy, sw, sh);
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.font      = `${9 * dpr}px monospace`;
          ctx.textAlign = 'left';
          ctx.fillText(`[${depth}] ${id}`, sx + 2 * dpr, sy + 10 * dpr);
        }
      }
    }

    ctx.restore();
  },

  test(x, y, radius) {
    const r = radius ?? this.aim.radius;
    const hits = this._resolve(x, y, r, '__test__');
    console.log(`[Aims] test(${x},${y}) r=${r} → hits:`, hits);
    return hits;
  },

  get debugInfo() {
    return {
      items:      _items.size,
      layers:     [..._layers.keys()].sort(),
      mapSize:    _map ? `${_mapW}×${_mapH}` : 'unbuilt',
      mapKB:      _map ? (_map.length * 2 / 1024).toFixed(1) : 0,
      dirty:      _dirty,
      aimPos:     `${Math.round(_aim.x)},${Math.round(_aim.y)}`,
      aimEff:     `${Math.round(_aim.ex)},${Math.round(_aim.ey)}`,
      aimRadius:  _aim.radius,
      activeLayers: this._activeLayers ? [...this._activeLayers] : 'all'
    };
  }
};
