// → pn_hit.md#file
// @role: hitTest — the other consumer of the same geometry (S.33). Reads layout, never recomputes it

import { DEBUG_STATE } from '../de_state.js';
import { headerIcons } from '../de_panel-style.js';
import { PanelInfo } from '../de_panel-info.js';
import { ControlRenderer, ControlType } from '../de_controls.js';
export const HIT = class {
  hitTest(x, y, layout) {
    if (layout.shrunk) {
      const lx = x - this.x, ly = y - this.y;
      if (lx >= 0 && ly >= 0 && lx <= layout.w && ly <= layout.h) {
        if (lx >= layout.w - 18) return { type: 'pin' };    // → pn_hit.md#hittest
        return { type: 'panel' };
      }
      return null;
    }
    if (layout.minimized) {
      if (x >= this.x && x <= this.x + layout.w && y >= this.y && y <= this.y + layout.h) {
        const lx = x - this.x, ly = y - this.y;
        if (lx <= 15 && ly >= layout.h - 15) return { type: 'edit' };
        return { type: 'panel' };
      }
      return null;
    }

    const s       = DEBUG_STATE.style;
    const sc      = DEBUG_STATE.scale * (this.contentScale || 1);
    const lh      = s.lineHeight * sc;
    const px      = s.padX * sc;
    const py      = s.padY * sc;
    const pw      = layout.w;

    const _ic        = headerIcons(pw, sc);
    const minBtnSize = _ic.size;
    const maxBtnX    = _ic.xs.max;
    const pinBtnX    = _ic.xs.pin;
    const minBtnX    = _ic.xs.min;
    const shrBtnX    = _ic.xs.shr;
    const edtBtnX    = _ic.xs.edt;
    const btnY       = _ic.y;
    const lx = x - this.x;
    const ly = y - this.y;

    if (ly >= btnY && ly <= btnY + minBtnSize) {
      if (lx >= maxBtnX && lx <= maxBtnX + minBtnSize) return { type: 'maximize' };
      if (lx >= pinBtnX && lx <= pinBtnX + minBtnSize) return { type: 'pin' };
      if (lx >= minBtnX && lx <= minBtnX + minBtnSize) return { type: 'minimize' };
      if (lx >= shrBtnX && lx <= shrBtnX + minBtnSize) return { type: 'shrink' };
      if (lx >= edtBtnX && lx <= edtBtnX + minBtnSize) return { type: 'edit' };
      if (lx >= _ic.xs.nfo && lx <= _ic.xs.nfo + minBtnSize) return { type: 'info' };
    }

    if (this.infoMode) {
      const ih = PanelInfo.hitTest(this, lx, ly, sc);
      if (ih) return ih;
      return { type: 'panel' };
    }

    const scrollY = layout.scrollOffset ?? 0;
    const tapLX   = x - this.x;
    const tapLY   = y - this.y;
    let lineY = py + lh / 2;
    for (const ln of layout.lines) {
      const linePY = lineY - scrollY;
      if (ln.isSectionHeader) {
        if (tapLX >= px && tapLX <= pw - px &&
            tapLY >= linePY - lh / 2 && tapLY <= linePY + lh / 2) {
          return { type: 'sectionHeader', key: ln.key };
        }
      }
      lineY += lh;
    }

    for (const ctrl of layout.controls) {
      const hit = ControlRenderer.hitTest(ctrl, x - this.x, (y - this.y) + scrollY, ctrl.bounds);
      if (hit) {
        if (ctrl.type === ControlType.BUTTON)       return { type: 'button',   control: ctrl, btnIdx: hit.btnIdx };
        if (ctrl.type === ControlType.WIDE_BUTTON)  return { type: 'button',   control: ctrl, btnIdx: hit.btnIdx };
        if (ctrl.type === ControlType.RESET_BUTTON) return { type: 'button',   control: ctrl, btnIdx: hit.btnIdx };
        if (ctrl.type === ControlType.SLIDER)       return { type: 'slider',   control: ctrl, frac: hit.frac };
        if (ctrl.type === ControlType.KNOB)         return { type: 'knob',     control: ctrl };
        if (ctrl.type === ControlType.DROPDOWN)     return { type: 'dropdown', control: ctrl, hitType: hit.type, idx: hit.idx };
        if (ctrl.type === ControlType.CHECKBOX)     return { type: 'checkbox', control: ctrl };
        if (ctrl.type === ControlType.COLOR_PICKER) return { type: 'color',    control: ctrl, hitType: hit.type, idx: hit.idx };
      }
    }

    if (x >= this.x && x <= this.x + layout.w && y >= this.y && y <= this.y + layout.h) {
      return { type: 'panel' };
    }
    return null;
  }
}.prototype;
