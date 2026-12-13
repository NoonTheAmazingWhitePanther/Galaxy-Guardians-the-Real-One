// → id_move.md#file
// @role: the drag itself. A part of InDebug, assembled by the barrel
import { resolveDynamicMax, resolveVariable } from '../../core/co_governor.js';
import { MasterSliderRenderer } from '../../debug/de_master-slider-renderer.js';
import { PanelArrange } from '../../debug/de_panel-arrange.js';
import { PanelMasterSlider } from '../../debug/de_panel-master.js';
import { PanelSnapGuides } from '../../debug/de_panel-snap-guides.js';
import { DebugRouter } from '../../debug/de_router.js';
import { DEBUG_STATE } from '../../debug/de_state.js';
import { WorkWheel } from '../../debug/de_work-wheel.js';
import { MARQUEE_SLOP } from './id_util.js';
import { knobsMove } from './down/dn_knobs.js';

export const move = {
  handleMove(e) {
    // → id_move.md#handlemove
    // The knob face claimed this pointer at down, so it owns the drag. The
    // pointerId guard below belongs to the panel surface and would reject a
    // press this face already accepted.
    if (this._knobMode) return knobsMove(this, e);

    if (this._wheelDown) {
      const wdpr = DEBUG_STATE.dpr || 1;
      if (!WorkWheel._in(WorkWheel._gearBox, e.clientX * wdpr, e.clientY * wdpr)) {
        WorkWheel.onUp();
      }
      return true;
    }

    if (e.pointerId !== this.pointerId) return false;

    if (this._marquee) {
      const m = this._marquee;
      if (!m.active) {
        if (Math.hypot(e.clientX - m.scx, e.clientY - m.scy) > MARQUEE_SLOP) {
          if (m.timer) { clearTimeout(m.timer); m.timer = null; }
          return true;
        }
        return true;
      }
      const pt = this._toPanel(e.clientX, e.clientY);
      m.x1 = pt.x; m.y1 = pt.y;
      DEBUG_STATE.marquee = { active: true, x0: m.x0, y0: m.y0, x1: m.x1, y1: m.y1 };
      e.preventDefault();
      return true;
    }

    if (!DebugRouter.masterEnabled) {
      const hasTuning = this._scrollingPanel?.pinned
        || this._activePanelMaster?.pinned
        || this.activePanel?.pinned
        || this._resizingPanel?.pinned
        || this._panelMasterDragging;
      if (!hasTuning) {
        this._releaseAll();
        return false;
      }
    }

    const pt = this._toPanel(e.clientX, e.clientY);
    const x = pt.x;
    const y = pt.y;

    if (this._resizingPanel) {
      const panel = this._resizingPanel;
      const MIN_W = panel.minimized && !panel._minVertical ? 88 : 52;
      const MIN_H = panel.minimized && panel._minVertical ? 109 : 52;
      const newW  = Math.max(MIN_W, this._resizeStartW + (x - this._resizeStartX));
      const newH  = Math.max(MIN_H, this._resizeStartH + (y - this._resizeStartY));
      if (panel.minimized) {
        panel._userMinW = newW;
        panel._userMinH = newH;
        const f = Math.max(newW / Math.max(1, this._resizeStartW),
                           newH / Math.max(1, this._resizeStartH));
        panel.contentScale = Math.max(0.5, Math.min(3, (this._resizeStartCS || 1) * f));
      } else {
        panel._userW = newW;
        panel._userH = newH;
      }
      panel._chromeDirty = true;
      e.preventDefault();
      return true;
    }

    if (this._scrollingPanel) {
      const dy = this._scrollStartY - y;
      this._scrollingPanel._scrollOffset = Math.max(0, this._scrollStartOff + dy);
      return true;
    }

    if (this._globalMasterDragging) {
      MasterSliderRenderer.handlePointerMove(e.clientX, e.clientY);
      e.preventDefault();
      return true;
    }

    if (this._panelMasterDragging && this._activePanelMaster) {
      const panel = this._activePanelMaster;

      if (this._panelMasterKnob) {
        if (this._panelMasterKnobDynMax) {
          this._panelMasterKnobMax = resolveDynamicMax(
            { dynamicMaxFromBase: true, dynamicMaxSource: this._panelMasterKnobDynSource },
            this._panelMasterKnobMax
          );
        }
        const range = this._panelMasterKnobMax - this._panelMasterKnobMin;
        const dy    = this._panelMasterKnobStartY - y;
        const delta = (dy / 150) * range;
        let next    = this._panelMasterKnobStartValue + delta;
        next = Math.max(this._panelMasterKnobMin, Math.min(this._panelMasterKnobMax, next));
        if (this._panelMasterKnobInteger) next = Math.round(next);

        if (this._panelMasterKnobIsRatio) {
          panel.applyRatioScale(next);
          panel.panelMasterValue = next;
        } else if (this._panelMasterKnobIsVar && this._panelMasterKnobVar) {
          this._panelMasterKnobVar.set(next);
        } else {
          panel.panelMasterValue = next;
        }
      } else {
        const data   = panel.getData();
        const layout = panel.computeLayout(data);
        const masterHit = PanelMasterSlider.hitTest(
          panel, x, y,
          panel.x, panel.y,
          layout.w, layout.h,
          panel.minimized
        );
        if (masterHit?.type === 'slider') {
          if (masterHit.isBound) {
            const kCfg = panel.config?.minimizedKnob;
            const boundVar = resolveVariable(kCfg.variable);
            boundVar?.set(masterHit.value);
            panel.panelMasterValue = masterHit.value / resolveDynamicMax(kCfg, 2);
          } else {
            panel.panelMasterValue = masterHit.value;
          }
        }
      }

      e.preventDefault();
      return true;
    }

    if (this._selDragging) {
      const dx = x - this._selDragging.sx;
      const dy = y - this._selDragging.sy;
      for (const r of this._selDragging.panels) {
        r.p.x = r.x + dx;
        r.p.y = r.y + dy;
      }
      e.preventDefault();
      return true;
    }
    if (this._selScaling) {
      const S = this._selScaling;
      const d = Math.max(40, Math.hypot(x - S.ox, y - S.oy));
      const f = Math.max(0.4, Math.min(3, d / S.d0));
      for (const r of S.panels) {
        r.p.x = S.ox + (r.x - S.ox) * f;
        r.p.y = S.oy + (r.y - S.oy) * f;
        r.p.contentScale = Math.max(0.5, Math.min(3, r.cs * f));
        r.p._chromeDirty = true;
      }
      e.preventDefault();
      return true;
    }

    if (this.isDragging && this.activePanel) {
      const dx = x - this.startX;
      const dy = y - this.startY;

      if (!this._dragStarted && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        this._dragStarted = true;
      }

      if (this._dragStarted) {
        this.activePanel.x = this.startPanelX + dx;
        this.activePanel.y = this.startPanelY + dy;
        PanelSnapGuides.invalidate();
        if (this.activePanel.shrunk && dy < -30) {
          this.activePanel.shrunk = false;
          this.activePanel.minimized = true;
          this.activePanel._chromeDirty = true;
        }
        PanelArrange.sample(x - this._prevMoveX, y - this._prevMoveY);
        this._prevMoveX = x;
        this._prevMoveY = y;
        e.preventDefault();
        return true;
      }
    }

    if (this.activePanel) {
      const data = this.activePanel.getData();
      const layout = this.activePanel.computeLayout(data);
      const consumed = this.activePanel.handlePointerMove(x, y, layout);
      if (consumed) {
        e.preventDefault();
        return true;
      }
    }

    return false;
  },

  // → id_move.md#move
};
