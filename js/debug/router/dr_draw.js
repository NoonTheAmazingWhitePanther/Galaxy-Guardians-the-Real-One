// → dr_draw.md#file
// @role: drawing the panels and the stats surfaces — 257 lines, the largest part and the only one that paints
import { DebugRenderer } from '../../rendering/re_debug-renderer.js';
import { PanelSnapGuides } from '../de_panel-snap-guides.js';
import { PanelTrail } from '../de_panel-trail.js';
import { StatCharts } from '../de_stat-charts.js';
import { DEBUG_STATE } from '../de_state.js';
import { StatsLab } from '../de_stats-lab.js';
import { KnobPage } from '../knob-master/km_page.js';
import { LightTuningLayer } from '../../ui/light_tuning_layer.js';
import { Stats } from '../de_stats.js';
import { GraphPages } from '../maps/ma_graph-pages.js';
import { accent } from '../de_ink.js';
import { openReadScope, closeReadScope } from '../../core/co_governor.js';

export const draw = {
  drawAll(ctx) {
    if (!this.masterEnabled || !this._initialized) return;

    // → dr_draw.md#read-scope
    // ONE SCOPE PER PAINT. Every binding resolved between here and the finally
    // shares one reading of each intermediate object, so a getter bound by 18
    // rows runs once instead of 18 times.
    //
    // finally, ALWAYS. A scope left open by a throw would memoise across paints
    // and freeze every panel on stale numbers — the failure would look like the
    // engine had stopped rather than like a cache bug, which is the worst kind.
    openReadScope();
    try { this._drawAllInner(ctx); } finally { closeReadScope(); }
  },

  _drawAllInner(ctx) {

    // → dr_draw.md#drawall

    if (this._consoleMode) return;
    if (this._guiEditMode) return;

    // → dr_draw.md#knobface
    // The knob page owns the whole surface, like stats. It paints its own
    // background, so nothing beneath it is drawn and nothing beneath it costs.
    if (this._knobsMode) { this._drawKnobSurface(ctx); return; }

    if (this._statsMode) { this._drawStatsSurface(ctx); return; }

    const vz = DEBUG_STATE.viewZoom || 1;
    const px = DEBUG_STATE.viewPanX || 0;
    const py = DEBUG_STATE.viewPanY || 0;

    if (PanelTrail.on) {
      PanelTrail.draw(ctx, this.panels.filter(p => !p._ported), (p) => p._cachedData ?? {});
    } else {
      ctx.save();
      if (px || py) ctx.translate(px, py);
      if (vz !== 1) ctx.scale(vz, vz);
      for (const panel of this.panels) {
        if (!panel.visible) continue;
        if (panel._ported) continue;
        DebugRenderer.renderPanel(ctx, panel, panel._cachedData ?? {});
      }
      ctx.restore();
    }

    ctx.save();
    if (px || py) ctx.translate(px, py);
    if (vz !== 1) ctx.scale(vz, vz);

    if (DEBUG_STATE.dragGuide) {
      const dpr = DEBUG_STATE.dpr || 1;
      const guideImg = PanelSnapGuides.getImage(
        DEBUG_STATE.dragGuide.panel,
        ctx.canvas.width, ctx.canvas.height,
        px, py, vz, dpr
      );
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(guideImg, 0, 0);
      ctx.restore();
    }

    const _ants = (x, y, w, h) => {
      ctx.save();
      ctx.fillStyle = accent(0.08);
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = accent(0.85);
      ctx.lineWidth = 1.5 / vz;
      ctx.setLineDash([6 / vz, 4 / vz]);
      ctx.lineDashOffset = -((performance.now() / 40) % 10) / vz;    // → dr_draw.md#ants
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    };

    const mq = DEBUG_STATE.marquee;
    if (mq?.active) {
      _ants(Math.min(mq.x0, mq.x1), Math.min(mq.y0, mq.y1),
            Math.abs(mq.x1 - mq.x0), Math.abs(mq.y1 - mq.y0));
    }

    const sb = this.selectionBBox();
    if (sb) {
      const PAD = 4;
      _ants(sb.x - PAD, sb.y - PAD, sb.w + PAD * 2, sb.h + PAD * 2);
      const band = this.selectionBand(sb);
      ctx.save();
      ctx.fillStyle = 'rgba(8,8,18,0.82)';
      ctx.strokeStyle = accent(0.35);
      ctx.lineWidth = 1 / vz;
      ctx.beginPath();
      ctx.roundRect(band.x, band.y, band.w, band.h, 5 / vz);
      ctx.fill(); ctx.stroke();
      ctx.font = `bold ${11 / vz}px ${DEBUG_STATE.style.font}`;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = accent(0.95);
      ctx.fillText('SELECTION BOX', band.x + 8 / vz, band.y + band.h / 2);

      const icons = this._selectionIcons(sb);
      ctx.font = `${10 / vz}px ${DEBUG_STATE.style.font}`;
      ctx.textAlign = 'center';
      for (const ic of icons) {
        ctx.fillStyle = 'rgba(20,24,36,0.9)';
        ctx.beginPath();
        ctx.roundRect(ic.x, ic.y, ic.s, ic.s, 3 / vz);
        ctx.fill();
        ctx.fillStyle = accent(0.9);
        ctx.fillText(ic.glyph, ic.x + ic.s / 2, ic.y + ic.s / 2);
      }
      const gr = this.selectionGrip(sb);
      ctx.fillStyle = accent(0.6);
      ctx.font = `${14 / vz}px ${DEBUG_STATE.style.font}`;
      ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
      ctx.fillText('⊿', gr.x + gr.w, gr.y + gr.h);
      ctx.restore();
    }
    ctx.restore();

    DebugRenderer.renderMasterSlider(ctx, this.panels);
  },

  // → dr_draw.md#draw

  _statGraphs: {
    rendering: [
      { key: 'fps',     label: 'RENDER FPS', color: 'rgba(120,220,255,0.9)', fmt: (v) => Math.round(v) },
      { key: 'frameMs', label: 'FRAME MS',   color: 'rgba(255,200,120,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'renderMs', label: 'DRAW ms',   color: 'rgba(200,160,255,0.9)', fmt: (v) => v.toFixed(1) },
    ],
    physics: [
      { key: 'springMs', label: 'SPRING ms',    color: 'rgba(160,255,180,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'collMs',   label: 'COLLISION ms', color: 'rgba(255,140,120,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'gravMs',   label: 'GRAVITY ms',   color: 'rgba(120,200,255,0.9)', fmt: (v) => v.toFixed(1) },
    ],
    cycles: [
      { key: 'cacheMs',  label: 'FUTURECACHE pump ms', color: 'rgba(255,180,120,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'queopsMs', label: 'QUEOPS ms',           color: 'rgba(160,220,255,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'frameMs',  label: 'FRAME ms (total)',    color: 'rgba(255,200,120,0.9)', fmt: (v) => v.toFixed(1) },
    ],
    updates: [
      { key: 'gravFieldMs', label: 'GRAV GRID ms', color: 'rgba(120,200,255,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'physicsMs',   label: 'PHYSICS ms',   color: 'rgba(160,255,180,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'snapshotMs',  label: 'SNAPSHOT ms',  color: 'rgba(255,180,120,0.9)', fmt: (v) => v.toFixed(1) },
      { key: 'dormMs',      label: 'DORMANCY ms',  color: 'rgba(200,160,255,0.9)', fmt: (v) => v.toFixed(1) },
    ],
  },

  /* → dr_draw.md#knobsurface
   * KnobPage lays out and paints in the same pass, so the layout call is not
   * optional and not cacheable — see km_page.md#layout, where two passes that
   * agree today are the bug. The tuning layer draws AFTER, on top, because a
   * pinned tile must stay reachable while the page it was pinned from is open. */
  _drawKnobSurface(ctx) {
    ctx.save();
    // → dr_draw.md#knobidentity
    // IDENTITY TRANSFORM, like the stats surface. The page hit-tests in the
    // same canvas pixels it paints in (km_page.md#layout — layout and hit are
    // one pass), so any transform here would have to be applied in reverse in
    // js/input/debug/down/dn_knobs.js, and the two would be a second producer
    // of one geometry. dn_knobs multiplies by dpr and nothing else, because
    // there is nothing else to undo.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const w = ctx.canvas.width, h = ctx.canvas.height;
    KnobPage.layout(w);
    KnobPage.draw(ctx, w, h);
    LightTuningLayer.draw(ctx, w, h);
    ctx.restore();
  },

  _drawStatsSurface(ctx) {
    const dpr = DEBUG_STATE.dpr || 1;
    ctx.save();
    // → dr_draw.md#drawstatssurface
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    const W = ctx.canvas.width;
    const pad = 14 * dpr;
    const w = Math.min(W - pad * 2, 340 * dpr);    // → dr_draw.md#w
    const x = pad, y = 96 * dpr;
    const defs = this._statGraphs[GraphPages.pageId] || [];
    const headH = 28 * dpr, rowH = 58 * dpr;

    if (GraphPages.pageId === 'user') {
      this._drawUserStats(ctx, dpr);
      return;
    }

    const h = headH + Math.max(1, defs.length) * rowH;

    ctx.fillStyle = 'rgba(10,16,28,0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(120,180,255,0.25)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeRect(x, y, w, h);

    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(150,210,255,0.95)';
    ctx.font = `${12 * dpr}px system-ui, sans-serif`;
    ctx.fillText(`STATISTICS · ${GraphPages.pageName} ${GraphPages.pageNum}  ‹ swipe ›`, x + 8 * dpr, y + 7 * dpr);

    if (!defs.length) {
      ctx.fillStyle = 'rgba(180,200,225,0.6)';
      ctx.font = `${11 * dpr}px system-ui, sans-serif`;
      ctx.fillText('— no graphs on this page yet —', x + 8 * dpr, y + headH + 6 * dpr);
      ctx.restore();
      return;
    }

    let ry = y + headH;
    for (const d of defs) {
      const s = Stats.summary(d.key);
      const series = Stats.series(d.key);
      ctx.fillStyle = 'rgba(205,222,245,0.92)';
      ctx.font = `${10 * dpr}px system-ui, sans-serif`;
      ctx.fillText(`${d.label}  now ${d.fmt(s.cur)}  avg ${d.fmt(s.avg)}  min ${d.fmt(s.min)}  max ${d.fmt(s.max)}`,
                   x + 8 * dpr, ry + 4 * dpr);
      const gx = x + 8 * dpr, gy = ry + 18 * dpr, gw = w - 16 * dpr, gh = rowH - 26 * dpr;
      ctx.strokeStyle = 'rgba(120,180,255,0.15)';
      ctx.strokeRect(gx, gy, gw, gh);
      Stats.drawSparkline(ctx, gx, gy, gw, gh, series, { color: d.color, lineWidth: Math.max(1, 1.4 * dpr) });
      ry += rowH;
    }
    ctx.restore();
  },

  _drawUserStats(ctx, dpr) {
    const W = ctx.canvas.width;
    const pad = 14 * dpr;
    const w = Math.min(W - pad * 2, 340 * dpr);
    const x = pad, y = 96 * dpr;
    const headH = 28 * dpr, rowH = 58 * dpr;

    const rows = (window.StatsLab?.readAll?.() || []);
    const h = headH + Math.max(1, rows.length) * rowH;

    ctx.fillStyle = 'rgba(10,16,28,0.85)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(160,200,255,0.30)';
    ctx.lineWidth = Math.max(1, dpr);
    ctx.strokeRect(x, y, w, h);

    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(170,220,255,0.95)';
    ctx.font = `${12 * dpr}px system-ui, sans-serif`;
    ctx.fillText(`STATISTICS · USER  ‹ swipe ›   ✚ long-press a cell`, x + 8 * dpr, y + 7 * dpr);

    if (!rows.length) {
      ctx.fillStyle = 'rgba(180,200,225,0.6)';
      ctx.font = `${11 * dpr}px system-ui, sans-serif`;
      ctx.fillText('— no readings yet · StatsLab.addRow() or the editor —', x + 8 * dpr, y + headH + 6 * dpr);
      ctx.restore();
      return;
    }

    const fmt = (v) => {
      if (!Number.isFinite(v)) return '—';
      const a = Math.abs(v);
      if (a >= 1000) return Math.round(v).toString();
      if (a >= 10)   return v.toFixed(1);
      if (a >= 1)    return v.toFixed(2);
      return v.toFixed(3);
    };

    let ry = y + headH;
    for (const r of rows) {
      const grp = r.groupLabel ? `  [${r.groupLabel}]` : '';
      const glyph = { line: '\u2668', columns: '\u2588', rows: '\u25ac', pie: '\u25d5' }[r.chartType || 'line'] || '';
      ctx.fillStyle = 'rgba(210,228,250,0.95)';
      ctx.font = `${10 * dpr}px system-ui, sans-serif`;
      ctx.fillText(`${glyph} ${r.name}${grp}`, x + 8 * dpr, ry + 3 * dpr);
      // → dr_draw.md#drawuserstats
      ctx.textAlign = 'right';
      ctx.fillStyle = r.color || 'rgba(150,220,255,0.95)';
      ctx.font = `${13 * dpr}px system-ui, sans-serif`;
      ctx.fillText(fmt(r.value), x + w - 10 * dpr, ry + 2 * dpr);
      ctx.textAlign = 'left';
      const gx = x + 8 * dpr, gy = ry + 20 * dpr, gw = w - 16 * dpr, gh = rowH - 28 * dpr;
      ctx.strokeStyle = 'rgba(120,180,255,0.12)';
      ctx.strokeRect(gx, gy, gw, gh);
      StatCharts.draw(r.chartType || 'line', ctx, gx, gy, gw, gh, r, { lineWidth: Math.max(1, 1.3 * dpr) });
      ry += rowH;
    }
    ctx.restore();
  },

};
