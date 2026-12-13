// → in_keyboard.md#file
// @role: every keyboard listener, and the single source of truth for keys — held with timestamps, throttled hold tick, case-aware and combo-aware. The menubar Hotkeys tab reads these bindings LIVE rather than copying them
import { clamp } from '../core/co_math.js';
import { CameraModule } from '../camera/ca_camera.js';
import { ConfigMenuModule } from '../ui/ui_config-menu.js';
import { ButtonRegistry } from '../buttons/bu_button-registry.js';
import { KeyHealth } from './in_key-health.js';
import { HotkeyMap } from './in_hotkey-map.js';

// → in_keyboard.md#tick-ms
const TICK_MS = 33;
const TAP_MS  = 180;   // → in_keyboard.md#tap-ms

const MODIFIERS = new Set(['control', 'shift', 'alt', 'meta']);

// → in_keyboard.md#held
const held     = new Map();
const bindings = new Map();  // → in_keyboard.md#bindings

let _enabled   = false;
let _tickTimer = null;
let _downRef   = null;
let _upRef     = null;

// → in_keyboard.md#norm
const _norm = (k) => k.toLowerCase();

const _activeCombo = () => {
  const mods = [], keys = [];
  for (const k of held.keys()) {
    if (MODIFIERS.has(k)) mods.push(k === 'control' ? 'ctrl' : k);
    else keys.push(k);
  }
  mods.sort(); keys.sort();
  return [...mods, ...keys].join('+');
};

const _caseKey = (e) => {
  if (e.key.length !== 1) return e.key.toLowerCase();
  return (e.shiftKey || e.getModifierState?.('CapsLock')) ? e.key.toUpperCase() : e.key.toLowerCase();
};

// → in_keyboard.md#call
const _call = (key, fn, arg) => {
  try { fn(arg); return true; }
  catch (err) { KeyHealth.noteThrow(key, err); return false; }
};

// → in_keyboard.md#tick
const _tick = () => {
  if (!_enabled || held.size === 0) return;
  const now  = performance.now();
  const combo = _activeCombo();

  if (bindings.has(combo)) {
    const b = bindings.get(combo);
    if (b.on === 'hold' || b.on === 'both') _call(combo, b.fn, { combo, held, tap: false });
    return;
  }

  for (const [k, info] of held) {
    if (MODIFIERS.has(k)) continue;
    if (now - info.since < TAP_MS) continue;
    const entry = bindings.get(k);
    if (entry && (entry.on === 'hold' || entry.on === 'both'))
      _call(k, entry.fn, { key: k, held, tap: false });
  }
};

// → in_keyboard.md#ondown
const _onDown = (e) => {
  if (!_enabled) return;

  if (HotkeyMap.dispatch(e.key)) {
    e.preventDefault();
    return;
  }
  if (ButtonRegistry.dispatchHotkey(e.key)) {
    e.preventDefault();
    return;
  }

  const raw = _norm(e.key);
  if (!held.has(raw)) held.set(raw, { since: performance.now() });
  const combo = _activeCombo();
  if (bindings.has(combo)) e.preventDefault();
};

const _onUp = (e) => {
  if (!_enabled) return;
  const raw  = _norm(e.key);
  const info = held.get(raw);
  if (!info) return;

  const duration = performance.now() - info.since;
  const isTap    = duration < TAP_MS;
  const cased    = _caseKey(e);
  const combo    = _activeCombo();

  if (isTap) {
    // → in_keyboard.md#onup
    const match = bindings.get(cased) || bindings.get(combo) || bindings.get(raw);
    if (match && (match.on === 'tap' || match.on === 'both'))
      _call(cased, match.fn, { key: cased, combo, held, tap: true, duration });
  }

  held.delete(raw);
};

// → in_keyboard.md#inkeyboard
export const InKeyboard = {

  bind(key, on, fn, label, probe) {
    bindings.set(key, { on, fn, label: label || '' });
    // → in_keyboard.md#bind
    if (typeof probe === 'function') KeyHealth.probe(key, probe);
  },

  list() {
    return [...bindings.entries()].map(([key, b]) => ({
      key, on: b.on, label: b.label || '(unnamed)',
    }));
  },

  collisions() {
    const out = [];
    try {
      for (const btn of ButtonRegistry.list()) {
        if (btn?.hotkey && bindings.has(btn.hotkey)) out.push({ key: btn.hotkey, button: btn.id });
      }
    } catch (_) {}
    return out;
  },

  unbind(key) {
    bindings.delete(key);
  },

  isHeld(key)  { return held.has(_norm(key)); },
  heldMs(key)  { const i = held.get(_norm(key)); return i ? performance.now() - i.since : 0; },
  pressure(key, maxMs = 2000) { return Math.min(this.heldMs(key) / maxMs, 1); },

  get heldKeys()   { return [...held.keys()]; },
  get activeCombo(){ return _activeCombo(); },
  get enabled()    { return _enabled; },

  enable() {
    if (_enabled) return;
    _enabled  = true;
    _downRef  = _onDown;
    _upRef    = _onUp;
    window.addEventListener('keydown', _downRef);
    window.addEventListener('keyup',   _upRef);
    _tickTimer = setInterval(_tick, TICK_MS);
    console.log('[InKeyboard] enabled');
  },

  disable() {
    if (!_enabled) return;
    _enabled = false;
    window.removeEventListener('keydown', _downRef);
    window.removeEventListener('keyup',   _upRef);
    clearInterval(_tickTimer);
    held.clear();
    console.log('[InKeyboard] disabled');
  }
};

// → in_keyboard.md#pan-speed
InKeyboard.bind('=', 'tap', () => {
  CameraModule.cam.targetZoom = clamp(CameraModule.cam.targetZoom * 1.2, CameraModule.cam.minZoom, CameraModule.cam.maxZoom);
}, 'Zoom in', () => !!CameraModule.cam);
InKeyboard.bind('+', 'tap', () => {
  CameraModule.cam.targetZoom = clamp(CameraModule.cam.targetZoom * 1.2, CameraModule.cam.minZoom, CameraModule.cam.maxZoom);
}, 'Zoom in', () => !!CameraModule.cam);
InKeyboard.bind('-', 'tap', () => {
  CameraModule.cam.targetZoom = clamp(CameraModule.cam.targetZoom / 1.2, CameraModule.cam.minZoom, CameraModule.cam.maxZoom);
}, 'Zoom out', () => !!CameraModule.cam);

InKeyboard.bind('0', 'tap', () => {
  CameraModule.cam.targetZoom = 1;
  CameraModule.cam.x = 0;
  CameraModule.cam.y = 0;
}, 'Reset camera (zoom + position)', () => !!CameraModule.cam);

InKeyboard.bind('f', 'tap', () => {
  CameraModule.frameBodies();
}, 'Frame all bodies', () => typeof CameraModule.frameBodies === 'function');

const PAN_SPEED      = 8;
const PAN_SPEED_FAST = 24;

InKeyboard.bind('w', 'hold', () => { CameraModule.cam.y -= PAN_SPEED / CameraModule.cam.zoom; }, 'Pan up', () => !!CameraModule.cam);
InKeyboard.bind('s', 'hold', () => { CameraModule.cam.y += PAN_SPEED / CameraModule.cam.zoom; }, 'Pan down', () => !!CameraModule.cam);
InKeyboard.bind('a', 'hold', () => { CameraModule.cam.x -= PAN_SPEED / CameraModule.cam.zoom; }, 'Pan left', () => !!CameraModule.cam);
InKeyboard.bind('d', 'hold', () => { CameraModule.cam.x += PAN_SPEED / CameraModule.cam.zoom; }, 'Pan right', () => !!CameraModule.cam);

InKeyboard.bind('W', 'hold', () => { CameraModule.cam.y -= PAN_SPEED_FAST / CameraModule.cam.zoom; }, 'Pan up (fast)', () => !!CameraModule.cam);
InKeyboard.bind('S', 'hold', () => { CameraModule.cam.y += PAN_SPEED_FAST / CameraModule.cam.zoom; }, 'Pan down (fast)', () => !!CameraModule.cam);
InKeyboard.bind('A', 'hold', () => { CameraModule.cam.x -= PAN_SPEED_FAST / CameraModule.cam.zoom; }, 'Pan left (fast)', () => !!CameraModule.cam);
InKeyboard.bind('D', 'hold', () => { CameraModule.cam.x += PAN_SPEED_FAST / CameraModule.cam.zoom; }, 'Pan right (fast)', () => !!CameraModule.cam);

// → in_keyboard.md#menu
InKeyboard.bind('z', 'tap', () => {
  if (!CameraModule.cam) return;
  CameraModule.cam.x = 0;
  CameraModule.cam.y = 0;
}, 'Pan home (centre, keep zoom)', () => !!CameraModule.cam);

InKeyboard.bind('escape', 'tap', () => {
  const menu = document.getElementById('config-menu');
  if (menu && menu.style.display !== 'none') {
    ConfigMenuModule.isOpen = false;
    menu.style.display = 'none';
  }
}, 'Close the config menu', () => !!document.getElementById('config-menu'));

// → in_keyboard.md#a
InKeyboard.bind('tab', 'tap', () => {
  const a = window._InAims;
  if (!a) return;
  if (a.enabled) a.disable();
  else           a.enable();
  console.log('[InKeyboard] AIMS ' + (a.enabled ? 'ON' : 'OFF'));
}, 'Toggle AIMS', () => !!window._InAims);

// → in_keyboard.md#mine
(() => {
  try {
    const mine = new Set(bindings.keys());
    const hits = [];
    for (const btn of ButtonRegistry.list()) {
      if (!btn?.hotkey) continue;
      if (mine.has(btn.hotkey)) hits.push(`'${btn.hotkey}' → button '${btn.id}' shadows an InKeyboard binding`);
    }
    if (hits.length) {
      console.warn(`[InKeyboard] ${hits.length} HOTKEY COLLISION(S) — the InKeyboard side is unreachable:\n  ` + hits.join('\n  '));
      try { window.UpdateFeed?.warn(`${hits.length} hotkey collision(s) — see console`); } catch (_) {}
    }
  } catch (err) { console.warn('[InKeyboard] collision audit failed:', err); }
})();

if (typeof window !== 'undefined') window._InKeyboard = InKeyboard;
