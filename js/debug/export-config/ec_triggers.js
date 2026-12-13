// → ec_triggers.md#file
// @role: the knob-shaped doors — six setter pairs a panel writes to in order to fire an action, plus debugInfo

import { OVERRIDE_DEFAULTS } from '../../core/co_governor.js';
import { state } from '../../core/co_state.js';
export const TRIGGERS = {
  // → ec_triggers.md#triggers
  _triggerCapture: 0,
  get triggerCapture() { return this._triggerCapture; },
  set triggerCapture(v) {
    this._triggerCapture = v ? 1 : 0;
    if (!v) return;
    if (this._capping) { this._triggerCapture = 0; return; }    // → ec_triggers.md#triggercapture
    const ms = this.captureMs || this.MAX_CAPTURE_MS;
    this.capture(ms, () => { this._triggerCapture = 0; this.sheet(true); });
  },

  _triggerSheet: 0,
  get triggerSheet() { return this._triggerSheet; },
  set triggerSheet(v) {
    this._triggerSheet = v ? 1 : 0;
    if (v) { this.sheet(true); setTimeout(() => { this._triggerSheet = 0; }, 500); }
  },

  _trigger: 0, _triggerFull: 0, _triggerDl: 0,

  get trigger() { return this._trigger; },
  set trigger(v) {
    this._trigger = v ? 1 : 0;
    if (v) { this.copy(false); setTimeout(() => { this._trigger = 0; }, 500); }
  },

  get triggerFull() { return this._triggerFull; },
  set triggerFull(v) {
    this._triggerFull = v ? 1 : 0;
    if (v) { this.copy(true); setTimeout(() => { this._triggerFull = 0; }, 500); }
  },

  get triggerDownload() { return this._triggerDl; },
  set triggerDownload(v) {
    this._triggerDl = v ? 1 : 0;
    if (v) { this.download(true); setTimeout(() => { this._triggerDl = 0; }, 500); }
  },

  get debugInfo() {
    const c = Object.keys(this.changed()).length;
    return {
      changed: c,
      manual:  this.manualKeys().length,
      total:   Object.keys(OVERRIDE_DEFAULTS).length,
      state:   c ? `${c} off base` : 'pure base',
    };
  },
};
