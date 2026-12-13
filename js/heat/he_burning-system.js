// → he_burning-system.md#file
// @role: the unified burning system with BurnMap as the single authority on heat at any world position. Burn is a CONTINUOUS animation and not discrete stages — colour, emission and melting all read the same intensity

import { BurnMap } from './maps/dynamic/ma_burn-map.js';
import { state, SUN } from '../core/co_state.js';
import { hypot } from '../core/co_math.js';

export const BurningSystem = {
  // → he_burning-system.md#burningsystem
  getBodyHeat: (body) => {
    if (!body) return 0;
    return BurnMap.queryHeat(body.cx, body.cy);
  },

  updateBodyHeat: (body) => {
    const mapHeat = BurnMap.queryHeat(body.cx, body.cy);

    // → he_burning-system.md#updatebodyheat
    const heatLerpSpeed = 0.15;   // → he_burning-system.md#heatlerpspeed
    body.heat = body.heat || 0;
    body.heat += (mapHeat - body.heat) * heatLerpSpeed;

    body.heat = Math.max(0, Math.min(body.heat, 1.0));
  },

  getBurnColor: (body, basePal) => {
    const heat = body.heat || 0;
    if (heat < 0.1) return basePal;   // → he_burning-system.md#getburncolor

    const hueShift = heat * 30;   // → he_burning-system.md#hueshift
    const saturation = 100 + heat * 40;   // → he_burning-system.md#saturation
    const lightness = 50 - heat * 40;   // → he_burning-system.md#lightness

    return {
      h: Math.max(0, basePal.h - hueShift),
      s: Math.min(100, saturation),
      l: Math.max(10, lightness)
    };
  },

  shouldEmitMelt: (body) => {
    return (body.heat || 0) > 0.3;
  },

  getEmissionRate: (body) => {
    const heat = Math.max(0, (body.heat || 0) - 0.3) / 0.7;   // → he_burning-system.md#heat
    return heat * 12;   // → he_burning-system.md#getemissionrate
  },

  getMeltTarget: (body) => {
    const heat = body.heat || 0;

    // → he_burning-system.md#getmelttarget
    let nearestHeat = SUN;
    let nearestDist = hypot(SUN.x - body.cx, SUN.y - body.cy);

    if (state.novas) {
      for (const nova of state.novas) {
        const dist = hypot(nova.x - body.cx, nova.y - body.cy);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestHeat = nova;
        }
      }
    }

    const blend = 0.3 + heat * 0.7;   // → he_burning-system.md#blend

    return {
      x: body.cx + (nearestHeat.x - body.cx) * blend,
      y: body.cy + (nearestHeat.y - body.cy) * blend,
      source: nearestHeat
    };
  },

  isBurntDead: (body) => {
    return (body.heat || 0) >= 0.95 && body.burnTime && (Date.now() - body.burnTime) > 2000;
  },

  onBurnStart: (body) => {
    if (!body.burnTime && (body.heat || 0) > 0.5) {
      body.burnTime = Date.now();
      // → he_burning-system.md#onburnstart
      BurningSystem.wakeNearbyBodies(body, 200);
    }
  },

  wakeNearbyBodies: (body, radius = 200) => {
    for (const other of state.bodies) {
      if (other.id === body.id) continue;
      if (other.dead) continue;

      const dist = hypot(other.cx - body.cx, other.cy - body.cy);
      if (dist < radius) {
        other.mergeDelay = 0;   // → he_burning-system.md#wakenearbybodies
        other.mergeTries = 0;
      }
    }
  },

  debugInfo: {
    // → he_burning-system.md#debuginfo
    // THREE COUNTS, ONE WALK. These were three separate .filter() passes over
    // state.bodies to answer three questions about the same array — 3N work for
    // N work, every time the panel refreshed, on the list the physics owns.
    //
    // ru_01: a debug surface that walks the body list three times to describe
    // the body list is the instrument charging the experiment for the reading.
    //
    // The counts are also now MUTUALLY CONSISTENT. Three separate walks could
    // each see a different array if anything mutated between them, and a panel
    // reporting more critical bodies than hot ones is a bug that looks like a
    // physics fault and is not one.
    get counts() {
      let burning = 0, hot = 0, critical = 0;
      for (const b of state.bodies) {
        const h = b.heat || 0;
        if (h > 0.1)  burning++;
        if (h > 0.5)  hot++;
        if (h >= 0.95) critical++;
      }
      return { burning, hot, critical };
    },
    get burningBodies()  { return this.counts.burning; },
    get hotBodies()      { return this.counts.hot; },
    get criticalBodies() { return this.counts.critical; },
  }
};
