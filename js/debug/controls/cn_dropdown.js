// → cn_dropdown.md#file
// @role: DropdownControl — the largest of the eight, and the one that opens over its neighbours

import { DEBUG_STATE } from '../de_state.js';
import { DROPDOWN_H, DROPDOWN_ITEM_H, drawRoundedRect } from './cn_metrics.js';
import { accent } from '../de_ink.js';
// → cn_dropdown.md#dropdowncontrol
export const DropdownControl = {
  render(ctx, control, x, y, w, h, state) {
    const s = DEBUG_STATE.style;
    const options = control.options || [];
    const currentValue = state.value;
    const currentLabel = this._getLabel(options, currentValue);

    ctx.fillStyle = state.open
      ? accent(0.2)
      : state.hover
        ? 'rgba(255,255,255,0.12)'
        : 'rgba(255,255,255,0.08)';
    drawRoundedRect(ctx, x, y, w, DROPDOWN_H, 4);
    ctx.fill();

    ctx.strokeStyle = state.open
      ? accent(0.6)
      : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 0.5, y + 0.5, w - 1, DROPDOWN_H - 1, 4);
    ctx.stroke();

    ctx.fillStyle = 'rgba(240,245,255,0.85)';
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(currentLabel, x + 6, y + DROPDOWN_H / 2);

    ctx.fillStyle = 'rgba(240,245,255,0.6)';
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'right';
    ctx.fillText(state.open ? '▲' : '▼', x + w - 6, y + DROPDOWN_H / 2);

    if (state.open && options.length > 0) {
      const listY = y + DROPDOWN_H + 2;      const listH = options.length * DROPDOWN_ITEM_H;

      ctx.fillStyle = 'rgba(20, 20, 40, 0.95)';
      drawRoundedRect(ctx, x, listY, w, listH, 4);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, x + 0.5, listY + 0.5, w - 1, listH - 1, 4);
      ctx.stroke();

      for (let i = 0; i < options.length; i++) {
        const opt = options[i];
        const optY = listY + i * DROPDOWN_ITEM_H;
        const isHover = state.hoverIdx === i;
        const isSelected = this._getValue(opt) === currentValue;

        if (isHover) {
          ctx.fillStyle = accent(0.2);
          ctx.fillRect(x + 2, optY, w - 4, DROPDOWN_ITEM_H);
        }

        ctx.fillStyle = isSelected
          ? accent(0.9)
          : 'rgba(240,245,255,0.85)';
        ctx.font = `10px ${s.font}`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(this._getLabel(options, this._getValue(opt)), x + 6, optY + DROPDOWN_ITEM_H / 2);
      }
    }
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by, w: bw } = bounds;
    const options = control.options || [];

    if (x >= bx && x <= bx + bw && y >= by && y <= by + DROPDOWN_H) {
      return { type: 'button' };
    }

    if (bounds._state?.open && options.length > 0) {
      const listY = by + DROPDOWN_H + 2;
      for (let i = 0; i < options.length; i++) {
        const optY = listY + i * DROPDOWN_ITEM_H;
        if (x >= bx && x <= bx + bw && y >= optY && y <= optY + DROPDOWN_ITEM_H) {
          return { type: 'option', idx: i };
        }
      }
    }
    return null;
  },

  getBounds(control, x, y, w) {
    const options = control.options || [];
    const openH = options.length * DROPDOWN_ITEM_H + 2;
    return { x, y, w, h: DROPDOWN_H + openH };
  },

  _getLabel(options, value) {
    const opt = options.find(o => this._getValue(o) === value);
    if (!opt) return String(value ?? '—');
    return typeof opt === 'object' ? (opt.label ?? String(opt.value)) : String(opt);
  },

  _getValue(opt) {
    return typeof opt === 'object' ? opt.value : opt;
  }
};
