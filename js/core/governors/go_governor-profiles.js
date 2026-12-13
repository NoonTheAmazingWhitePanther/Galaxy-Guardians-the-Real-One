// → go_governor-profiles.md#file
// @role: MAX / BALANCE / MIN for ManualOverrides — each sets every known key through set(), marking them manual. activeProfile reads null the moment one key diverges
import { ManualOverrides } from '../co_governor.js';

const PROFILES = {
  MAX: {
    physicsSubsteps:         16,
    physicsTimeScale:        1.0,
    renderFrameSkip:         0,
    queOpsBudget:            256,
    queOpsDelay:             0.1,
    queOpsDeferredThreshold: 100,
    queOpsSkippedThreshold:  40,
    cacheVaultSize:          480,
    cacheSnapshotInterval:   1,
  },
  BALANCE: {
    physicsSubsteps:         6,
    physicsTimeScale:        1.0,
    renderFrameSkip:         0,
    queOpsBudget:            128,
    queOpsDelay:             0.2,
    queOpsDeferredThreshold: 50,
    queOpsSkippedThreshold:  20,
    cacheVaultSize:          240,
    cacheSnapshotInterval:   1,
  },
  MIN: {
    physicsSubsteps:         2,
    physicsTimeScale:        1.0,
    renderFrameSkip:         6,
    queOpsBudget:            32,
    queOpsDelay:             0.5,
    queOpsDeferredThreshold: 20,
    queOpsSkippedThreshold:  8,
    cacheVaultSize:          60,
    cacheSnapshotInterval:   2,
  },
};

export const GovernorProfiles = {
  _active: 'BALANCE',    // → go_governor-profiles.md#governorprofiles

  applyProfile(name, origin = 'user') {
    const profile = PROFILES[name];
    if (!profile) {
      console.warn(`[GovernorProfiles] Unknown profile: ${name}`);
      return;
    }
    const door = origin === 'machine'
      ? (k, v) => ManualOverrides.setMachine(k, v)
      : (k, v) => ManualOverrides.set(k, v);
    for (const [key, value] of Object.entries(profile)) {
      door(key, value);
    }
    this._active = name;
    console.log(`[GovernorProfiles] Applied: ${name} (${origin})`);
  },

  resetAll() {
    for (const key of Object.keys(PROFILES.MAX)) {
      ManualOverrides.reset(key);
    }
    this._active = null;
    console.log('[GovernorProfiles] All keys → AUTO');
  },

  get isDirty() {
    if (!this._active) return false;
    const profile = PROFILES[this._active];
    for (const [key, value] of Object.entries(profile)) {
      if (ManualOverrides[key]?.value !== value) return true;
    }
    return false;
  },

  get activeProfile() {
    return this._active;
  },

  get label() {
    const anyManual = Object.keys(PROFILES.MAX)
      .some(k => ManualOverrides[k]?.isManual);

    if (!anyManual) return 'AUTO';
    if (!this._active) return 'MANUAL';
    if (this.isDirty) return `${this._active} + MANUAL`;
    return this._active;
  },

  get keys() {
    return Object.keys(PROFILES.MAX);
  },

  get profiles() {
    return PROFILES;
  },

  setBase(baseMap) {
    if (!baseMap || typeof baseMap !== 'object') return;
    for (const key of Object.keys(PROFILES.BALANCE)) {
      if (key in baseMap && Number.isFinite(+baseMap[key])) {
        PROFILES.BALANCE[key] = +baseMap[key];
      }
    }
    console.log('[GovernorProfiles] Base (BALANCE) updated from benchmark');
  },
};

export default GovernorProfiles;
