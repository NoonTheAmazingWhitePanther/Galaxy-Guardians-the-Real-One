// → gv_trail.md#file
// @role: TrailGov — the stamp trail and the phosphor ring. Plain user settings, no adaptation

import { ManualOverrides } from './gv_overrides.js';
// → gv_trail.md#trailgov
export const TrailGov = {
  get enabled()    { return ManualOverrides.get('trailEnabled', 1) !== 0; },
  get glowDepth()  { return Math.max(2, Math.min(64, Math.round(ManualOverrides.get('trailGlowDepth', 8)))); },
  get glowFade()   { return Math.max(0.04, Math.min(0.98, ManualOverrides.get('trailGlowFade', 0.55))); },
  get accumFeedback() { return ManualOverrides.get('accumMode', 1) !== 0; },

  firstFullRes: true,

  get label() { return this.enabled ? `\u2604${this.glowDepth}\u00b7${this.glowFade.toFixed(2)}` : 'off'; },

  get debugInfo() {
    return {
      enabled:   this.enabled,
      glowDepth: this.glowDepth,
      glowFade:  this.glowFade.toFixed(2),
      mode:      this.accumFeedback ? 'FEEDBACK' : 'RING',
    };
  }
};
