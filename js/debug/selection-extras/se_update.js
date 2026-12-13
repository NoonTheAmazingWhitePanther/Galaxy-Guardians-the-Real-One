// → se_update.md#file
// @role: update — the per-frame consequence of a held button. Pan is a fraction of the selection rect per second, zoom a fraction of the 0..1 range

import { SelectionVitals } from '../de_selection-vitals.js';
import { clamp } from '../../core/co_math.js';
import { ManualOverrides } from '../../core/co_governor.js';
import { PAN_FRACTION_PER_SEC, ZOOM_UNITS_PER_SEC } from './se_metrics.js';
export const UPDATE = {
  // → se_update.md#update
  update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    const running = this._running;
    const rect = this._selectionWorldRect();

    if (rect) {
      const cx = SelectionVitals.worldX, cy = SelectionVitals.worldY;
      const haveCentroid = cx != null && cy != null;
      const minX = haveCentroid ? rect.x0 - cx : 0, maxX = haveCentroid ? rect.x1 - cx : 0;
      const minY = haveCentroid ? rect.y0 - cy : 0, maxY = haveCentroid ? rect.y1 - cy : 0;

      const runningAny = running.up || running.down || running.left || running.right || running.zoomIn || running.zoomOut;
      if (runningAny) {
        // → se_update.md#update
        const knobMul = (ManualOverrides.selectionPanSpeed?.value ?? 2.0) / 2.0;
        const w = Math.max(1, rect.x1 - rect.x0), h = Math.max(1, rect.y1 - rect.y0);

        if (running.left)  { this.offsetX -= w * PAN_FRACTION_PER_SEC * knobMul * dt; if (this.offsetX <= minX) { this.offsetX = minX; running.left = false; } }
        if (running.right) { this.offsetX += w * PAN_FRACTION_PER_SEC * knobMul * dt; if (this.offsetX >= maxX) { this.offsetX = maxX; running.right = false; } }
        if (running.up)    { this.offsetY -= h * PAN_FRACTION_PER_SEC * knobMul * dt; if (this.offsetY <= minY) { this.offsetY = minY; running.up = false; } }
        if (running.down)  { this.offsetY += h * PAN_FRACTION_PER_SEC * knobMul * dt; if (this.offsetY >= maxY) { this.offsetY = maxY; running.down = false; } }
        if (running.zoomIn)  { this.zoomT = Math.min(1, this.zoomT + ZOOM_UNITS_PER_SEC * knobMul * dt); if (this.zoomT >= 1) running.zoomIn = false; }
        if (running.zoomOut) { this.zoomT = Math.max(0, this.zoomT - ZOOM_UNITS_PER_SEC * knobMul * dt); if (this.zoomT <= 0) running.zoomOut = false; }
      }
      if (haveCentroid) {
        this.offsetX = clamp(this.offsetX, minX, maxX);
        this.offsetY = clamp(this.offsetY, minY, maxY);
      }
    } else {
      this.offsetX = 0; this.offsetY = 0;
    }
  },
};
