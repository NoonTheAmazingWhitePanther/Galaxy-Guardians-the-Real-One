// → pt_phase.md#file
// @role: THE ONE CLOCK — every physics bracket opens and closes here, so the number of performance.now() calls per frame is a property of this file and not of the tick

import { MsProbe } from '../../core/co_ms-probe.js';
import { GravityField } from '../maps/dynamic/ma_gravity-field.js';

const _ms = Object.create(null);
let _on = false;
let _mark = 0;

export function phaseOpen() {
  _on = MsProbe.enabled && !GravityField.ghostMode;
  if (!_on) return false;
  for (const k in _ms) delete _ms[k];
  _mark = performance.now();
  return true;
}

export const phaseOn = () => _on;

export function lap(name) {
  if (!_on) return;
  const t = performance.now();
  _ms[name] = (_ms[name] || 0) + (t - _mark);
  _mark = t;
}

export function skip() {
  if (!_on) return;
  _mark = performance.now();
}

export function phaseClose(prefix) {
  if (!_on) return;
  for (const k in _ms) MsProbe.record(prefix + k, _ms[k]);
}
