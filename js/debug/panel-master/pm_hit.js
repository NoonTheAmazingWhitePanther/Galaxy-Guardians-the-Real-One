// → pm_hit.md#file
// @role: hitTest and getBounds — the other readers of the same geometry. If these stop agreeing with render, the slider drags where it is not drawn

import { resolveDynamicMax } from '../../core/co_governor.js';
import { SLIDER_W, SLIDER_PAD, MINIMIZE_BTN_SIZE, KNOB_R, KNOB_PAD_RIGHT } from './pm_metrics.js';
export const HIT = {
  hitTest(panel, x, y, panelX, panelY, panelW, panelH, minimized) {
    if (minimized && panel.isMixer && panel.isMixer()) {
      const btnSize = 12;
      const btnX    = panelX + panelW - btnSize - 2;
      const btnY    = panelY + 2;
      const pinBtnX = btnX - btnSize - 2;
      if (window._DebugRouter?.masterEnabled &&
          x >= pinBtnX && x <= pinBtnX + btnSize && y >= btnY && y <= btnY + btnSize) {
        return { type: 'pin' };
      }
      if (x >= btnX && x <= btnX + btnSize && y >= btnY && y <= btnY + btnSize) {
        return { type: 'minimize' };
      }
      if (x >= panelX && x <= panelX + 18 && y >= panelY && y <= panelY + 18) {
        return { type: 'orientToggle' };
      }
      const L = this._mixerLayout(panel, panelX, panelY, panelW, panelH);
      // → pm_hit.md#hittest
      if (Math.hypot(x - L.master.cx, y - L.master.cy) <= L.master.r + 4) {
        return { type: 'knob', ratio: true, kx: L.master.cx, ky: L.master.cy };
      }
      for (const c of L.channels) {
        if (Math.hypot(x - c.cx, y - c.cy) <= c.r + 3) return { type: 'mixChannel' };
      }
      return null;
    }

    if (minimized) {
      const btnSize = 12;
      const btnX    = panelX + panelW - btnSize - 2;
      const btnY    = panelY + 2;
      const pinBtnX = btnX - btnSize - 2;

      if (window._DebugRouter?.masterEnabled) {
        if (x >= pinBtnX && x <= pinBtnX + btnSize && y >= btnY && y <= btnY + btnSize) {
          return { type: 'pin' };
        }
      }
      if (x >= btnX && x <= btnX + btnSize && y >= btnY && y <= btnY + btnSize) {
        return { type: 'minimize' };
      }

      if (x >= panelX && x <= panelX + 18 && y >= panelY && y <= panelY + 18) {
        return { type: 'orientToggle' };
      }

      const kx   = panelX + panelW - KNOB_PAD_RIGHT - KNOB_R;
      const ky   = panel._minVertical
        ? panelY + 20 + 14 + 18 + KNOB_R
        : panelY + panelH / 2;
      const dist = Math.hypot(x - kx, y - ky);
      const inResizeCorner = x >= panelX + panelW - 36 && y >= panelY + panelH - 36;
      if (dist <= KNOB_R + 4 && !inResizeCorner) {
        return { type: 'knob', kx, ky };
      }
      return null;
    }

    const btnX = panelX + panelW - MINIMIZE_BTN_SIZE - 4;
    const btnY = panelY + 4;
    if (x >= btnX && x <= btnX + MINIMIZE_BTN_SIZE &&
        y >= btnY && y <= btnY + MINIMIZE_BTN_SIZE) {
      return { type: 'minimize' };
    }

    const sliderX = panelX + panelW + SLIDER_PAD;
    const sliderY = panelY;
    if (x >= sliderX && x <= sliderX + SLIDER_W &&
        y >= sliderY && y <= sliderY + panelH) {
      const frac = 1.0 - (y - sliderY) / panelH;

      const kCfg = panel.config?.minimizedKnob;
      if (kCfg) {
        const min = kCfg.min ?? 0;
        const max = resolveDynamicMax(kCfg, 2);
        let boundValue = min + frac * (max - min);
        if (kCfg.integer) boundValue = Math.round(boundValue);
        return { type: 'slider', value: boundValue, isBound: true };
      }

      const value = Math.max(0, Math.min(2.0, frac * 2.0));
      return { type: 'slider', value };
    }
    return null;
  },

  getBounds(panelX, panelY, panelW, panelH, minimized) {
    if (minimized) {
      // → pm_hit.md#getbounds
      return { x: panelX, y: panelY, w: panelW, h: panelH };
    }
    return {
      x: panelX + panelW + SLIDER_PAD,
      y: panelY,
      w: SLIDER_W,
      h: panelH
    };
  }
};
