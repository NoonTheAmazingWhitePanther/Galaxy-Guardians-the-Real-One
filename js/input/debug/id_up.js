// → id_up.md#file
// @role: the release, and what it commits. A part of InDebug, assembled by the barrel
import { MasterSliderRenderer } from '../../debug/de_master-slider-renderer.js';
import { PanelArrange } from '../../debug/de_panel-arrange.js';
import { PanelSnapGuides } from '../../debug/de_panel-snap-guides.js';
import { DebugRouter } from '../../debug/de_router.js';
import { DEBUG_STATE } from '../../debug/de_state.js';
import { WorkWheel } from '../../debug/de_work-wheel.js';
import { GraphPages } from '../../debug/maps/ma_graph-pages.js';
import { PanelPages } from '../../debug/maps/ma_panel-pages.js';
import { SWIPE_PX } from './id_util.js';
import { knobsUp } from './down/dn_knobs.js';

export const up = {
  handleUp(e) {
    // → id_up.md#knobsface
    // Before the pointerId guard, for the same reason as handleMove: the knob
    // face claims a press without going through the panel surface's pointer
    // bookkeeping, so a release checked against that bookkeeping is a release
    // that never arrives and a tile that stays stuck to the finger.
    if (this._knobMode) return knobsUp(this);

    if (e.pointerId !== this.pointerId) return false;

    // → id_up.md#handleup
    if (this._wheelDown) {
      WorkWheel.onUp();
      this._wheelDown = false;
      this._releaseAll();
      return true;
    }

    if (this._marquee) {
      const m = this._marquee;
      m.armed = false;
      const wasActive = m.active;
      this._marqueeClear();
      if (wasActive) {
        const rect = {
          x: Math.min(m.x0, m.x1), y: Math.min(m.y0, m.y1),
          w: Math.abs(m.x1 - m.x0), h: Math.abs(m.y1 - m.y0)
        };
        DEBUG_STATE.selection = (rect.w > 4 && rect.h > 4)
          ? DebugRouter.selectInRect(rect)
          : null;
      } else {
        const dx = e.clientX - m.scx;
        const dy = e.clientY - m.scy;
        const flick = Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 2;
        const Pages = DebugRouter._statsMode ? GraphPages : PanelPages;
        if (flick && Pages.on && Pages.turn(dx < 0 ? 1 : -1)) {
          this._releaseAll();
          return true;
        }
        DEBUG_STATE.selection = null;
      }
      this._releaseAll();
      return true;
    }

    if (this._globalMasterDragging) {
      MasterSliderRenderer.handlePointerUp(e.clientX, e.clientY);
      this._globalMasterDragging = false;      this._releaseAll();
      return true;
    }

    if (this._panelMasterDragging) {
      if (this._panelMasterKnobIsRatio && this._activePanelMaster) {
        this._activePanelMaster.clearRatioBaseline();
      }
      this._panelMasterDragging = false;
      this._panelMasterKnob = false;
      this._panelMasterKnobIsRatio = false;
      this._activePanelMaster = null;
      this._releaseAll();
      return true;
    }

    if (this.activePanel && !this.isDragging) {
      const pt = this._toPanel(e.clientX, e.clientY);
      const data = this.activePanel.getData();
      const layout = this.activePanel.computeLayout(data);
      this.activePanel.handlePointerUp(pt.x, pt.y, layout);
    }

    if (this._resizingPanel) {
      const p = this._resizingPanel;
      let L = null;
      try { L = p.computeLayout(p.getData?.() ?? {}); } catch (_) {}
      const w = L?.w ?? p.w ?? 120, h = L?.h ?? p.h ?? 56;
      p._lastResize = { fromW: this._resizeStartW, fromH: this._resizeStartH, toW: w, toH: h };
      this._releaseAll();
      try { window._InAims?.syncDebugPanels(); } catch (_) {}
      this._openResizeBlobs(p, w, h);
      return true;
    }

    if (this.isDragging) {
      const dropped = this.activePanel;
      const didMove = this._dragStarted;
      this._releaseAll();

      DEBUG_STATE.dragGuide = null;
      PanelSnapGuides.clear();

      if (dropped && didMove) {
        if (dropped.shrunk) DebugRouter._dockShrunk();
        else PanelArrange.settle(dropped, this._activePanels(), { x: this._grabX, y: this._grabY });
      }

      if (dropped && !didMove && dropped.isGraph) {
        try {
          window.StatsLab?.cycleChart(dropped.rowId);
          dropped._dataDirty = true;
          if (dropped._bake) dropped._bake._sig = '';
        } catch (_) {}
      }
      try { window.GGPrefs?.save?.(); } catch (_) {}

      try { window._InAims?.syncDebugPanels(); } catch (_) {}

      return true;
    }

    this._releaseAll();
    return false;
  }
};
