// → dg_data.md#file
// @role: _drawData — 227 lines, the only member that knows about controls, stat charts and baked graph atlases

import { ControlRenderer } from '../../debug/de_controls.js';
import { headerIcons } from '../../debug/de_panel-style.js';
import { PanelInfo } from '../../debug/de_panel-info.js';
import { StatCharts } from '../../debug/de_stat-charts.js';
import { GraphBake } from '../../debug/de_graph-bake.js';
import { _fitStr } from './dg_util.js';
import { accent } from '../../debug/de_ink.js';
export const DATA = {
  _drawData(ctx, panel, data, layout, pw, ph, sc, s) {
    // → dg_data.md#drawdata
    if (panel.isGraph) {
      const gd = panel.graphData;
      const pad = 6 * sc;
      const titleFs = Math.round(s.fontSize * sc * 1.05);
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.font = `bold ${titleFs}px ${s.font}`;
      ctx.fillStyle = 'rgba(200,224,252,0.95)';
      const grp = gd.groupLabel ? `  [${gd.groupLabel}]` : '';
      ctx.fillText(_fitStr(ctx, (gd.name || '') + grp, pw - pad * 2), pad, pad);
      const v = gd.value;
      const num = !Number.isFinite(v) ? '—'
        : Math.abs(v) >= 100 ? Math.round(v).toString()
        : Math.abs(v) >= 1 ? v.toFixed(1) : v.toFixed(2);
      ctx.textAlign = 'right';
      ctx.fillStyle = gd.color || 'rgba(150,220,255,0.95)';
      ctx.fillText(num, pw - pad, pad);
      ctx.textAlign = 'left';
      const cy = pad + titleFs + 4 * sc;
      const cw = pw - pad * 2;
      const ch = ph - cy - pad;
      if (cw > 4 && ch > 4) {
        const bake = GraphBake.ensure(panel, (bctx, bw, bh, t) => {
          const s2 = gd.series || [];
          // → dg_data.md#bake
          const win = Math.max(2, Math.floor(s2.length * 0.6)) || 2;
          const start = Math.floor((s2.length - win) * t);
          const slice = s2.length > win ? s2.slice(start, start + win) : s2;
          StatCharts.draw(gd.chartType || 'line', bctx, 0, 0, bw, bh,
                          { ...gd, series: slice }, { lineWidth: Math.max(1, 1.3) });
        });
        if (bake) {
          if (!bake.play(ctx, pad, cy, cw, ch)) bake.drawVeil(ctx, pad, cy, cw, ch);
        } else {
          StatCharts.draw(gd.chartType || 'line', ctx, pad, cy, cw, ch, gd,
                          { lineWidth: Math.max(1, 1.3 * sc) });
        }
      }
      return;
    }

    if (layout.infoMode) {
      const bandFs = Math.round(s.fontSize * sc * 1.25);
      ctx.font = `bold ${bandFs}px ${s.font}`;
      ctx.fillStyle = accent(0.95);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(panel.title || panel.id, s.padX * sc, (s.padY + s.lineHeight / 2) * sc);
      PanelInfo.drawPage(ctx, panel, pw, ph, sc, s);
      return;
    }
    const { lines, controls } = layout;
    const fontSize   = s.fontSize * sc;
    const padX       = s.padX * sc;
    const padY       = s.padY * sc;
    const lineHeight = s.lineHeight * sc;
    const scrollOff  = layout.scrollOffset ?? 0;

    ctx.textBaseline = 'middle';

    const _fit = (txt, maxW) => {
      if (!txt) return '';
      if (ctx.measureText(txt).width <= maxW) return txt;
      let lo = 0, hi = txt.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (ctx.measureText(txt.slice(0, mid) + '…').width <= maxW) lo = mid; else hi = mid - 1;
      }
      return lo > 0 ? txt.slice(0, lo) + '…' : '…';
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(padX, padY, pw - padX * 2, ph - padY);
    ctx.clip();
    ctx.translate(0, -scrollOff);

    const icons = headerIcons(pw, sc);
    let ly = padY + lineHeight / 2;
    for (const ln of lines) {
      const fs = ln.small ? fontSize - 1 : fontSize;
      if (ln.isTitleBand) {
        const bandFs = Math.round(fontSize * 1.25);
        ctx.font      = `bold ${bandFs}px ${s.font}`;
        ctx.fillStyle = ln.color || s.accent;
        ctx.textAlign = 'left';
        const titleMaxW = icons.xs.edt - padX - icons.gap;    // → dg_data.md#titlemaxw
        ctx.fillText(_fit(ln.label || '', Math.max(20, titleMaxW)), padX, ly);
        ctx.strokeStyle = accent(0.22);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padX, ly + lineHeight / 2 - 1);
        ctx.lineTo(pw - padX, ly + lineHeight / 2 - 1);
        ctx.stroke();
      } else if (ln.isSectionHeader) {
        const arrow = ln.collapsed ? '▶' : '▼';
        ctx.font      = `bold ${fs}px ${s.font}`;
        ctx.fillStyle = accent(0.7);
        ctx.textAlign = 'left';
        let right = '';
        let rightColor = 'rgba(240,245,255,0.5)';
        if (ln.headerValue) { right = ln.headerValue; rightColor = ln.headerColor || rightColor; }
        else if (ln.collapsed && ln.total !== null && ln.total !== undefined) right = String(ln.total);
        const rightW = right ? ctx.measureText(right).width : 0;
        ctx.fillText(_fit(`${arrow} ${ln.label}`, pw - padX * 2 - rightW - 8), padX, ly);
        if (right) {
          ctx.textAlign = 'right';
          ctx.fillStyle = rightColor;
          ctx.fillText(right, pw - padX, ly);
        }
      } else {
        ctx.font      = `${ln.bold ? 'bold ' : ''}${fs}px ${s.font}`;
        ctx.fillStyle = ln.color || s.textDim;
        const val = ln.value || '';
        const valW = val ? Math.min(ctx.measureText(val).width, pw - padX * 2) : 0;
        ctx.textAlign = 'right';
        if (val) ctx.fillText(_fit(val, pw - padX * 2), pw - padX, ly);
        ctx.textAlign = 'left';
        if (ln.label) ctx.fillText(_fit(ln.label, pw - padX * 2 - valW - 6), padX, ly);
      }
      ly += lineHeight;
    }

    for (const ctrl of controls) {
      const { bounds, state } = ctrl;
      ControlRenderer.render(ctx, ctrl, bounds.x, bounds.y, bounds.w, bounds.h, state);
    }

    ctx.restore();

    if (layout.scrollable && layout.totalContentH > 0) {
      const trackH   = ph - padY * 2;
      const progress = Math.min(1, scrollOff / Math.max(1, layout.totalContentH - ph));
      const dotH     = Math.max(6, trackH * (ph / layout.totalContentH));
      const dotY     = padY + progress * (trackH - dotH);   // → dg_data.md#doty

      ctx.fillStyle  = accent(0.35);
      ctx.beginPath();
      ctx.roundRect(2, padY, 2, trackH, 1);
      ctx.fill();
      ctx.fillStyle  = accent(0.8);
      ctx.beginPath();
      ctx.roundRect(2, dotY, 2, dotH, 1);
      ctx.fill();
    }

    const _ic        = headerIcons(pw, sc);
    const minBtnSize = _ic.size;
    const minBtnY    = _ic.y;
    const maxBtnX    = _ic.xs.max;
    const pinBtnX    = _ic.xs.pin;
    const minBtnX    = _ic.xs.min;
    const shrBtnX    = _ic.xs.shr;
    const edtBtnX    = _ic.xs.edt;
    const _icFont    = Math.max(10, Math.round(minBtnSize * 0.62));

    const _iconBtn = (bx, glyph, color) => {
      ctx.fillStyle = 'rgba(20,24,36,0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, minBtnY, minBtnSize, minBtnSize, Math.round(minBtnSize * 0.2));
      ctx.fill();
      ctx.fillStyle = color;
      ctx.font = `${_icFont}px ${s.font}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(glyph, bx + minBtnSize / 2, minBtnY + minBtnSize / 2);
    };
    _iconBtn(edtBtnX, '🖌', 'rgba(240,245,255,0.7)');
    _iconBtn(shrBtnX, '⤓',  'rgba(240,245,255,0.7)');
    _iconBtn(_ic.xs.nfo, 'ℹ', panel.infoMode ? accent(1) : 'rgba(240,245,255,0.7)');

    if (window._DebugRouter?.masterEnabled) {
      ctx.fillStyle    = panel.pinned ? 'rgba(255,200,80,1)' : 'rgba(240,245,255,0.45)';
      ctx.font         = `${_icFont}px ${s.font}`;
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📌', pinBtnX + minBtnSize / 2, minBtnY + minBtnSize / 2);
    }

    ctx.fillStyle = 'rgba(20,24,36,0.85)';
    ctx.beginPath();
    ctx.roundRect(minBtnX, minBtnY, minBtnSize, minBtnSize, Math.round(minBtnSize * 0.2));
    ctx.fill();
    ctx.fillStyle    = 'rgba(240,245,255,0.85)';
    ctx.font         = `${_icFont}px ${s.font}`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▼', minBtnX + minBtnSize / 2, minBtnY + minBtnSize / 2);

    ctx.fillStyle = 'rgba(20,24,36,0.85)';
    ctx.beginPath();
    ctx.roundRect(maxBtnX, minBtnY, minBtnSize, minBtnSize, Math.round(minBtnSize * 0.2));
    ctx.fill();
    ctx.fillStyle    = accent(0.85);
    ctx.font         = `${_icFont}px ${s.font}`;
    ctx.textAlign    = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⛶', maxBtnX + minBtnSize / 2, minBtnY + minBtnSize / 2);
  },
};
