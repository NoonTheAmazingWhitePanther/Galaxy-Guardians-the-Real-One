// → de_sat-blobs.md#file
// @role: the reusable satellite fan for any panel corner. Prefers bottom-right because that is where the gesture just ended, then walks clockwise until a fan fits on screen
import { DEBUG_STATE } from './de_state.js';

// → de_sat-blobs.md#blob
const BLOB = 24;
const GAP  = 6;         // → de_sat-blobs.md#gap
const PAD  = 4;         // → de_sat-blobs.md#pad

function _view() {
  const R = window._DebugRouter;
  const on = !(R?.masterEnabled && R?._consoleMode);
  return {
    vz: on ? (DEBUG_STATE.viewZoom || 1) : 1,
    px: on ? (DEBUG_STATE.viewPanX || 0) : 0,
    py: on ? (DEBUG_STATE.viewPanY || 0) : 0,
  };
}

export const SatBlobs = {
  _els: [],
  _dismiss: null,
  _panel: null,

  isOpenFor(panel) { return this._panel === panel && this._els.length > 0; },

  close() {
    for (const el of this._els) el.remove();
    this._els = [];
    this._panel = null;
    if (this._dismiss) {
      window.removeEventListener('pointerdown', this._dismiss, true);
      this._dismiss = null;
    }
  },

  // → de_sat-blobs.md#satblobs
  open(panel, sizeW, sizeH, items) {
    this.close();
    this._panel = panel;
    const { vz, px, py } = _view();

    // → de_sat-blobs.md#open
    const sx = panel.x * vz + px, sy = panel.y * vz + py;
    const sw = sizeW * vz,        sh = sizeH * vz;
    const cx = sx + sw / 2,       cy = sy + sh / 2;

    const W = window.innerWidth, H = window.innerHeight;
    const need = items.length * BLOB + (items.length - 1) * GAP;

    const corners = [
      { x: sx + sw, y: sy + sh },    // → de_sat-blobs.md#corners
      { x: sx,      y: sy + sh },
      { x: sx,      y: sy      },
      { x: sx + sw, y: sy      },
    ];

    const place = (corner) => {
      let dx = corner.x - cx, dy = corner.y - cy;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;

      // → de_sat-blobs.md#place
      const baseAngle = Math.atan2(dy, dx);

      const spread = 75 * Math.PI / 180;   // → de_sat-blobs.md#spread
      const radius = (BLOB + GAP) / (2 * Math.sin(spread / 2));

      const pts = [];
      for (let i = 0; i < items.length; i++) {
        const relAngle = (i - 1) * spread;
        const angle = baseAngle + relAngle;
        const px = corner.x + radius * Math.cos(angle) - BLOB / 2;
        const py = corner.y + radius * Math.sin(angle) - BLOB / 2;
        pts.push({ x: px, y: py });
      }
      return pts;
    };
    const fits = (pts) =>
      pts.every(p => p.x >= 0 && p.y >= 0 && p.x + BLOB <= W && p.y + BLOB <= H);

    let pts = null;
    for (const c of corners) {
      const cand = place(c);
      if (fits(cand)) { pts = cand; break; }
    }
    if (!pts) {
      pts = [];
      const iy = Math.min(H - BLOB - 2, sy + sh - BLOB - PAD);
      let ix = Math.max(2, Math.min(sx + sw - need - PAD, W - need - 2));
      for (let i = 0; i < items.length; i++) {
        pts.push({ x: ix, y: iy });
        ix += BLOB + GAP;
      }
    }

    items.forEach((item, i) => {
      const el = document.createElement('div');
      el.className = 'panel-blob';
      el.title = item.title || '';
      el.style.cssText =
        `position:fixed;left:${pts[i].x}px;top:${pts[i].y}px;width:${BLOB}px;height:${BLOB}px;` +
        `z-index:60;display:flex;align-items:center;justify-content:center;border-radius:6px;` +
        `font-size:11px;line-height:1;cursor:pointer;user-select:none;` +
        `background:rgba(8,8,18,0.85);border:1px solid rgba(255,255,255,0.18);` +
        `color:rgba(255,255,255,0.95);box-shadow:0 3px 8px rgba(0,0,0,0.4);`;
      const paint = () => {
        const on = item.toggle ? !!item.toggle() : false;
        el.textContent = item.glyph;
        el.style.color = item.toggle
          ? (on ? 'rgba(255,200,80,1)' : 'rgba(240,245,255,0.55)')
          : 'rgba(255,255,255,0.95)';
      };
      paint();
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        item.onTap(panel);
        if (item.toggle) paint();
        else this.close();
      });
      document.body.appendChild(el);
      this._els.push(el);
    });

    this._dismiss = (e) => {
      if (e.target?.classList?.contains('panel-blob')) return;
      this.close();
    };
    window.addEventListener('pointerdown', this._dismiss, true);
  },
};
