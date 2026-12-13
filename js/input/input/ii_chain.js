// → ii_chain.md#file
// @role: the aim shim and the three pointer chains — who gets a down, a move and an up, and in what order. No state of its own

import { DebugRouter } from '../../debug/de_router.js';
import { CanvasSatellites } from '../../ui/ui_canvas-satellites.js';
import { InAims } from '../in_aims.js';
import { InDebug } from '../in_debug.js';
import { InPlanet } from '../in_planet.js';
import { SelectionTool } from '../in_selection-tool.js';
import { Aims } from '../maps/static/ma_aims.js';
import { InputState } from './ii_state.js';
// → ii_chain.md#aimshim
function _aimShim(pointerId) {
  return {
    clientX: Aims.aim.x, clientY: Aims.aim.y, pointerId,
    preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {},
    _isAimShim: true
  };
}

// → ii_chain.md#aimchaindown
function _aimChainDown(pointerId) {
  const e = _aimShim(pointerId);
  if (CanvasSatellites.handleDown(e)) return true;
  if (InDebug.handleDown(e))          return true;
  if (SelectionTool.handleDown(e))    return true;
  if (!DebugRouter.masterEnabled && !SelectionTool.active) { InPlanet.handleDown(e); return true; }
  return false;
}
function _aimChainMove(pointerId) {
  const e = _aimShim(pointerId);
  if (CanvasSatellites.handleMove(e)) return true;
  if (InDebug.handleMove(e))          return true;
  if (SelectionTool.handleMove(e))    return true;
  InPlanet.handleMove(e);
  return true;
}
function _aimChainUp(pointerId) {
  const e = _aimShim(pointerId);
  if (CanvasSatellites.handleUp(e)) return true;
  if (InDebug.handleUp(e))          return true;
  if (SelectionTool.handleUp(e))    return true;
  InPlanet.handleUp(e);
  return true;
}

// → ii_chain.md#syncfinalpointer
function _syncFinalPointer() {
  if (InAims.enabled) {
    InputState.finalPointerX = Aims.aim.x;
    InputState.finalPointerY = Aims.aim.y;
  } else {
    InputState.finalPointerX = InputState.mouseX;
    InputState.finalPointerY = InputState.mouseY;
  }
}

export { _aimShim, _aimChainDown, _aimChainMove, _aimChainUp, _syncFinalPointer };
