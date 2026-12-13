// → cn_color.md#file
// @role: ColorPickerControl — swatch plus palette grid

import { DEBUG_STATE } from '../de_state.js';
import { COLOR_SWATCH_W, COLOR_SWATCH_H, COLOR_PALETTE_COLS, COLOR_PALETTE_ITEM_SIZE, drawRoundedRect } from './cn_metrics.js';
import { accent } from '../de_ink.js';
// → cn_color.md#colorpickercontrol
export const ColorPickerControl = {
  render(ctx, control, x, y, w, h, state) {
    const s = DEBUG_STATE.style;
    const currentColor = state.value || '#ffffff';
    const palette = control.palette || this._defaultPalette();

    ctx.fillStyle = currentColor;
    drawRoundedRect(ctx, x, y, COLOR_SWATCH_W, COLOR_SWATCH_H, 3);
    ctx.fill();

    ctx.strokeStyle = state.hover || state.open
      ? accent(0.6)
      : 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x + 0.5, y + 0.5, COLOR_SWATCH_W - 1, COLOR_SWATCH_H - 1, 3);
    ctx.stroke();

    ctx.fillStyle = 'rgba(240,245,255,0.85)';
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(currentColor, x + COLOR_SWATCH_W + 6, y + COLOR_SWATCH_H / 2);

    if (state.open && palette.length > 0) {
      const paletteY = y + COLOR_SWATCH_H + 4;
      const cols = COLOR_PALETTE_COLS;
      const rows = Math.ceil(palette.length / cols);
      const paletteW = cols * COLOR_PALETTE_ITEM_SIZE;
      const paletteH = rows * COLOR_PALETTE_ITEM_SIZE;

      ctx.fillStyle = 'rgba(20, 20, 40, 0.95)';
      drawRoundedRect(ctx, x, paletteY, paletteW + 4, paletteH + 4, 4);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 1;
      drawRoundedRect(ctx, x + 0.5, paletteY + 0.5, paletteW + 3, paletteH + 3, 4);
      ctx.stroke();

      for (let i = 0; i < palette.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const sx = x + 2 + col * COLOR_PALETTE_ITEM_SIZE;
        const sy = paletteY + 2 + row * COLOR_PALETTE_ITEM_SIZE;
        const isHover = state.hoverIdx === i;

        ctx.fillStyle = palette[i];
        ctx.fillRect(sx, sy, COLOR_PALETTE_ITEM_SIZE - 1, COLOR_PALETTE_ITEM_SIZE - 1);
        if (isHover) {
          ctx.strokeStyle = 'rgba(255,255,255,0.8)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx, sy, COLOR_PALETTE_ITEM_SIZE - 1, COLOR_PALETTE_ITEM_SIZE - 1);
        }
      }
    }
  },

  hitTest(control, x, y, bounds) {
    const { x: bx, y: by } = bounds;
    const palette = control.palette || this._defaultPalette();

    if (x >= bx && x <= bx + COLOR_SWATCH_W && y >= by && y <= by + COLOR_SWATCH_H) {
      return { type: 'swatch' };
    }

    if (bounds._state?.open && palette.length > 0) {
      const paletteY = by + COLOR_SWATCH_H + 4;
      const cols = COLOR_PALETTE_COLS;
      for (let i = 0; i < palette.length; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const sx = bx + 2 + col * COLOR_PALETTE_ITEM_SIZE;
        const sy = paletteY + 2 + row * COLOR_PALETTE_ITEM_SIZE;
        if (x >= sx && x <= sx + COLOR_PALETTE_ITEM_SIZE - 1 &&
            y >= sy && y <= sy + COLOR_PALETTE_ITEM_SIZE - 1) {
          return { type: 'color', idx: i };
        }
      }
    }

    return null;
  },

  getBounds(control, x, y) {
    const palette = control.palette || this._defaultPalette();
    const cols = COLOR_PALETTE_COLS;
    const rows = Math.ceil(palette.length / cols);
    const paletteH = rows * COLOR_PALETTE_ITEM_SIZE + 4;
    return { x, y, w: COLOR_SWATCH_W + 80, h: COLOR_SWATCH_H + paletteH };
  },

  _defaultPalette() {
    return [
      '#ff0000', '#ff8000', '#ffff00', '#80ff00', '#00ff00', '#00ff80',
      '#00ffff', '#0080ff', '#0000ff', '#8000ff', '#ff00ff', '#ff0080',
      '#ffffff', '#cccccc', '#888888', '#444444', '#000000', '#804020'
    ];
  }};
