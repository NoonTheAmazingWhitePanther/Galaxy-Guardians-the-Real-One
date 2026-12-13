// → id_state.md#file
// @role: every pointer, drag and resize field the gesture machine holds. A part of InDebug, assembled by the barrel
import { DebugRouter } from '../../debug/de_router.js';
import { DEBUG_STATE } from '../../debug/de_state.js';
import { TuningLayer } from '../../tuning/tu_tuning-layer.js';

export const state = {
  _canvas: null,

  // → id_state.md#state

  _toPanel(cx, cy) {
    const R = DebugRouter;
    if (R.masterEnabled && R._consoleMode) return { x: cx, y: cy };
    const vz = DEBUG_STATE.viewZoom || 1;
    return {
      x: (cx - (DEBUG_STATE.viewPanX || 0)) / vz,
      y: (cy - (DEBUG_STATE.viewPanY || 0)) / vz
    };
  },

  isDragging: false,

  _scrollingPanel:  null,

  _scrollStartY:    0,

  _scrollStartOff:  0,

  _resizingPanel:   null,

  _resizeStartX:    0,

  _resizeStartY:    0,

  _resizeStartW:    0,

  _resizeStartH:    0,

  _resizeStartCS:   1,

  activePanel: null,

  pointerId: null,

  startX: 0,

  startY: 0,

  startPanelX: 0,

  startPanelY: 0,

  _dragStarted: false,

  _grabX: 0,

  _grabY: 0,

  _prevMoveX: 0,

  _prevMoveY: 0,

  _globalMasterDragging: false,

  _panelMasterDragging: false,

  _panelMasterKnob: false,

  _panelMasterKnobStartY: 0,

  _panelMasterKnobStartValue: 0,

  _activePanelMaster: null,

  init(canvas) {
    this._canvas = canvas;

    canvas.addEventListener('lostpointercapture', () => {
      this._releaseAll();
    });

    // → id_state.md#init
    canvas.addEventListener('wheel', (e) => {
      this._handleWheel(e);
    }, { passive: true });
  },

  _activePanels() {
    const debugPanels  = DebugRouter.masterEnabled ? DebugRouter.panels : [];
    const tuningPanels = TuningLayer._panels.filter(p => !debugPanels.includes(p));
    return [...debugPanels, ...tuningPanels];
  },

  _handleWheel(e) {
    const x = e.offsetX;
    const y = e.offsetY;
    for (const panel of this._activePanels()) {
      if (!panel.visible || panel.minimized) continue;
      if (x >= panel.x && x <= panel.x + panel.w &&
          y >= panel.y && y <= panel.y + panel.h) {
        panel.scroll(e.deltaY * 0.5);
        return;
      }
    }
  },

  _releaseAll() {
    try {
      if (this._canvas && this.pointerId != null) {
        this._canvas.releasePointerCapture(this.pointerId);
      }
    } catch (_) {}

    this.isDragging = false;
    this.activePanel = null;
    this.pointerId = null;
    this.startX = 0;
    this.startY = 0;
    this.startPanelX = 0;
    this.startPanelY = 0;
    this._dragStarted = false;

    this._globalMasterDragging = false;
    this._panelMasterDragging = false;
    this._panelMasterKnob = false;
    this._activePanelMaster = null;
    this._scrollingPanel  = null;
    this._resizingPanel   = null;
    if (this._selDragging || this._selScaling) {
      this._selDragging = null;
      this._selScaling  = null;
      try { DebugRouter._rebuildAimsMap(); DebugRouter.snapshotLayout(); } catch (_) {}
      try { window._InAims?.syncDebugPanels(); } catch (_) {}
    }
  },

};
