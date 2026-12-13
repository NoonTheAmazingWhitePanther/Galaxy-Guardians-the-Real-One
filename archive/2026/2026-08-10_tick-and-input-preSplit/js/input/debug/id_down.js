// → id_down.md#file
// @role: the press — what was hit, and what gesture that starts. 436 lines, past the 400 gate and the largest part of the input surface
import { resolveDynamicMax, resolveVariable } from '../../core/co_governor.js';
import { MasterSliderRenderer } from '../../debug/de_master-slider-renderer.js';
import { PanelArrange } from '../../debug/de_panel-arrange.js';
import { PanelInfo } from '../../debug/de_panel-info.js';
import { PanelMasterSlider } from '../../debug/de_panel-master.js';
import { PanelSnapGuides } from '../../debug/de_panel-snap-guides.js';
import { DebugRouter } from '../../debug/de_router.js';
import { SatBlobs } from '../../debug/de_sat-blobs.js';
import { SelectionPanelExtras } from '../../debug/de_selection-panel-extras.js';
import { DEBUG_STATE } from '../../debug/de_state.js';
import { WorkWheel } from '../../debug/de_work-wheel.js';
import { TuningLayer } from '../../tuning/tu_tuning-layer.js';
import { InputState } from '../in_input.js';
import { SelectionTool } from '../in_selection-tool.js';
import { MARQUEE_HOLD_MS } from './id_util.js';

export const down = {
  handleDown(e) {
    // → id_down.md#handledown
    if (!DebugRouter.masterEnabled && TuningLayer._panels.length === 0) {
      return false;
    }

    if (DebugRouter.masterEnabled) {
      const wdpr = DEBUG_STATE.dpr || 1;
      if (WorkWheel.onDown(e.clientX * wdpr, e.clientY * wdpr)) {
        this._wheelDown = true;
        this.pointerId = e.pointerId;
        try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
        e.preventDefault();
        return true;
      }
    }

    const masterActive = MasterSliderRenderer.isActive();
    if (masterActive && MasterSliderRenderer.handlePointerDown(e.clientX, e.clientY)) {
      this._globalMasterDragging = true;
      this.pointerId = e.pointerId;
      try {
        if (this._canvas) this._canvas.setPointerCapture(this.pointerId);
      } catch (_) {}
      e.preventDefault();
      e.stopImmediatePropagation();
      return true;
    }

    const pt = this._toPanel(e.clientX, e.clientY);
    const x = pt.x;
    const y = pt.y;

    if (DEBUG_STATE.selection && DebugRouter.masterEnabled && !DebugRouter._consoleMode) {
      const sb = DebugRouter.selectionBBox();
      if (sb) {
        for (const ic of DebugRouter._selectionIcons(sb)) {
          if (x >= ic.x && x <= ic.x + ic.s && y >= ic.y && y <= ic.y + ic.s) {
            DebugRouter.selectionAction(ic.act);
            e.preventDefault();
            return true;
          }
        }
        const gr = DebugRouter.selectionGrip(sb);
        if (x >= gr.x && x <= gr.x + gr.w && y >= gr.y && y <= gr.y + gr.h) {
          this._selScaling = {
            ox: sb.x, oy: sb.y, d0: Math.max(60, Math.hypot(sb.w, sb.h)),
            panels: DebugRouter.selectedPanels().map(p => ({
              p, x: p.x, y: p.y, cs: p.contentScale || 1 })),
          };
          this.pointerId = e.pointerId;
          try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
          e.preventDefault(); e.stopImmediatePropagation();
          return true;
        }
        const band = DebugRouter.selectionBand(sb);
        if (x >= band.x && x <= band.x + band.w && y >= band.y && y <= band.y + band.h) {
          this._selDragging = {
            sx: x, sy: y,
            panels: DebugRouter.selectedPanels().map(p => ({ p, x: p.x, y: p.y })),
          };
          this.pointerId = e.pointerId;
          try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
          e.preventDefault(); e.stopImmediatePropagation();
          return true;
        }
      }
    }

    for (const panel of this._activePanels()) {
      if (!panel.visible) continue;

      const data = panel.getData();
      const layout = panel.computeLayout(data);
      const pw = layout.w;
      const ph = layout.h;

      if (panel.id === 'selection') {
        const exHit = SelectionPanelExtras.hitTest(panel, x, y, pw, ph);
        if (exHit === 'eye') {
          SelectionPanelExtras.toggleEye();
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
        if (exHit === 'fit') {
          SelectionPanelExtras.fit();
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
        if (exHit && exHit !== 'drag') {
          SelectionPanelExtras.toggleDirection(exHit);
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
        if (exHit === 'drag') {
          this.activePanel = panel;
          this.pointerId = e.pointerId;
          this.isDragging = true;
          this._dragStarted = false;
          this.startX = x;
          this.startY = y;
          this.startPanelX = panel.x;
          this.startPanelY = panel.y;
          this._grabX = x - panel.x;
          this._grabY = y - panel.y;
          this._prevMoveX = x;
          this._prevMoveY = y;
          PanelArrange.cancel(panel);
          PanelArrange.clearTraj();
          PanelSnapGuides.rebuild(this._activePanels(), panel, window.innerWidth || 1920, window.innerHeight || 1080);
          DEBUG_STATE.dragGuide = { panel };
          try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
      }

      const GRIP  = 36;
      const gripX = panel.x + pw - GRIP;
      const gripY = panel.y + ph - GRIP;

      if (x >= gripX && x <= gripX + GRIP && y >= gripY && y <= gripY + GRIP) {
        this._resizingPanel = panel;
        this._resizeStartX  = x;
        this._resizeStartY  = y;
        this._resizeStartW  = pw;
        this._resizeStartH  = ph;
        this._resizeStartCS = panel.contentScale || 1;
        this.pointerId = e.pointerId;
        try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      const masterHit = PanelMasterSlider.hitTest(
        panel, x, y,
        panel.x, panel.y,
        layout.w, layout.h,
        panel.minimized
      );

      if (masterHit) {
        if (masterHit.type === 'minimize') {
          panel.toggleMinimize();
          try { window._InAims?.syncDebugPanels(); } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        } else if (masterHit.type === 'pin') {
          panel.togglePin();
          try { window._InAims?.syncDebugPanels(); } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        } else if (masterHit.type === 'orientToggle') {
          panel.toggleMinOrientation();
          try { window._InAims?.syncDebugPanels(); } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        } else if (masterHit.type === 'slider') {
          if (masterHit.isBound) {
            const kCfg = panel.config?.minimizedKnob;
            const boundVar = resolveVariable(kCfg.variable);
            boundVar?.set(masterHit.value);
            panel.panelMasterValue = masterHit.value / resolveDynamicMax(kCfg, 2);
          } else {
            panel.panelMasterValue = masterHit.value;
          }
          this._panelMasterDragging = true;
          this._panelMasterKnob = false;
          this._activePanelMaster = panel;
          this.pointerId = e.pointerId;
          try {
            if (this._canvas) this._canvas.setPointerCapture(this.pointerId);
          } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        } else if (masterHit.type === 'mixChannel') {
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        } else if (masterHit.type === 'knob') {
          const kCfg = panel.config?.minimizedKnob;
          this._panelMasterDragging    = true;
          this._panelMasterKnob        = true;
          this._panelMasterKnobStartY  = y;
          this._panelMasterKnobIsVar   = !!kCfg && !kCfg.ratioVars;
          this._panelMasterKnobIsRatio = !!kCfg?.ratioVars || !!masterHit.ratio;

          if (this._panelMasterKnobIsRatio) {
            panel.captureRatioBaseline();
            this._panelMasterKnobMin        = kCfg?.min ?? 0.1;
            this._panelMasterKnobMax        = kCfg?.max ?? 3.0;
            this._panelMasterKnobStartValue = 1.0;
          } else if (kCfg) {
            this._panelMasterKnobVar        = resolveVariable(kCfg.variable);
            this._panelMasterKnobMin        = kCfg.min  ?? 0;
            this._panelMasterKnobDynMax     = !!kCfg.dynamicMaxFromBase;
            this._panelMasterKnobDynSource  = kCfg.dynamicMaxSource || 'render';
            this._panelMasterKnobMax        = resolveDynamicMax(kCfg, 10);
            this._panelMasterKnobStep       = kCfg.step ?? 1;
            this._panelMasterKnobInteger    = !!kCfg.integer;
            this._panelMasterKnobStartValue = this._panelMasterKnobVar?.get() ?? 0;
          } else {
            this._panelMasterKnobStartValue = panel.panelMasterValue ?? 1.0;
            this._panelMasterKnobMin        = 0;
            this._panelMasterKnobMax        = 2;
          }
          this._activePanelMaster = panel;
          this.pointerId = e.pointerId;
          try {
            if (this._canvas) this._canvas.setPointerCapture(this.pointerId);
          } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
      }

      const hit = panel.hitTest(x, y, layout);

      if (!hit) continue;

      if (hit.type === 'minimize' || (hit.type === 'button' && hit.control?.config?.__minimize__)) {
        panel.toggleMinimize();
        try { window._InAims?.syncDebugPanels(); } catch (_) {}
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'pin') {
        panel.togglePin();
        try { window._InAims?.syncDebugPanels(); } catch (_) {}
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'info') {
        PanelInfo.toggle(panel);
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'infoCopy' || hit.type === 'infoFontDown' || hit.type === 'infoFontUp') {
        if (hit.type === 'infoCopy') PanelInfo.copy(panel);
        else PanelInfo.fontDelta(hit.type === 'infoFontUp' ? 1 : -1,
                                 window._DebugRouter?.panels || []);
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'maximize') {
        DebugRouter.maximizePanel(panel);
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'edit') {
        const w = panel.w || 120, h = panel.h || 56;
        panel._lastResize = panel._lastResize || { fromW: w, fromH: h, toW: w, toH: h };
        this._openResizeBlobs(panel, w, h);
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'shrink') {
        DebugRouter.shrinkToBar(panel);
        try { window.GGPrefs?.save?.(); } catch (_) {}
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'sectionHeader') {
        panel.toggleSection(hit.key);
        panel._chromeDirty = true;
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }

      if (hit.type === 'button' || hit.type === 'slider' || hit.type === 'knob' ||
          hit.type === 'dropdown' || hit.type === 'checkbox' || hit.type === 'color') {
        const consumed = panel.handlePointerDown(x, y, layout);
        if (consumed) {
          this.activePanel = panel;
          this.pointerId = e.pointerId;
          try {
            if (this._canvas) this._canvas.setPointerCapture(this.pointerId);
          } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }
      }

      if (hit.type === 'panel') {
        const TITLE_BAR_H = 28;   // → id_down.md#title-bar-h

        const inTitleBar = panel.minimized || panel.isGraph || (y - panel.y) <= TITLE_BAR_H;

        if (inTitleBar) {
          this.activePanel = panel;
          this.pointerId = e.pointerId;
          this.isDragging = true;
          this._dragStarted = false;
          this.startX = x;
          this.startY = y;
          this.startPanelX = panel.x;
          this.startPanelY = panel.y;
          this._grabX = x - panel.x;
          this._grabY = y - panel.y;
          this._prevMoveX = x;
          this._prevMoveY = y;
          PanelArrange.cancel(panel);
          PanelArrange.clearTraj();
          PanelSnapGuides.rebuild(this._activePanels(), panel, window.innerWidth || 1920, window.innerHeight || 1080);
          DEBUG_STATE.dragGuide = { panel };
          try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
          e.preventDefault();
          e.stopImmediatePropagation();
          return true;
        }

        this._scrollingPanel  = panel;
        this._scrollStartY    = y;
        this._scrollStartOff  = panel._scrollOffset;
        this.pointerId = e.pointerId;
        try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
        e.preventDefault();
        e.stopImmediatePropagation();
        return true;
      }
    }

    if (DebugRouter.masterEnabled && !DebugRouter._consoleMode && !SelectionTool.active &&
        (e.button === 0 || e.button === undefined) && !InputState.panLocked &&
        (!window._InAims?.enabled || e._isAimShim)) {
      const pt = this._toPanel(e.clientX, e.clientY);
      const m = {
        armed: true, active: false,
        scx: e.clientX, scy: e.clientY,          // → id_down.md#m
        x0: pt.x, y0: pt.y, x1: pt.x, y1: pt.y,
        timer: null
      };
      m.timer = setTimeout(() => {
        if (this._marquee !== m || !m.armed) return;
        if (!DebugRouter.masterEnabled || DebugRouter._consoleMode || DebugRouter._statsMode) { this._marqueeClear(); return; }
        m.active = true;
        DEBUG_STATE.marquee = { active: true, x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 };
      }, MARQUEE_HOLD_MS);
      this._marquee = m;
      this.pointerId = e.pointerId;
      try { if (this._canvas) this._canvas.setPointerCapture(this.pointerId); } catch (_) {}
      e.preventDefault();
      return true;
    }

    return false;
  },

  _marqueeClear() {
    const m = this._marquee;
    if (m?.timer) { clearTimeout(m.timer); m.timer = null; }
    this._marquee = null;
    DEBUG_STATE.marquee = null;
  },

  // → id_down.md#down

  _openResizeBlobs(p, w, h) {
    const sync = () => { try { window._InAims?.syncDebugPanels(); } catch (_) {} };
    SatBlobs.open(p, w, h, [
      {
        glyph: '⤢', title: 'Equal Scale content to the new size',
        onTap: (panel) => {
          const r = panel._lastResize;
          if (!r) return;
          const wr = r.toW / Math.max(1, r.fromW);
          const hr = r.toH / Math.max(1, r.fromH);
          const ratio = panel.keepTuningRatio ? Math.sqrt(wr * hr) : wr;
          panel.contentScale = Math.min(2.5, Math.max(0.4, (panel.contentScale || 1) * ratio));
          panel._chromeDirty = true;
          sync();
        }
      },
      {
        glyph: '∝', title: 'Keep other tuning ratio / free',
        toggle: () => p.keepTuningRatio,
        onTap: (panel) => { panel.keepTuningRatio = !panel.keepTuningRatio; }
      },
      {
        glyph: '↺', title: 'Reset size + content scale',
        onTap: (panel) => {
          panel.contentScale = 1;
          if (panel.minimized) { panel._userMinW = null; panel._userMinH = null; }
          else                 { panel._userW    = null; panel._userH    = null; }
          panel._chromeDirty = true;
          sync();
        }
      },
    ]);
  },

};
