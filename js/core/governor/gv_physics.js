// → gv_physics.md#file
// @role: PhysicsGov — substeps, time scale, and the Bresenham physics tick-skip

import { ManualOverrides } from './gv_overrides.js';
// → gv_physics.md#physicsgov
export const PhysicsGov = {
  _baseSubsteps: 4,
  _chaosLevel: 0,
  _step: 0.016,
  _autoTimeScale: 1.0,

  _autoFrameSkip: 0,
  _skipAccum:     0,

  feedChaos(chaos, dt, didPhysicsTick) {
    this._chaosLevel = Math.max(0, Math.min(1, chaos / 100));
  },

  get step() {
    return this._step;
  },

  get substeps() {
    const base = this._baseSubsteps;
    const chaos = Math.max(0, Math.min(1, this._chaosLevel));
    const auto = Math.max(1, Math.min(16, Math.round(base + chaos * 12)));
    return ManualOverrides.get('physicsSubsteps', auto);
  },

  get timeScale() {
    return ManualOverrides.get('physicsTimeScale', this._autoTimeScale);
  },

  get BASE() {
    return ManualOverrides.get('physicsSkipBase', 60);
  },

  get frameSkip() {
    return ManualOverrides.get('physicsFrameSkip', this._autoFrameSkip);
  },

  shouldTick() {
    const skip = this.frameSkip;
    if (skip <= 0) return true;

    this._skipAccum += skip / this.BASE;
    if (this._skipAccum >= 1) {
      this._skipAccum -= 1;
      return false;    // → gv_physics.md#shouldtick
    }
    return true;
  },

  get fractionLabel() {
    const skip = this.frameSkip;
    return `${skip}/${this.BASE}`;
  },

  get tickedLabel() {
    const skip = this.frameSkip;
    return `${this.BASE - skip}/${this.BASE}`;
  },

  get substepLabel() {
    return `${this.substeps}x`;
  },

  get label() {
    const manual = ManualOverrides.isManual('physicsSubsteps')
      || ManualOverrides.isManual('physicsTimeScale')
      || ManualOverrides.isManual('physicsFrameSkip');
    return manual ? 'MANUAL' : 'AUTO';
  },

  update() {}
};
