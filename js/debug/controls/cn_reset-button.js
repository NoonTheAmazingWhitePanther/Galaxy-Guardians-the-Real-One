// → cn_reset-button.md#file
// @role: ResetButtonControl — the single full-width red button

import { DEBUG_STATE } from '../de_state.js';
import { WIDE_BTN_H } from './cn_wide-button.js';
// → cn_reset-button.md#resetbuttoncontrol
export const ResetButtonControl = {
  render(ctx, control, x, y, w, h, state) {
    const s        = DEBUG_STATE.style;
    const isActive = state.pressIdx === 0;
    const isHover  = state.hoverIdx === 0;
    const baseColor = control.config?.color || 'rgba(255,70,70,0.85)';

    ctx.fillStyle = isActive
      ? baseColor.replace(/[\d.]+\)$/, '0.5)')
      : isHover
        ? baseColor.replace(/[\d.]+\)$/, '0.3)')
        : baseColor.replace(/[\d.]+\)$/, '0.15)');
    ctx.beginPath();
    ctx.roundRect(x, y, w, WIDE_BTN_H, 5);
    ctx.fill();

    ctx.strokeStyle = baseColor;
    ctx.lineWidth   = isActive ? 1.5 : 1;
    ctx.beginPath();
    ctx.roundRect(x + 0.5, y + 0.5, w - 1, WIDE_BTN_H - 1, 5);
    ctx.stroke();

    ctx.fillStyle    = baseColor;
    ctx.font         = `bold 10px ${s.font}`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(control.config?.text || 'Reset', x + w / 2, y + WIDE_BTN_H / 2);
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by, w: bw } = bounds;
    if (x >= bx && x <= bx + bw && y >= by && y <= by + WIDE_BTN_H) {
      return { btnIdx: 0 };
    }
    return null;
  },

  getBounds(control, x, y, w) {
    return { x, y, w, h: WIDE_BTN_H };
  }
};
