// → dg_shell.md#file
// @role: the panel shell — renderPanel, the pinned title line, and the chrome. Everything that draws the box the data sits in

import { DEBUG_STATE } from '../../debug/de_state.js';
import { PanelMasterSlider } from '../../debug/de_panel-master.js';
import { SelectionPanelExtras } from '../../debug/de_selection-panel-extras.js';
import { makeCanvas } from './dg_util.js';
import { accent } from '../../debug/de_ink.js';
export const SHELL = {
  drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h + r);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  renderPanel(ctx, panel, data) {
    if (!panel.visible) return;

    const s          = DEBUG_STATE.style;
    const sc         = DEBUG_STATE.scale * (panel.contentScale || 1);    // → dg_shell.md#sc
    const layout     = panel.computeLayout(data);
    const pw         = Math.floor(layout.w);
    const ph         = Math.floor(layout.h);
    const { minimized } = layout;

    // → dg_shell.md#renderpanel
    if (layout.shrunk) {
      const x = panel.x, y = panel.y;
      ctx.save();
      ctx.fillStyle = 'rgba(8,8,18,0.85)';
      ctx.strokeStyle = panel.pinned ? 'rgba(255,200,80,0.55)' : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x, y, pw, ph, 5);
      ctx.fill(); ctx.stroke();
      ctx.font = `${Math.max(7, Math.round(ph * 0.45))}px ${s.font}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = accent(0.9);
      const title = (panel.title || panel.id).slice(0, 12);
      ctx.fillText(title, x + 6, y + ph / 2);
      ctx.fillStyle = 'rgba(240,245,255,0.75)';
      let val = '';
      try { val = String(panel.summaryValue ?? ''); } catch (_) {}
      ctx.fillText(val.slice(0, 8), x + 6 + ctx.measureText(title).width + 8, y + ph / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = panel.pinned ? 'rgba(255,200,80,1)' : 'rgba(240,245,255,0.4)';
      ctx.fillText('📌', x + pw - 10, y + ph / 2);
      ctx.restore();
      panel.w = pw; panel.h = ph;
      return;
    }

    const dpr = DEBUG_STATE.dpr || 1;
    const vz  = DEBUG_STATE.viewZoom || 1;
    const chromeCanvas = panel._chromeCanvas;
    const chromeDirty  = panel._chromeDirty
      || !chromeCanvas
      || panel._chromeCachedW   !== pw
      || panel._chromeCachedH   !== ph
      || panel._chromeCachedDpr !== dpr
      || panel._chromeCachedVz  !== vz;

    if (chromeDirty) {
      const scale = dpr * vz;
      const cw = Math.max(1, Math.ceil(pw * scale));
      const ch = Math.max(1, Math.ceil(ph * scale));
      const c = makeCanvas(cw, ch);
      this._drawChrome(c, panel, pw, ph, sc, s, minimized, scale);
      panel._chromeCanvas    = c;
      panel._chromeCachedW   = pw;
      panel._chromeCachedH   = ph;
      panel._chromeCachedDpr = dpr;
      panel._chromeCachedVz  = vz;
      panel._chromeDirty     = false;
    }

    ctx.drawImage(panel._chromeCanvas, panel.x, panel.y, pw, ph);

    if (panel.pinned) {
      this._drawPinnedTitleLine(ctx, panel, pw, s.radius * sc);
    }

    if (panel.id === 'selection') {
      SelectionPanelExtras.draw(ctx, panel, ctx.canvas, pw, ph);
    }

    if (minimized) {
      PanelMasterSlider.render(ctx, panel, panel.x, panel.y, pw, ph, minimized);
      ctx.fillStyle = 'rgba(240,245,255,0.5)';
      ctx.font = `9px ${s.font}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
      ctx.fillText('🖌', panel.x + 3, panel.y + ph - 2);
      return;
    }

    const scrollNow = layout.scrollOffset ?? 0;
    const dataDirty = panel._dataDirty
      || !panel._dataCanvas
      || panel._dataCachedW      !== pw
      || panel._dataCachedH      !== ph
      || panel._dataCachedDpr    !== dpr
      || panel._dataCachedVz     !== vz
      || panel._dataCachedScroll !== scrollNow;

    if (dataDirty) {
      const scale = dpr * vz;
      const cw = Math.max(1, Math.ceil(pw * scale));
      const chh = Math.max(1, Math.ceil(ph * scale));
      let c = panel._dataCanvas;
      if (!c || c.width !== cw || c.height !== chh) {
        c = makeCanvas(cw, chh);
      } else {
        c.getContext('2d').clearRect(0, 0, cw, chh);
      }
      const cctx = c.getContext('2d');
      cctx.save();
      cctx.scale(scale, scale);
      this._drawData(cctx, panel, data, layout, pw, ph, sc, s);
      cctx.restore();
      panel._dataCanvas       = c;
      panel._dataCachedW      = pw;
      panel._dataCachedH      = ph;
      panel._dataCachedDpr    = dpr;
      panel._dataCachedVz     = vz;
      panel._dataCachedScroll = scrollNow;
      panel._dataDirty        = false;
    }
    ctx.drawImage(panel._dataCanvas, panel.x, panel.y, pw, ph);

    PanelMasterSlider.render(ctx, panel, panel.x, panel.y, pw, ph, minimized);

    panel.w = pw;
    panel.h = ph;
  },

  // → dg_shell.md#shell
  _drawPinnedTitleLine(ctx, panel, pw, radius) {
    const y  = panel.y + 1.5;
    const x0 = panel.x + radius, x1 = panel.x + pw - radius;
    if (x1 <= x0) return;

    // → dg_shell.md#drawpinnedtitleline
    const t = (Math.sin(performance.now() / 1200) + 1) / 2;    // → dg_shell.md#t
    const GOLD = [255, 200, 80], WHITE = [240, 245, 255];
    const lerp3 = (f) => [0, 1, 2].map(i => Math.round(GOLD[i] + (WHITE[i] - GOLD[i]) * f));
    const rgbA = lerp3(t), rgbB = lerp3(1 - t);

    ctx.save();
    ctx.lineCap = 'round';
    for (const [[r, g, b], dy, a] of [[rgbA, -0.75, 0.95], [rgbB, 0.75, 0.85]]) {
      const grad = ctx.createLinearGradient(x0, 0, x1, 0);
      grad.addColorStop(0,    `rgba(${r},${g},${b},0)`);
      grad.addColorStop(0.12, `rgba(${r},${g},${b},${a})`);
      grad.addColorStop(0.88, `rgba(${r},${g},${b},${a})`);
      grad.addColorStop(1,    `rgba(${r},${g},${b},0)`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1;
      ctx.shadowColor = `rgba(${r},${g},${b},0.6)`;
      ctx.shadowBlur = 2.5;
      ctx.beginPath();
      ctx.moveTo(x0, y + dy);
      ctx.lineTo(x1, y + dy);
      ctx.stroke();
    }
    ctx.restore();
  },

  _drawChrome(canvas, panel, pw, ph, sc, s, minimized, scale = 1) {
    const ctx    = canvas.getContext('2d');
    ctx.scale(scale, scale);
    const radius = s.radius * sc;

    ctx.clearRect(0, 0, pw, ph);

    // → dg_shell.md#drawchrome
    const bgFill = panel.config?.background ?? s.bg;
    ctx.save();
    ctx.shadowColor   = s.shadowColor;
    ctx.shadowBlur    = s.shadowBlur * sc;
    ctx.shadowOffsetY = s.shadowOffsetY * sc;
    ctx.fillStyle     = bgFill;
    ctx.beginPath();
    ctx.roundRect(0, 0, pw, ph, radius);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = s.border;
    ctx.lineWidth   = 1;
    ctx.beginPath();
    ctx.roundRect(0.5, 0.5, pw - 1, ph - 1, radius);
    ctx.stroke();

    if (panel.pinned && !(window._DebugRouter && window._DebugRouter.masterEnabled)) {
      ctx.strokeStyle = 'rgba(255,200,80,0.33)';
      ctx.lineWidth   = 2;
      ctx.beginPath();
      ctx.roundRect(1, 1, pw - 2, ph - 2, 6);
      ctx.stroke();
    }

    if (!minimized) {
      ctx.fillStyle = 'rgba(255,255,255,0.04)';
      ctx.beginPath();
      ctx.roundRect(1, 1, pw - 2, Math.max(28, Math.round(28 * sc * 0.75)), [radius, radius, 0, 0]);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(pw / 2 + i * 5, 14, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

    }
    const gripSize = 12;
    const gripX    = pw - gripSize - 2;
    const gripY    = ph - gripSize - 2;
    ctx.fillStyle  = 'rgba(240,245,255,0.25)';
    ctx.font       = `${gripSize}px ${s.font}`;
    ctx.textAlign  = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('⊿', pw - 2, ph - 2);
  },
};
