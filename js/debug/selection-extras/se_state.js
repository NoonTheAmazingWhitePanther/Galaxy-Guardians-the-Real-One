// → se_state.md#file
// @role: what the eye is showing and where it is looking — the view state, fit, reset, and the held-direction bookkeeping

import { SelectionTool } from '../../input/in_selection-tool.js';
import { HELD_KEY } from './se_metrics.js';
export const STATE = {
  eyeOn: true,           // → se_state.md#state
  offsetX: 0, offsetY: 0,
  zoomT: 0,
  _running: { up: false, down: false, left: false, right: false, zoomIn: false, zoomOut: false },

  toggleEye() { this.eyeOn = !this.eyeOn; },

  fit() {
    this.offsetX = 0;
    this.offsetY = 0;
    this.zoomT = 1;
    this._clearRunning();
  },

  resetView() {
    this.offsetX = 0; this.offsetY = 0; this.zoomT = 0;
    this._clearRunning();
  },

  _clearRunning() { for (const k in this._running) this._running[k] = false; },

  toggleDirection(kind) {
    const key = HELD_KEY[kind];
    if (!key) return;
    const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left', zoomIn: 'zoomOut', zoomOut: 'zoomIn' };
    if (this._running[key]) {
      this._running[key] = false;
    } else {
      this._running[key] = true;
      this._running[OPPOSITE[key]] = false;
    }
  },

  _selectionWorldRect() {
    const bodies = SelectionTool.captured;
    if (!bodies || bodies.length === 0) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const b of bodies) {
      x0 = Math.min(x0, b.cx - b.radius); y0 = Math.min(y0, b.cy - b.radius);
      x1 = Math.max(x1, b.cx + b.radius); y1 = Math.max(y1, b.cy + b.radius);
    }
    return { x0, y0, x1, y1 };
  },
};
