// → de_trail-profiles.md#file
// @role: DREAMY TRAILS — presets for the phosphor. Under the WYSIWYG trail law the trail IS the accumulator's faded past frames, so a profile is now three dials, not the seven the deleted stamp system had
import { ManualOverrides } from '../core/co_governor.js';

const TRAIL_PROFILES = {
  LONG:   { trailEnabled: 1, trailGlowDepth: 48, trailGlowFade: 0.92, accumMode: 1 },
  NORMAL: { trailEnabled: 1, trailGlowDepth: 12, trailGlowFade: 0.65, accumMode: 1 },
  SHORT:  { trailEnabled: 1, trailGlowDepth: 6,  trailGlowFade: 0.40, accumMode: 1 },
  EASE:   { trailEnabled: 1, trailGlowDepth: 8,  trailGlowFade: 0.28, accumMode: 1 },
};

const KEYS = Object.keys(TRAIL_PROFILES.LONG);

export const TrailProfiles = {
  _active: null,

  applyProfile(name) {
    const profile = TRAIL_PROFILES[name];
    if (!profile) { console.warn(`[TrailProfiles] Unknown profile: ${name}`); return; }
    for (const [key, value] of Object.entries(profile)) ManualOverrides.set(key, value);
    this._active = name;
    console.log(`[TrailProfiles] Applied: ${name}`);
  },

  resetAll() {
    for (const key of KEYS) ManualOverrides.reset(key);
    this._active = null;
    console.log('[TrailProfiles] Reset to AUTO');
  },

  // → de_trail-profiles.md#trailprofiles
  get activeProfile() {
    if (!this._active) return null;
    const profile = TRAIL_PROFILES[this._active];
    for (const [key, value] of Object.entries(profile)) {
      if (!ManualOverrides.isManual(key)) return null;
      // BASE. A profile is matched against what was SET, not what a master is
      // currently scaling it to — otherwise raising any master silently makes
      // every named profile stop matching.
      if (Math.abs(ManualOverrides.base(key, value) - value) > 1e-6) return null;
    }
    return this._active;
  },

  get profiles() { return Object.keys(TRAIL_PROFILES); },
};

export default TrailProfiles;
