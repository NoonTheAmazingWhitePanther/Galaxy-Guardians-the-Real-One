// → se_draw.md#file
// @role: draw and its two helpers — 113 lines, the only members that paint, plus the ticker text and the zoom range they read

import { SelectionVitals } from '../de_selection-vitals.js';
import { SelectionTool } from '../../input/in_selection-tool.js';
import { CameraModule } from '../../camera/ca_camera.js';
import { DEBUG_STATE } from '../de_state.js';
import { ZOOM_MIN, EYE_SIZE } from './se_metrics.js';
import { accent } from '../de_ink.js';
export const DRAW = {
  _tickerText() {
    const v = SelectionVitals;
    if (v.count === 0) return 'NOTHING SELECTED     ';
    return `${v.label}   MASS ${v.mass}   RADIUS ${v.radius}   HEAT ${v.heatPct}   ` +
           `SPEED ${v.speed}   SUN DIST ${v.sunDist}   SUN INCL. ${v.sunTag}     `;
  },

  // → se_draw.md#draw
  _zoomRange(boxW) {
    const rect = this._selectionWorldRect();
    if (!rect) return { min: ZOOM_MIN, max: ZOOM_MIN };
    const worldDiameter = Math.max(rect.x1 - rect.x0, rect.y1 - rect.y0, 1);
    const screenDiameter = worldDiameter * (CameraModule.cam.zoom || 1);
    // → se_draw.md#zoomrange
    const max = Math.max(ZOOM_MIN, boxW / Math.max(1, screenDiameter));
    return { min: ZOOM_MIN, max };
  },

  draw(ctx, panel, sourceCanvas, w, h) {
    const { box, ticker, eye, controls } = this.layout(panel, w, h);
    const s = DEBUG_STATE.style;

    if (box) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(box.x, box.y, box.w, box.h, 8);
      ctx.clip();
      ctx.fillStyle = 'rgba(8,8,18,0.85)';
      ctx.fillRect(box.x, box.y, box.w, box.h);

      const wx0 = SelectionVitals.worldX, wy0 = SelectionVitals.worldY;
      if (wx0 != null && wy0 != null && sourceCanvas) {
        const wx = wx0 + this.offsetX, wy = wy0 + this.offsetY;
        const screen = CameraModule.worldToScreen(wx, wy);
        const dpr = DEBUG_STATE.dpr || window.devicePixelRatio || 1;

        const { min, max } = this._zoomRange(box.w);
        const zoomFactor = min + (max - min) * this.zoomT;

        const sourceSize = box.w / zoomFactor;
        const srcCx = screen.x * dpr, srcCy = screen.y * dpr;
        const srcHalf = (sourceSize / 2) * dpr;
        try {
          ctx.drawImage(
            sourceCanvas,
            srcCx - srcHalf, srcCy - srcHalf, srcHalf * 2, srcHalf * 2,
            box.x, box.y, box.w, box.h
          );
        } catch (_) {  }

        // → se_draw.md#draw
        const centroidScreen = CameraModule.worldToScreen(wx0, wy0);
        const cxBox = box.x + box.w / 2 + (centroidScreen.x - screen.x) * zoomFactor;
        const cyBox = box.y + box.h / 2 + (centroidScreen.y - screen.y) * zoomFactor;
        ctx.strokeStyle = SelectionTool.sunIncluded ? 'rgba(255,200,80,0.9)' : accent(0.9);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cxBox, cyBox, 6, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(240,245,255,0.35)';
        ctx.font = `10px ${s.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('no selection', box.x + box.w / 2, box.y + box.h / 2);
      }

      if (controls) this._drawControls(ctx, controls);
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.25)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, 8);
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ticker.x, ticker.y, ticker.w, ticker.h, 5);
    ctx.clip();
    ctx.fillStyle = 'rgba(8,8,18,0.85)';
    ctx.fillRect(ticker.x, ticker.y, ticker.w, ticker.h);

    const text = this._tickerText();
    ctx.font = `10px ${s.font}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = accent(0.9);
    const textW = Math.max(1, ctx.measureText(text).width + 40);
    const scroll = (performance.now() / 30) % textW;
    let tx = ticker.x - scroll;
    while (tx < ticker.x + ticker.w) {
      ctx.fillText(text, tx, ticker.y + ticker.h / 2 + 0.5);
      tx += textW;
    }
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(ticker.x + 0.5, ticker.y + 0.5, ticker.w - 1, ticker.h - 1, 5);
    ctx.stroke();

    this._drawButton(ctx, eye, false, (color) => {
      ctx.fillStyle = color;
      ctx.font = `${Math.round(EYE_SIZE * 0.6)}px ${s.font}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(this.eyeOn ? '\u{1F441}' : '\u{1F648}', eye.x + eye.w / 2, eye.y + eye.h / 2 + 0.5);
    });
  },

  _drawButton(ctx, r, on, drawGlyph) {
    const DIM = 'rgba(255,255,255,0.30)';
    const LIT = 'rgba(140,210,255,0.95)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 4);
    ctx.fillStyle = on ? 'rgba(140,210,255,0.30)' : 'rgba(8,8,18,0.65)';
    ctx.fill();
    ctx.strokeStyle = on ? LIT : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    drawGlyph(on ? LIT : DIM);
  },

  _drawControls(ctx, controls) {
    const running = this._running;

    const arrow = (r, dir, on) => {
      this._drawButton(ctx, r, on, (color) => {
        ctx.fillStyle = color;
        const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
        const s = 6;    // → se_draw.md#s
        ctx.beginPath();
        if (dir === 'up')    { ctx.moveTo(cx, cy - s); ctx.lineTo(cx - s, cy + s); ctx.lineTo(cx + s, cy + s); }
        if (dir === 'down')  { ctx.moveTo(cx, cy + s); ctx.lineTo(cx - s, cy - s); ctx.lineTo(cx + s, cy - s); }
        if (dir === 'left')  { ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s, cy - s); ctx.lineTo(cx + s, cy + s); }
        if (dir === 'right') { ctx.moveTo(cx + s, cy); ctx.lineTo(cx - s, cy - s); ctx.lineTo(cx - s, cy + s); }
        ctx.closePath();
        ctx.fill();
      });
    };
    arrow(controls.up,    'up',    running.up);
    arrow(controls.down,  'down',  running.down);
    arrow(controls.left,  'left',  running.left);
    arrow(controls.right, 'right', running.right);

    const zoomBtn = (r, glyph, on, fontSize) => {
      this._drawButton(ctx, r, on, (color) => {
        ctx.fillStyle = color;
        ctx.font = `bold ${fontSize}px ${DEBUG_STATE.style.font}`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(glyph, r.x + r.w / 2, r.y + r.h / 2 + 0.5);
      });
    };
    zoomBtn(controls.zoomOut, '\u2212', running.zoomOut, 13);    // → se_draw.md#drawcontrols
    zoomBtn(controls.zoomIn,  '+',      running.zoomIn,  13);
    zoomBtn(controls.fit,     'FIT',    false,             8);
  }
};
