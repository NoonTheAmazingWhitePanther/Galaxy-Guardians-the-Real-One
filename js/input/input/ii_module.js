// → ii_module.md#file
// @role: InputModule and the six rebound `let`s it writes — gesture mode, the aims charge, and the bulb. Together because an ES module binding cannot be rebound from another file

import { InputGov } from '../../core/co_governor.js';
import { DebugRouter } from '../../debug/de_router.js';
import { CanvasSatellites } from '../../ui/ui_canvas-satellites.js';
import { InAims } from '../in_aims.js';
import { InButtons } from '../in_buttons.js';
import { InCamera } from '../in_camera.js';
import { InConfigMenu } from '../in_config-menu.js';
import { InDebug } from '../in_debug.js';
import { InKeyboard } from '../in_keyboard.js';
import { InPlanet } from '../in_planet.js';
import { SelectionTool } from '../in_selection-tool.js';
import { InUI } from '../in_ui.js';
import { AimsProfiles } from '../maps/static/ma_aims-profiles.js';
import { Aims } from '../maps/static/ma_aims.js';
import { InputState } from './ii_state.js';
import { _aimChainDown, _aimChainMove, _aimChainUp, _syncFinalPointer } from './ii_chain.js';
import { InputPiano } from '../../debug/piano/pi_input.js';
// → ii_module.md#aims-charge-ms
const AIMS_CHARGE_MS = 99;

let _aimsChargeTimer = null;

// → ii_module.md#gesturemode
let _gestureMode = 'none';
let _aimsCaptured    = false;    // → ii_module.md#aimscaptured

// → ii_module.md#bulb-radius
const BULB_RADIUS = 15;
const BULB_FLASH_MS = 220;  // → ii_module.md#bulb-flash-ms

// → ii_module.md#bulbstate
let _bulbState = 'hidden';
let _bulbX = 0, _bulbY = 0;
let _bulbFlashUntil = 0;    // → ii_module.md#bulbflashuntil

function _bulbDist(x, y) {
  return Math.hypot(x - _bulbX, y - _bulbY);
}

function _showBulb(x, y) {
  _bulbState = 'idle';
  _bulbX = x; _bulbY = y;
}

function _hideBulb() {
  _bulbState = 'hidden';
}

export const InputModule = {
  init(canvas, uiEl, cursorEl, slider, pcountEl, gravSlider, gravVal) {
    InUI.init(uiEl, slider, pcountEl, gravSlider, gravVal);
    InDebug.init(canvas);
    InCamera.init(canvas);
    InPlanet.init(canvas, cursorEl, slider, pcountEl);
    InConfigMenu.init();
    InKeyboard.enable();
    InAims.init(canvas, InputState, InUI, InDebug);
    this._bindGlobalEvents(canvas);
  },

  // → ii_module.md#inputmodule
  get aimsCaptured() { return _aimsCaptured; },

  get aimsPhase() {
    if (_aimsCaptured) return 'captured';
    if (InputState.isPointerDown) return 'charging';
    return 'idle';
  },

  get bulbState() {
    const flashRemain = (_bulbState === 'confirmed' || _bulbState === 'cancelled')
      ? Math.max(0, _bulbFlashUntil - performance.now()) / BULB_FLASH_MS
      : 0;
    return { state: _bulbState, x: _bulbX, y: _bulbY, radius: BULB_RADIUS, flashRemain };
  },

  _bindGlobalEvents(canvas) {
    // → ii_module.md#bindglobalevents
    window.addEventListener('pointerdown', (e) => {
      try {
        InputPiano.down();    // → ii_module.md#input-piano-down
        InputState.mouseX      = e.clientX;
        InputState.mouseY      = e.clientY;
        InputState.isPointerDown = true;
        InputState.pointerButton = e.button;
        _gestureMode = 'none';

        if (InAims.enabled && _bulbState === 'idle' && _bulbDist(e.clientX, e.clientY) <= BULB_RADIUS) {
          _bulbState = 'held';
          return;
        }

        if (CanvasSatellites.handleDown(e))   { _gestureMode = 'normal'; return; }
        if (InDebug.handleDown(e))            { _gestureMode = 'normal'; return; }
        if (InButtons.handleDown(e))          { _gestureMode = 'normal'; return; }
        if (InConfigMenu.handleDown(e))       { _gestureMode = 'normal'; return; }
        if (InUI.handleDown(e))               { _gestureMode = 'normal'; return; }
        if (InCamera.handleDown(e))           { _gestureMode = 'normal'; return; }

        if (InAims.enabled) {
          _gestureMode = 'aims';
          _hideBulb();
          _aimsCaptured = false;
          clearTimeout(_aimsChargeTimer);
          const pid = e.pointerId;
          _aimsChargeTimer = setTimeout(() => {
            if (!InputState.isPointerDown) return;
            _aimsCaptured = true;
            AimsProfiles.active.onDown(InputState.mouseX, InputState.mouseY);
            _aimChainDown(pid);
            _syncFinalPointer();
          }, AIMS_CHARGE_MS);
          return;
        }

        _gestureMode = 'world';
        if (SelectionTool.handleDown(e)) return;
        if (!DebugRouter.masterEnabled && !SelectionTool.active) InPlanet.handleDown(e);
      } finally {
        _syncFinalPointer();
      }
    });

    window.addEventListener('pointermove', (e) => {
      try {
        // → ii_module.md#input-piano
        // FIRST STATEMENT, BEFORE EVERY GUARD AND BEFORE EVERY EARLY RETURN.
        // This handler returns early on InputGov, on the bulb state and on each
        // leg of the priority chain; an instrument placed after any of them
        // measures only the events that got that far. Unconditional, not behind
        // a probe flag — ru_01. e.timeStamp is already on the event.
        InputPiano.delivered(e.timeStamp);

        InputState.mouseX = e.clientX;
        InputState.mouseY = e.clientY;

        if (!InputGov.shouldProcess()) return;
        InputPiano.used();    // → ii_module.md#input-piano-used

        if (_bulbState === 'held' || _bulbState === 'cancelling') {
          _bulbState = (_bulbDist(e.clientX, e.clientY) <= BULB_RADIUS) ? 'held' : 'cancelling';
          return;
        }

        if (_gestureMode === 'normal') {
          if (InDebug.handleMove(e))  return;
          if (CanvasSatellites.handleMove(e)) return;
          if (InUI.handleMove(e))     return;
          if (InCamera.handleMove(e)) return;
          return;
        }

        if (_gestureMode === 'aims') {
          if (InputState.isPointerDown && _aimsCaptured) {
            AimsProfiles.active.onMove(e.clientX, e.clientY);
            _aimChainMove(e.pointerId);
          }
          return;
        }

        if (_gestureMode === 'world') {
          if (SelectionTool.handleMove(e)) return;
          InPlanet.handleMove(e);
        }
      } finally {
        _syncFinalPointer();
      }
    });

    const handleGlobalUp = (e) => {
      try {
        InputState.isPointerDown = false;

        if (_bulbState === 'held' || _bulbState === 'cancelling') {
          if (_bulbState === 'held') {
            // → ii_module.md#handleglobalup
            _aimChainDown(e.pointerId);
            _aimChainUp(e.pointerId);
            _bulbState = 'confirmed';
          } else {
            _bulbState = 'cancelled';
          }
          _bulbFlashUntil = performance.now() + BULB_FLASH_MS;
          return;
        }

        if (_gestureMode === 'normal') {
          if (InDebug.handleUp(e))   return;
          if (CanvasSatellites.handleUp(e)) return;
          if (InButtons.handleUp(e)) return;
          if (InUI.handleUp(e))      return;
          if (InCamera.handleUp(e)) return;
          return;
        }

        if (_gestureMode === 'aims') {
          clearTimeout(_aimsChargeTimer);
          if (_aimsCaptured) {
            AimsProfiles.active.onUp(e.clientX, e.clientY);
            _aimChainUp(e.pointerId);
            _showBulb(e.clientX, e.clientY);
          }
          _aimsCaptured = false;
          return;
        }

        if (_gestureMode === 'world') {
          if (SelectionTool.handleUp(e)) return;
          InPlanet.handleUp(e);
        }
      } finally {
        _gestureMode = 'none';
        _syncFinalPointer();
      }
    };

    window.addEventListener('pointerup',           handleGlobalUp);
    window.addEventListener('pointercancel',        handleGlobalUp);
    window.addEventListener('lostpointercapture',   handleGlobalUp);
    window.addEventListener('touchcancel',          handleGlobalUp, { passive: false });

    canvas.addEventListener('wheel', (e) => {
      if (InCamera.handleWheel(e)) return;
    }, { passive: false });

    canvas.addEventListener('contextmenu', e => e.preventDefault());
  },

  aimsTick() {
    if (!InAims.enabled) {
      // → ii_module.md#aimstick
      if (_bulbState !== 'hidden') _hideBulb();
      _syncFinalPointer();
      return;
    }
    if ((_bulbState === 'confirmed' || _bulbState === 'cancelled') && performance.now() >= _bulbFlashUntil) {
      _hideBulb();
    }
    const beforeX = Aims.aim.x, beforeY = Aims.aim.y;
    AimsProfiles.active.tick();
    if (_gestureMode === 'aims' && InputState.isPointerDown && (Aims.aim.x !== beforeX || Aims.aim.y !== beforeY)) {
      _aimChainMove(0);
    }
    _syncFinalPointer();
  }
};
