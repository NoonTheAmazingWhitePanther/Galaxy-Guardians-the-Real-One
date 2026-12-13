// → gv_input.md#file
// @role: InputGov — pointermove throttle. Same Bresenham math counted per event, not per frame

import { ManualOverrides } from './gv_overrides.js';
// → gv_input.md#inputgov
export const InputGov = {
  _autoFrameSkip: 0,
  _skipAccum:     0,

  get BASE() {
    return ManualOverrides.get('inputSkipBase', 60);
  },

  get frameSkip() {
    return ManualOverrides.get('inputFrameSkip', this._autoFrameSkip);
  },

  shouldProcess() {
    const skip = this.frameSkip;
    if (skip <= 0) return true;

    this._skipAccum += skip / this.BASE;
    if (this._skipAccum >= 1) {
      this._skipAccum -= 1;
      return false;    // → gv_input.md#shouldprocess
    }
    return true;
  },

  get fractionLabel() {
    const skip = this.frameSkip;
    return `${skip}/${this.BASE}`;
  },

  get processedLabel() {
    const skip = this.frameSkip;
    return `${this.BASE - skip}/${this.BASE}`;
  },

  get label() {
    return ManualOverrides.isManual('inputFrameSkip') ? 'MANUAL' : 'AUTO';
  }
};
