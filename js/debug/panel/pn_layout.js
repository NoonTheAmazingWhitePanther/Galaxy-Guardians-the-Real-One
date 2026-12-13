// → pn_layout.md#file
// @role: computeLayout — geometry by arithmetic, one pass, no drawing

import { DEBUG_STATE } from '../de_state.js';
import { PanelInfo } from '../de_panel-info.js';
import { PanelStyle } from '../de_panel-style.js';
import { ControlRenderer } from '../de_controls.js';
export const LAYOUT = class {
  computeLayout(data) {
    // → pn_layout.md#computelayout
    PanelStyle.apply();

    if (this.shrunk) {
      const sc = DEBUG_STATE.scale * (this.contentScale || 1);
      const h = Math.max(18, Math.round(20 * sc));
      const w = Math.max(110, Math.round(150 * sc));
      this.w = w; this.h = h;
      return { w, h, minimized: true, shrunk: true, lines: [], controls: [], scrollOffset: 0 };
    }
    const s = DEBUG_STATE.style;
    const sc = DEBUG_STATE.scale * (this.contentScale || 1);    // → pn_layout.md#sc

    const MIN_W      = 52;
    const MIN_H      = 48;
    const MIN_VERT_H = 109;
    const MIN_HORIZ_W = 88;

    if (this.minimized) {
      if (this.isMixer()) {
        const N     = this._mixChannels().length;
        const cs    = this.contentScale || 1;
        const chR   = (s.minChR || 9) * cs, mR = (s.minMasterR || 14) * cs, gap = 6 * cs, pad = 8;
        const COLS  = 3;
        const pitch = chR * 2 + gap;
        const lines = Math.max(1, Math.ceil(N / COLS));
        const perLn = Math.min(N, COLS);
        let mw, mh;
        if (this._minVertical) {
          mw = Math.max(pad * 2 + lines * pitch, mR * 2 + pad * 2, 52);
          mh = 20 + perLn * pitch + gap + mR * 2 + 14;
        } else {
          mw = pad + perLn * pitch + gap + mR * 2 + pad;
          mh = Math.max(50, 20 + lines * pitch + 8, mR * 2 + 22);
        }
        const fw = this._userMinW ? Math.max(mw, this._userMinW) : mw;
        const fh = this._userMinH ? Math.max(mh, this._userMinH) : mh;
        return { w: fw, h: fh, lines: [], controls: [], minimized: true, mixer: true };
      }

      let pw, ph;
      if (this._minVertical) {
        pw = 52;
        ph = 109;
      } else {
        pw = Math.max(180, (s.labelW + s.valW + s.padX * 2) * sc);
        pw = Math.floor(pw * 0.75);
        ph = (s.padY * 2 * sc) + (s.lineHeight * sc * 2);
      }
      const fw = this._userMinW
        ? Math.max(this._minVertical ? MIN_W : MIN_HORIZ_W, this._userMinW)
        : pw;
      const fh = this._userMinH
        ? Math.max(this._minVertical ? MIN_VERT_H : MIN_H, this._userMinH)
        : ph;
      return { w: fw, h: fh, lines: [], controls: [], minimized: true };
    }

    if (this.infoMode) {
      let ipw = Math.max(180, (s.labelW + s.valW + s.padX * 2) * sc);
      ipw = Math.floor(ipw * 0.75);
      if (this._userW) ipw = Math.max(MIN_W, this._userW);
      const totalContentH = PanelInfo.contentHeight(this, ipw, sc);
      let clampedH = Math.min(totalContentH, this.config.maxHeight ?? 260 * sc);
      if (this._userH) clampedH = Math.max(MIN_H, this._userH);
      if (this._scrollOffset > totalContentH - clampedH) {
        this._scrollOffset = Math.max(0, totalContentH - clampedH);
      }
      return {
        w: ipw, h: clampedH, totalContentH,
        scrollOffset: this._scrollOffset,
        scrollable: totalContentH > clampedH,
        lines: [], controls: [], infoMode: true,
      };
    }

    const lines = this.buildLines(data);
    let pw = Math.max(180, (s.labelW + s.valW + s.padX * 2) * sc);
    pw = Math.floor(pw * 0.75);
    if (this._userW) pw = Math.max(MIN_W, this._userW);

    let cy = s.padY * sc;
    cy += s.lineHeight * sc * lines.length;
    cy += 8 * sc;

    const layoutControls = [];
    for (const ctrl of this._controls) {
      const controlW = pw - s.padX * 2 * sc;
      const bounds = ControlRenderer.getBounds(ctrl, s.padX * sc, cy, controlW);
      layoutControls.push({ ...ctrl, bounds });
      cy += bounds.h + 6 * sc;
    }

    cy += s.padY * sc;

    const totalContentH = cy;
    const maxH          = this.config.maxHeight ?? Infinity;
    const keepMax       = this.config.keepMaxHeight ?? false;
    let clampedH        = keepMax
      ? (this.config.maxHeight ?? cy)
      : Math.min(cy, maxH);
    if (this._userH) clampedH = Math.max(MIN_H, this._userH);

    if (this._scrollOffset > totalContentH - clampedH) {
      this._scrollOffset = Math.max(0, totalContentH - clampedH);
    }

    return {
      w:             pw,
      h:             clampedH,
      totalContentH,
      scrollOffset:  this._scrollOffset,
      scrollable:    totalContentH > clampedH,
      lines,
      controls:      layoutControls,
      minimized:     false
    };
  }
}.prototype;
