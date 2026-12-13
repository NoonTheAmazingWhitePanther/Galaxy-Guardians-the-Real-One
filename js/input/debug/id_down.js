// → id_down.md#file
// @role: THE PRESS — one ordered chain of stages, first hit wins; this file decides the order and nothing else

import { DebugRouter } from '../../debug/de_router.js';
import { TuningLayer } from '../../tuning/tu_tuning-layer.js';
import { workWheelStage, globalMasterStage } from './down/dn_global.js';
import { selectionStage } from './down/dn_selection.js';
import { extrasStage } from './down/dn_extras.js';
import { resizeGripStage, panelMasterStage } from './down/dn_master.js';
import { chromeStage } from './down/dn_chrome.js';
import { controlsStage, bodyStage } from './down/dn_controls.js';
import { marqueeStage, marqueeClear } from './down/dn_marquee.js';
import { openResizeBlobs } from './down/dn_blobs.js';
import { knobsStage } from './down/dn_knobs.js';

export const down = {
  handleDown(e) {
    // → id_down.md#handledown
    if (!DebugRouter.masterEnabled && TuningLayer._panels.length === 0) return false;

    // → id_down.md#knobsface
    // FIRST, AND IT ALWAYS CLAIMS. The knob page is a face: nothing is drawn
    // beneath it, so nothing beneath it may be pressed. Falling through would
    // hand the press to the panel chain, which is walking panels that are not
    // visible — and a tap on an empty part of the page would open a marquee
    // over an invisible surface. See dn_knobs.md#why.
    if (DebugRouter._knobsMode) return knobsStage(this, e);

    if (workWheelStage(this, e)) return true;
    if (globalMasterStage(this, e)) return true;

    const { x, y } = this._toPanel(e.clientX, e.clientY);

    if (selectionStage(this, e, x, y)) return true;

    for (const panel of this._activePanels()) {
      if (!panel.visible) continue;

      const layout = panel.computeLayout(panel.getData());
      const ctx = { x, y, layout, pw: layout.w, ph: layout.h, hit: null };

      if (extrasStage(this, e, panel, ctx)) return true;
      if (resizeGripStage(this, e, panel, ctx)) return true;
      if (panelMasterStage(this, e, panel, ctx)) return true;

      ctx.hit = panel.hitTest(x, y, layout);
      if (!ctx.hit) continue;

      if (chromeStage(this, e, panel, ctx)) return true;
      if (controlsStage(this, e, panel, ctx)) return true;
      if (bodyStage(this, e, panel, ctx)) return true;
    }

    return marqueeStage(this, e, x, y);
  },

  _marqueeClear() { marqueeClear(this); },

  // → id_down.md#down

  _openResizeBlobs(p, w, h) { openResizeBlobs(p, w, h); },
};
