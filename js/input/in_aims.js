// → in_aims.md#file
// @role: the AIMS binding layer — synthesized events go into the SAME chain a real touch uses, so nothing downstream can tell an aim-driven event from a real one. Only the coordinates differ

import { AimsCast }          from './maps/static/ma_aims-cast.js';
import { AimsProfiles }      from './maps/static/ma_aims-profiles.js';
import { DEBUG_STATE }       from '../debug/de_state.js';
import { accent } from '../debug/de_ink.js';

// → in_aims.md#canvas
let _canvas     = null;
let _InputState = null;
let _InUI       = null;
let _InDebug    = null;
let _enabled    = false;

// → in_aims.md#inaims
export const InAims = {

  get enabled() { return _enabled; },

  get profile() { return AimsProfiles.active; },
  get mode() { return AimsProfiles.active.label; },    // → in_aims.md#mode
  cycleProfile() {
    const p = AimsProfiles.cycle();
    console.log('[InAims] profile →', p.label);
    return p;
  },

  showMap: false,
  toggleShowMap() {
    InAims.showMap = !InAims.showMap;
    return InAims.showMap;
  },

  init(canvas, InputState, InUI, InDebug) {
    _canvas     = canvas;
    _InputState = InputState;
    _InUI       = InUI;
    _InDebug    = InDebug;
  },

  enable() {
    if (_enabled) return;
    _enabled = true;
    console.log('[InAims] AIMS enabled | profile:', AimsProfiles.active.label);
  },

  disable() {
    _enabled = false;
    console.log('[InAims] AIMS disabled');
  },

  syncDebugPanels() {},
  onResize() {},

  refresh() {
    console.log('[InAims] nothing to refresh — AIMS routes every touch live now.');
  },

  debugDraw(ctx, showMap = false) {
    if (!_enabled || !showMap) return;
    // → in_aims.md#debugdraw
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const dpr = DEBUG_STATE.dpr || 1;
    for (const c of AimsCast.allCandidates()) {
      ctx.strokeStyle = c.type === 'panel' ? accent(0.6) : 'rgba(255,200,80,0.6)';
      ctx.lineWidth = 1.5 * dpr;
      ctx.setLineDash([4 * dpr, 3 * dpr]);
      ctx.strokeRect(c.rect.left * dpr, c.rect.top * dpr, c.rect.width * dpr, c.rect.height * dpr);
    }
    ctx.setLineDash([]);
    ctx.restore();
  }
};
