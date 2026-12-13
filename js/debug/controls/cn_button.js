// → cn_button.md#file
// @role: ButtonControl — the ordinary row of small buttons

import { DEBUG_STATE } from '../de_state.js';
import { BTN_W, BTN_H, BTN_GAP, drawRoundedRect } from './cn_metrics.js';
import { accent } from '../de_ink.js';
// → cn_button.md#buttoncontrol
export const ButtonControl = {
  render(ctx, control, x, y, w, h, state) {
    const s = DEBUG_STATE.style;
    const labels      = control.labels || ['✕', '=', '÷'];
    const isAtDefault = control.governor && !control.governor.isManual;

    for (let i = 0; i < 3; i++) {
      const bx        = x + i * (BTN_W + BTN_GAP);
      const isActive  = state.pressIdx === i;
      const isHover   = state.hoverIdx === i;
      const isDefault = isAtDefault && i === 1;   // → cn_button.md#isdefault

      ctx.fillStyle = isActive
        ? accent(0.5)
        : isDefault
          ? accent(0.22)
          : isHover
            ? accent(0.2)
            : 'rgba(255,255,255,0.08)';
      drawRoundedRect(ctx, bx, y, BTN_W, BTN_H, 4);
      ctx.fill();

      ctx.strokeStyle = isActive || isDefault
        ? accent(0.6)
        : 'rgba(255,255,255,0.2)';
      ctx.lineWidth = isDefault ? 1.5 : 1;
      drawRoundedRect(ctx, bx + 0.5, y + 0.5, BTN_W - 1, BTN_H - 1, 4);
      ctx.stroke();

      ctx.fillStyle = isDefault
        ? accent(1)
        : 'rgba(240,245,255,0.85)';
      ctx.font = `11px ${s.font}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i], bx + BTN_W / 2, y + BTN_H / 2);
    }
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by } = bounds;
    for (let i = 0; i < 3; i++) {
      const btnX = bx + i * (BTN_W + BTN_GAP);
      if (x >= btnX && x <= btnX + BTN_W && y >= by && y <= by + BTN_H) {
        return { btnIdx: i };
      }
    }
    return null;
  },

  getBounds(control, x, y) {
    const totalW = 3 * BTN_W + 2 * BTN_GAP;
    return { x, y, w: totalW, h: BTN_H };
  }
};
