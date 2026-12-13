// → cn_checkbox.md#file
// @role: CheckboxControl — the only control that reads no DEBUG_STATE

import { CHECKBOX_SIZE } from './cn_metrics.js';
import { accentRgb } from '../de_ink.js';
// → cn_checkbox.md#checkboxcontrol
export const CheckboxControl = {
  render(ctx, control, x, y, w, h, state) {
    // → cn_checkbox.md#render
    const on = (state.value === true || Number(state.value) >= 0.5);
    const cx = x + CHECKBOX_SIZE / 2;
    const cy = y + CHECKBOX_SIZE / 2;
    const r  = CHECKBOX_SIZE / 2 - 2;
    const A  = accentRgb();

    if (on) {
      ctx.beginPath();
      ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${A}, ${state.hover ? 0.30 : 0.18})`;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = on
      ? `rgba(${A}, ${state.hover ? 1 : 0.9})`
      : (state.hover ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.04)');
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = on
      ? `rgba(${A}, 1)`
      : (state.hover ? 'rgba(255,255,255,0.60)' : 'rgba(255,255,255,0.35)');
    ctx.stroke();
    if (on) {
      ctx.beginPath();
      ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fill();
    }
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by } = bounds;
    if (x >= bx && x <= bx + CHECKBOX_SIZE && y >= by && y <= by + CHECKBOX_SIZE) {
      return { hit: true };
    }
    return null;
  },

  getBounds(control, x, y) {
    return { x, y, w: CHECKBOX_SIZE, h: CHECKBOX_SIZE };
  }
};
