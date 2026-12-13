// → gv_render.md#file
// @role: RenderGov — the draw-skip gate, based against the detected screen rate

import { ManualOverrides } from './gv_overrides.js';
import { ScreenGov } from './gv_screen.js';
export const RenderGov = {
  _autoFrameSkip: 0,
  _chaosLevel:    0,
  _frameCount:    0,     // → gv_render.md#rendergov
  _skipAccum:     0,

  get BASE() {
    return ManualOverrides.get('renderSkipBase', ScreenGov.hz);
  },

  feedChaos(camVel, dt, didPhysicsTick) {
    this._chaosLevel = Math.max(0, Math.min(1, camVel / 100));
    if (!ManualOverrides.isManual('renderFrameSkip')) {
      if (this._chaosLevel > 0.7) this._autoFrameSkip = 2;
      else if (this._chaosLevel > 0.4) this._autoFrameSkip = 1;
      else this._autoFrameSkip = 0;
    }
  },

  tick() {
    this._frameCount++;
  },

  get frameSkip() {
    return ManualOverrides.get('renderFrameSkip', this._autoFrameSkip);
  },

  shouldRender() {
    const skip = this.frameSkip;
    if (skip <= 0) return true;

    this._skipAccum += skip / this.BASE;
    if (this._skipAccum >= 1) {
      this._skipAccum -= 1;
      return false;    // → gv_render.md#shouldrender
    }
    return true;
  },

  get fractionLabel() {
    const skip = this.frameSkip;
    return `${skip}/${this.BASE}`;
  },

  get renderedLabel() {
    const skip = this.frameSkip;
    return `${this.BASE - skip}/${this.BASE}`;
  },

  get label() {
    return ManualOverrides.isManual('renderFrameSkip') ? 'MANUAL' : 'AUTO';
  }
};
