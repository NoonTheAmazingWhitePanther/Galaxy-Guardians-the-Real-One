// → cn_wide-button.md#file
// @role: WideButtonControl — full-width buttons, with their own height and gap

import { DEBUG_STATE } from '../de_state.js';
import { accent } from '../de_ink.js';
// → cn_wide-button.md#wide-btn-h
const WIDE_BTN_H   = 24;
const WIDE_BTN_GAP = 5;

export const WideButtonControl = {
  render(ctx, control, x, y, w, h, state) {
    const s       = DEBUG_STATE.style;
    const buttons = control.config?.buttons || [];
    const count   = buttons.length;
    if (count === 0) return;

    const btnW = (w - (count - 1) * WIDE_BTN_GAP) / count;

    for (let i = 0; i < count; i++) {
      const bx       = x + i * (btnW + WIDE_BTN_GAP);
      const btn      = buttons[i];
      const isActive = state.pressIdx === i;
      const isHover  = state.hoverIdx === i;
      const isSel    = state.selectedIdx === i;

      ctx.fillStyle = isActive
        ? accent(0.6)
        : isSel
          ? accent(0.3)
          : isHover
            ? 'rgba(255,255,255,0.15)'
            : 'rgba(255,255,255,0.07)';
      ctx.beginPath();
      ctx.roundRect(bx, y, btnW, WIDE_BTN_H, 5);
      ctx.fill();

      ctx.strokeStyle = isSel
        ? accent(0.8)
        : isActive
          ? accent(0.5)
          : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = isSel ? 1.5 : 1;
      ctx.beginPath();
      ctx.roundRect(bx + 0.5, y + 0.5, btnW - 1, WIDE_BTN_H - 1, 5);
      ctx.stroke();

      ctx.fillStyle = isSel
        ? accent(1)
        : 'rgba(240,245,255,0.85)';
      ctx.font      = `bold 10px ${s.font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label || String(i), bx + btnW / 2, y + WIDE_BTN_H / 2);
    }
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by, w: bw } = bounds;
    const buttons = control.config?.buttons || [];
    const count   = buttons.length;
    if (count === 0) return null;
    const btnW = (bw - (count - 1) * WIDE_BTN_GAP) / count;

    for (let i = 0; i < count; i++) {
      const btnX = bx + i * (btnW + WIDE_BTN_GAP);
      if (x >= btnX && x <= btnX + btnW && y >= by && y <= by + WIDE_BTN_H) {
        return { btnIdx: i };
      }
    }
    return null;
  },

  getBounds(control, x, y, w) {
    return { x, y, w, h: WIDE_BTN_H };
  }
};

export { WIDE_BTN_H };
