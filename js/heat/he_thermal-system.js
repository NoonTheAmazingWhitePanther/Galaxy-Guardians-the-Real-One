// → he_thermal-system.md#file
// @role: THE SINGLE HEAT PRODUCER. Structural death (pt_integrate.js),
// per-particle color (re_particle-management.js) and body-glow tint
// (re_bodies.js) all read through this — nothing downstream computes its
// own copy of "how hot is it here."
//
// he_burning-system.js is NOT retired by this file. Its body.heat lerp
// keeps running, still on its own uncorrected clock, but nothing renders
// it anymore — every color read this session now goes through here
// instead. Its one real remaining job is BurningSystem.onBurnStart's
// wakeNearbyBodies dormancy call, still wired in ph_tick.js, untouched,
// because losing that silently was a worse outcome than leaving a known,
// disclosed loose end. Full RECREATE of that file — folding
// wakeNearbyBodies in here and archiving the rest — is follow-up work,
// not this pass.

import { BurnMap } from './maps/dynamic/ma_burn-map.js';

// → he_thermal-system.md#scale
// PLACEHOLDER NUMBERS, NOT MEASURED. BurnMap's 0..1 field needs a Celsius
// endpoint at each end to mean anything. -20C for "cold of space" is a
// game-flavored choice, not the real ~-270C background — deliberately
// milder so ordinary numbers stay readable. 6000C at BurnMap==1 is
// roughly photosphere-scale. Neither is device-measured or physically
// literal; both are a starting point.
export const SPACE_COLD_C = -20;
export const SUN_HOT_C = 6000;

// → he_thermal-system.md#collisionheat
// Same caveat. A full-strength impact (h=1 in the old 0..1 collision
// formula) now reads as a 150C bump — chosen to feel like friction warming
// a surface, not a second melt mechanism competing with the sun.
export const COLLISION_HEAT_C = 150;

export const ThermalSystem = {
    // → he_thermal-system.md#ambientc
    // THE producer. Reads BurnMap at a world position and returns Celsius.
    // Nova and supernova heat flow through this the same as the sun does,
    // because BurnMap already paints all three — a real, disclosed change
    // from before, where only cosmetic body.heat saw nova heat and nothing
    // structural did.
    ambientC(worldX, worldY) {
        const f = BurnMap.queryHeat(worldX, worldY);
        return SPACE_COLD_C + f * (SUN_HOT_C - SPACE_COLD_C);
    },

    // → he_thermal-system.md#stepparticleheat
    // dt-correct exponential approach toward ambientC, using the body's
    // Material.specificHeat instead of a flat, unnamed lerp constant. This
    // is the corrected replacement for he_burning-system.js's old
    // heatLerpSpeed — same shape, now physically named, now dt-normalized
    // so it can't saturate in a fixed frame count regardless of framerate.
    stepParticleHeat(p, ambientC, material, dt) {
        const k = (material && material.specificHeat) || 0.6;
        const factor = 1 - Math.exp(-k * dt);
        p.heat += (ambientC - p.heat) * factor;
    },

    // → he_thermal-system.md#meltfraction
    // 0 at cold, 1 at the material's meltPoint, keeps rising toward
    // vaporPoint. The one place absolute Celsius becomes a 0..1-shaped
    // number — renderers threshold against this, never against raw
    // Celsius, never against the old 0..1 constants directly.
    meltFraction(tempC, material) {
        const mp = (material && material.meltPoint) || 1200;
        const span = mp - SPACE_COLD_C;
        if (span <= 0) return 0;
        return (tempC - SPACE_COLD_C) / span;
    },
};
