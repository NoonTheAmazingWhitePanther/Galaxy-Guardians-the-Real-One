// → in_selection-tool.md#file
// @role: the selection tool — tap toggles it, hold cycles capture mode between box, polygon and pointer. Mode is independent of enabled, so a mode can be dialled in before the tool is ever turned on
import { state, SUN } from '../core/co_state.js';
import { CameraModule } from '../camera/ca_camera.js';
import { accent } from '../debug/de_ink.js';

const SUN_TAP_SLOP    = 12;    // → in_selection-tool.md#sun-tap-slop
const POINTER_SLOP    = 10;    // → in_selection-tool.md#pointer-slop
const POLY_MIN_DIST   = 8;     // → in_selection-tool.md#poly-min-dist

const MODES = ['box', 'polygon', 'pointer'];
const MODE_ICON = { box: '⬚', polygon: '⬠', pointer: '➤' };

export const SelectionTool = {
  enabled: false,
  mode: 'box',
  // → in_selection-tool.md#selectiontool
  dragging: false,
  captured: [],
  sunFlag: false,

  _rect: null,
  _dragStartWorld: null,
  _polyPoints: [],

  get sunIncluded() {
    return this.sunFlag && this.captured.length > 0;
  },
  get compressionAllowed() {
    return this.sunIncluded;
  },
  get icon() {
    return MODE_ICON[this.mode];
  },

  get active() {
    return this.enabled && this.mode !== 'pointer';
  },

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this._clearCapture();
    return this.enabled;
  },

  cycleMode() {
    const i = MODES.indexOf(this.mode);
    this.mode = MODES[(i + 1) % MODES.length];
    this._clearCapture();
    return this.mode;
  },

  _clearCapture() {
    this.dragging = false;
    this.captured = [];
    this.sunFlag = false;
    this._rect = null;
    this._dragStartWorld = null;
    this._polyPoints = [];
  },

  handleDown(e) {
    if (!this.active) return false;    // → in_selection-tool.md#handledown
    if (e.button !== 0 && e.pointerType !== 'touch') return false;

    const sunScreen = CameraModule.worldToScreen(SUN.x, SUN.y);
    const sunScreenR = SUN.radius * CameraModule.cam.zoom;
    const distToSun = Math.hypot(e.clientX - sunScreen.x, e.clientY - sunScreen.y);
    if (distToSun <= sunScreenR + SUN_TAP_SLOP) {
      this.sunFlag = !this.sunFlag;
      if (e.cancelable) e.preventDefault();
      return true;
    }

    if (this.mode === 'pointer') {
      this._pointerPick(e);
      if (e.cancelable) e.preventDefault();
      return true;
    }

    this.captured = [];
    this.dragging = true;
    this._dragStartWorld = CameraModule.screenToWorld(e.clientX, e.clientY);

    if (this.mode === 'box') {
      this._rect = { x0: this._dragStartWorld.x, y0: this._dragStartWorld.y,
                      x1: this._dragStartWorld.x, y1: this._dragStartWorld.y };
    } else {
      this._polyPoints = [{ x: this._dragStartWorld.x, y: this._dragStartWorld.y }];
    }

    if (e.cancelable) e.preventDefault();
    return true;
  },

  handleMove(e) {
    if (!this.enabled || !this.dragging) return false;
    if (this.mode === 'pointer') return false;    // → in_selection-tool.md#handlemove

    const w = CameraModule.screenToWorld(e.clientX, e.clientY);

    if (this.mode === 'box') {
      this._rect = {
        x0: Math.min(this._dragStartWorld.x, w.x), y0: Math.min(this._dragStartWorld.y, w.y),
        x1: Math.max(this._dragStartWorld.x, w.x), y1: Math.max(this._dragStartWorld.y, w.y)
      };
    } else {
      const last = this._polyPoints[this._polyPoints.length - 1];
      if (!last || Math.hypot(w.x - last.x, w.y - last.y) >= POLY_MIN_DIST) {
        this._polyPoints.push({ x: w.x, y: w.y });
      }
    }

    if (e.cancelable) e.preventDefault();
    return true;
  },

  handleUp(e) {
    if (!this.enabled || !this.dragging) return false;
    this.dragging = false;

    if (this.mode === 'box' && this._rect) {
      const { x0, y0, x1, y1 } = this._rect;
      this.captured = state.bodies.filter(b =>
        !b.dead && b.cx >= x0 && b.cx <= x1 && b.cy >= y0 && b.cy <= y1
      );
    } else if (this.mode === 'polygon' && this._polyPoints.length >= 3) {
      this.captured = state.bodies.filter(b => !b.dead && this._pointInPolygon(b.cx, b.cy, this._polyPoints));
      // → in_selection-tool.md#handleup
      this._rect = this._boundsOf(this.captured);
      this._polyPoints = [];
    }
    return true;
  },

  _pointerPick(e) {
    const w = CameraModule.screenToWorld(e.clientX, e.clientY);
    let best = null, bestDist = Infinity;
    for (const b of state.bodies) {
      if (b.dead) continue;
      const d = Math.hypot(w.x - b.cx, w.y - b.cy);
      const slopWorld = POINTER_SLOP / CameraModule.cam.zoom;
      if (d <= b.radius + slopWorld && d < bestDist) { best = b; bestDist = d; }
    }
    if (!best) return;
    const idx = this.captured.indexOf(best);
    if (idx >= 0) this.captured.splice(idx, 1);
    else this.captured.push(best);
  },

  _pointInPolygon(x, y, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
      const hit = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (hit) inside = !inside;
    }
    return inside;
  },

  _boundsOf(bodies) {
    if (bodies.length === 0) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const b of bodies) {
      x0 = Math.min(x0, b.cx - b.radius); y0 = Math.min(y0, b.cy - b.radius);
      x1 = Math.max(x1, b.cx + b.radius); y1 = Math.max(y1, b.cy + b.radius);
    }
    return { x0, y0, x1, y1 };
  },

  update() {
    if (!this.enabled) return;
    if (this.dragging) return;    // → in_selection-tool.md#update
    if (this.mode === 'pointer') {
      this.captured = this._resolveLive(this.captured);
      return;
    }
    if (this.captured.length === 0) { this._rect = null; return; }
    this.captured = this._resolveLive(this.captured);
    this._rect = this._boundsOf(this.captured);
  },

  _resolveLive(bodies) {
    if (bodies.length === 0) return bodies;
    const byId = new Map();
    for (const b of state.bodies) if (b.id != null) byId.set(b.id, b);
    const out = [];
    for (const b of bodies) {
      if (b.dead) continue;
      const live = (b.id != null) ? byId.get(b.id) : (state.bodies.includes(b) ? b : undefined);
      if (live && !live.dead) out.push(live);
    }
    return out;
  },

  render(ctx) {
    if (!this.enabled) return;

    if (this.mode === 'polygon' && this.dragging && this._polyPoints.length >= 2) {
      ctx.save();
      ctx.strokeStyle = accent(0.85);
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -((performance.now() / 40) % 10);
      ctx.beginPath();
      const p0 = CameraModule.worldToScreen(this._polyPoints[0].x, this._polyPoints[0].y);
      ctx.moveTo(p0.x, p0.y);
      for (let i = 1; i < this._polyPoints.length; i++) {
        const p = CameraModule.worldToScreen(this._polyPoints[i].x, this._polyPoints[i].y);
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (this.mode === 'pointer') {
      if (this.captured.length === 0) return;
      ctx.save();
      ctx.strokeStyle = this.sunIncluded ? 'rgba(255, 200, 80, 0.9)' : accent(0.9);
      ctx.lineWidth = 2;
      for (const b of this.captured) {
        const p = CameraModule.worldToScreen(b.cx, b.cy);
        const r = (b.radius + 6) * CameraModule.cam.zoom;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // → in_selection-tool.md#render
    if (!this._rect) return;
    const p0 = CameraModule.worldToScreen(this._rect.x0, this._rect.y0);
    const p1 = CameraModule.worldToScreen(this._rect.x1, this._rect.y1);
    const x = p0.x, y = p0.y, w = p1.x - p0.x, h = p1.y - p0.y;

    ctx.save();
    ctx.fillStyle = this.sunIncluded ? 'rgba(255, 200, 80, 0.10)' : accent(0.08);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = this.sunIncluded ? 'rgba(255, 200, 80, 0.85)' : accent(0.85);
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -((performance.now() / 40) % 10);
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }
};

export default SelectionTool;
