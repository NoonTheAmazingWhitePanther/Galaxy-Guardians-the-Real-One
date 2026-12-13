// → tu_tuning-layer.md#file
// @role: draws pinned panels every rAF whether or not the debug overlay is on. Panels are never duplicated — the SAME Panel instance is reused, this only keeps the list
import { DebugRenderer } from '../rendering/re_debug-renderer.js';
import { MasterSliderRenderer } from '../debug/de_master-slider-renderer.js';
import { DEBUG_STATE } from '../debug/de_state.js';

export const TuningLayer = {
  _panels: [],
  _suspended: null,    // → tu_tuning-layer.md#tuninglayer

  suspend() {
    if (this._suspended) return;
    this._suspended = this._panels;
    this._panels = [];
  },
  resume() {
    if (!this._suspended) return;
    this._panels = this._suspended;
    this._suspended = null;
  },

  add(panel) {
    if (!this._panels.includes(panel)) {
      this._panels.push(panel);
      console.log(`[TuningLayer] Pinned: ${panel.id}`);
    }
  },

  remove(panel) {
    this._panels = this._panels.filter(p => p !== panel);
    console.log(`[TuningLayer] Unpinned: ${panel.id}`);
  },

  drawAll(ctx) {
    if (this._panels.length === 0) return;
    if (window._DebugRouter?.masterEnabled) return;

    // → tu_tuning-layer.md#drawall
    const vz = DEBUG_STATE.viewZoom || 1;
    const px = DEBUG_STATE.viewPanX || 0;
    const py = DEBUG_STATE.viewPanY || 0;
    ctx.save();
    if (px || py) ctx.translate(px, py);
    if (vz !== 1) ctx.scale(vz, vz);
    for (const panel of this._panels) {
      if (panel._admitted === false) continue;
      const wasVisible = panel.visible;
      panel.visible = true;
      DebugRenderer.renderPanel(ctx, panel, panel._cachedData ?? {});
      panel.visible = wasVisible;
    }
    ctx.restore();

    MasterSliderRenderer.render(ctx, this._panels);
  },

  get count() {
    return this._panels.length;
  }
};

// → tu_tuning-layer.md#panel
window._TuningLayer = TuningLayer;

if (window._tuningPinQueue?.length) {
  for (const panel of window._tuningPinQueue) TuningLayer.add(panel);
  window._tuningPinQueue = [];
}

export default TuningLayer;
