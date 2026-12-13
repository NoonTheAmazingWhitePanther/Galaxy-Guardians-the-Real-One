// → de_panel-snap-guides.md#file
// @role: the alignment guides — VISUAL ONLY. It moves nothing; PanelArrange still owns snapping and ejection. It reuses that module's real values rather than inventing a second set of constants
import { PanelArrange } from './de_panel-arrange.js';

// → de_panel-snap-guides.md#master-slider-pad
const MASTER_SLIDER_PAD   = 6;
const MASTER_SLIDER_W     = 20;
const RIGHT_EDGE_RESERVE  = MASTER_SLIDER_PAD + MASTER_SLIDER_W;   // → de_panel-snap-guides.md#right-edge-reserve

const MIN_GAP           = 2;      // → de_panel-snap-guides.md#min-gap
const SNAP_THRESHOLD    = 10;     // → de_panel-snap-guides.md#snap-threshold
const ARC_RADIUS        = 7;
const GUIDE_COLOR_HIT   = 'rgba(255,255,255,0.75)';    // → de_panel-snap-guides.md#guide-color-hit
const GRID_COLOR        = 'rgba(255,255,255,0.06)';
const ARC_COLOR         = 'rgba(255,200,80,0.55)';     // → de_panel-snap-guides.md#arc-color

function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export const PanelSnapGuides = {
  _lines: [],            // → de_panel-snap-guides.md#panelsnapguides
  _gridLines: [],
  _image: null,
  _dirty: true,
  _lastCanvasW: 0,
  _lastCanvasH: 0,
  _lastPx: null, _lastPy: null, _lastVz: null, _lastDpr: null,

  rebuild(panels, draggedPanel, canvasW, canvasH) {
    this._lines = [];

    for (const p of panels) {
      if (p === draggedPanel || p.visible === false) continue;
      const x = p.x, y = p.y, w = p.w || 120, h = p.h || 56;

      // → de_panel-snap-guides.md#rebuild
      this._lines.push({ vertical: true, x: x,                              y0: y - 4000, y1: y + 4000 });
      this._lines.push({ vertical: true, x: x + w + MIN_GAP,                 y0: y - 4000, y1: y + 4000 });
      this._lines.push({ vertical: true, x: x - RIGHT_EDGE_RESERVE - MIN_GAP, y0: y - 4000, y1: y + 4000 });

      this._lines.push({ vertical: false, y: y,                             x0: x - 4000, x1: x + 4000 });
      this._lines.push({ vertical: false, y: y + h + MIN_GAP,                x0: x - 4000, x1: x + 4000 });

      this._lines.push({ vertical: true,  x: x + w / 2, y0: y - 4000, y1: y + 4000, center: true });
      this._lines.push({ vertical: false, y: y + h / 2, x0: x - 4000, x1: x + 4000, center: true });
    }

    this._gridLines = [];
    const g = PanelArrange.gridSize();
    if (g > 0) {
      const pad = 400;
      let minX = 0, minY = 0, maxX = canvasW, maxY = canvasH;
      for (const p of panels) {
        minX = Math.min(minX, p.x - pad); minY = Math.min(minY, p.y - pad);
        maxX = Math.max(maxX, p.x + (p.w || 120) + pad);
        maxY = Math.max(maxY, p.y + (p.h || 56) + pad);
      }
      for (let gx = Math.floor(minX / g) * g; gx <= maxX; gx += g) {
        this._gridLines.push({ vertical: true, x: gx, y0: minY, y1: maxY });
      }
      for (let gy = Math.floor(minY / g) * g; gy <= maxY; gy += g) {
        this._gridLines.push({ vertical: false, y: gy, x0: minX, x1: maxX });
      }
    }

    this._dirty = true;
  },

  _hitLines(draggedPanel) {
    const x = draggedPanel.x, y = draggedPanel.y;
    const w = draggedPanel.w || 120, h = draggedPanel.h || 56;
    const hits = new Set();

    for (const ln of this._lines) {
      if (ln.vertical) {
        if (Math.abs(x - ln.x) < SNAP_THRESHOLD || Math.abs((x + w) - ln.x) < SNAP_THRESHOLD) hits.add(ln);
      } else {
        if (Math.abs(y - ln.y) < SNAP_THRESHOLD || Math.abs((y + h) - ln.y) < SNAP_THRESHOLD) hits.add(ln);
      }
    }
    return hits;
  },

  getImage(draggedPanel, canvasWDevice, canvasHDevice, px, py, vz, dpr) {
    const same = !this._dirty && this._image &&
      this._lastCanvasW === canvasWDevice && this._lastCanvasH === canvasHDevice &&
      this._lastPx === px && this._lastPy === py && this._lastVz === vz && this._lastDpr === dpr;
    if (same) return this._image;

    const canvas = makeCanvas(canvasWDevice, canvasHDevice);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(vz * dpr, 0, 0, vz * dpr, px * dpr, py * dpr);
    ctx.clearRect(-px / vz, -py / vz, canvasWDevice / (vz * dpr), canvasHDevice / (vz * dpr));

    // → de_panel-snap-guides.md#getimage
    ctx.lineWidth = 1 / vz;
    ctx.strokeStyle = GRID_COLOR;
    for (const ln of this._gridLines) {
      ctx.beginPath();
      if (ln.vertical) { ctx.moveTo(ln.x, ln.y0); ctx.lineTo(ln.x, ln.y1); }
      else             { ctx.moveTo(ln.x0, ln.y); ctx.lineTo(ln.x1, ln.y); }
      ctx.stroke();
    }

    const seen = [];
    const isDup = (ln) => seen.some(s =>
      s.vertical === ln.vertical &&
      Math.abs((ln.vertical ? ln.x : ln.y) - (s.vertical ? s.x : s.y)) < 1);

    const hits = draggedPanel ? this._hitLines(draggedPanel) : new Set();

    ctx.strokeStyle = GUIDE_COLOR_HIT;
    ctx.lineWidth = 1.5 / vz;
    for (const ln of hits) {
      if (isDup(ln)) continue;
      seen.push(ln);

      ctx.beginPath();
      if (ln.vertical) { ctx.moveTo(ln.x, ln.y0); ctx.lineTo(ln.x, ln.y1); }
      else             { ctx.moveTo(ln.x0, ln.y); ctx.lineTo(ln.x1, ln.y); }
      ctx.stroke();
    }

    ctx.strokeStyle = ARC_COLOR;
    ctx.lineWidth = 1.5 / vz;
    const hitV = [...hits].filter(l => l.vertical);
    const hitH = [...hits].filter(l => !l.vertical);
    for (const v of hitV) {
      for (const h of hitH) {
        ctx.beginPath();
        ctx.arc(v.x, h.y, ARC_RADIUS / vz, 0, Math.PI / 2);
        ctx.stroke();
      }
    }

    this._image = canvas;
    this._lastCanvasW = canvasWDevice;
    this._lastCanvasH = canvasHDevice;
    this._lastPx = px; this._lastPy = py; this._lastVz = vz; this._lastDpr = dpr;
    this._dirty = false;
    return this._image;
  },

  invalidate() {
    this._dirty = true;
  },

  clear() {
    this._lines = [];
    this._gridLines = [];
    this._image = null;
    this._dirty = true;
    this._lastPx = null; this._lastPy = null; this._lastVz = null; this._lastDpr = null;
  }
};

export default PanelSnapGuides;
