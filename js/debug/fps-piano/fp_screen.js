// → fp_screen.md#file
// @role: THE VIRTUAL REFRESH RATE — reads and writes the screenTargetFps knob, so the Piano can pretend the display runs at any rate from 5 up to the panel, or uncapped above it

import { ManualOverrides, ScreenGov } from '../../core/co_governor.js';
import { SCREEN_MIN, SCREEN_MAX, SCREEN_UNCAPPED } from './fp_const.js';

const KNOB = 'screenTargetFps';

// → fp_screen.md#panelhz
// THE PANEL IS NOT CLAMPED TO THE LADDER. realHz used to return
// clampHz(ScreenGov.hz), so a 480Hz, 720Hz or 1300Hz panel was reported as 240
// — the ladder's top mistaken for a fact about glass. The ladder is a set of
// shortcuts we chose; the panel is whatever arrived. They are not the same kind
// of number and only one of them may cap the other.
export function panelHz() {
  const n = Math.round(Number(ScreenGov.hz));
  return Number.isFinite(n) && n >= SCREEN_MIN ? n : 60;
}

// The slider reaches the ladder's top OR the panel, whichever is higher, so a
// faster-than-240 panel is drivable by hand without editing a constant.
export function sliderTop() {
  return Math.max(SCREEN_MAX, panelHz());
}

// → fp_screen.md#clamphz
// UNCAPPED IS A FINITE NUMBER, AND THAT IS DELIBERATE. Infinity was the obvious
// sentinel and it is disqualified: co_prefs-store persists hand-set knobs
// through JSON.stringify, which turns Infinity into null. The next boot would
// read null, effectiveHz would resolve to Math.min(panel, null) = 0, and every
// rate in the app would be poisoned permanently across restarts — the exact
// fault THE ONE WAY exists to prevent. A plain integer also survives structured
// clone AND JSON alike, which is what a worker or wasm boundary will need.
export function clampHz(v) {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n)) return 60;
  if (n >= SCREEN_UNCAPPED) return SCREEN_UNCAPPED;
  return Math.max(SCREEN_MIN, Math.min(sliderTop(), n));
}

export function realHz() {
  return panelHz();
}

export function screenRate() {
  return clampHz(ScreenGov.effectiveHz || ScreenGov.hz || 60);
}

export function isAuto() {
  return !ManualOverrides.isManual(KNOB);
}

// → fp_screen.md#uncapped
// AUTO AND UNCAPPED ARE NOT THE SAME STATE, which is the whole reason this
// exists. AUTO means the knob is machine-writable, and a tuner holding that
// lever can LOWER the target beneath the panel — ai_prime refuses entire runs
// when it finds that. UNCAPPED is manual and pinned above every panel, so
// effectiveHz always resolves to the glass and nothing may throttle it.
export function isUncapped() {
  return ManualOverrides.isManual(KNOB)
      && Number(ManualOverrides.get(KNOB, 0)) >= SCREEN_UNCAPPED;
}

export function setUncapped() {
  ManualOverrides.set(KNOB, SCREEN_UNCAPPED);
}

export function isOverReal(v) {
  return clampHz(v) > panelHz();
}

// → fp_screen.md#setscreenhz
// NO PANEL CLAMP. This used to be Math.min(realHz(), clampHz(v)), so the Piano
// could not ask for a rate above the panel ScreenGov had detected. That made
// the interesting keys unpressable: asking for MORE than the glass can give is
// how you find out whether the ceiling is the glass, the shell, or us — and
// ScreenGov INFERS realHz from frame deltas, so the clamp was a hard refusal
// built on a soft guess. It is gone. SCREEN_MIN..SCREEN_MAX still bound it.
//
// THE COST OF REMOVING IT, AND WHERE IT IS PAID. The knob can now hold 120 while
// the panel delivers 90, and nothing downstream will complain. The header must
// therefore say BOTH numbers whenever they differ — see fp_header. A virtual
// rate reported alone, with no note that the glass never reached it, would be
// the instrument lying quietly, which is the whole subject of this session.
export function setScreenHz(v) {
  ManualOverrides.set(KNOB, clampHz(v));
}

export function autoScreenHz() {
  ManualOverrides.reset(KNOB);
}

export function toggleAuto() {
  if (isAuto()) setScreenHz(realHz());
  else autoScreenHz();
}

// → fp_screen.md#slider
// THE SLIDER CANNOT REACH UNCAPPED. It is a mode, not a rate, so a drag must
// never land on it — tToHz tops out at the panel-following ceiling and the
// sentinel is only ever set by its own key. hzToT pins uncapped to the far end
// so the handle has somewhere honest to sit while that mode is on.
export function hzToT(hz) {
  if (Number(hz) >= SCREEN_UNCAPPED) return 1;
  const top = sliderTop();
  return (clampHz(hz) - SCREEN_MIN) / Math.max(1, top - SCREEN_MIN);
}

export function realT() {
  return hzToT(panelHz());
}

export function tToHz(t) {
  const u = Math.max(0, Math.min(1, Number(t) || 0));
  const top = sliderTop();
  return clampHz(SCREEN_MIN + u * (top - SCREEN_MIN));
}
