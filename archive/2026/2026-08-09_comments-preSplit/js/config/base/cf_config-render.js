// @role: FACTORY DEFAULTS, rendering — target fps, pixel-ratio cap, trail steps and alphas, bloom and glow, the scene switches. Data only, no behaviour
// js/config/base/cf_config-render.js
// FACTORY DEFAULTS - rendering. One of five Base files merged by
// cf_config-index.js.
//
// Data only, no behaviour.
//
// TARGET_FPS IS 60 HERE. It is the shipped default and not a claim about what
// any device delivers; the governors, the pulse and the piano all read the
// live picture and act on it.
//
// TRAIL_ALPHAS CARRIES FIVE ENTRIES AND TRAIL_STEPS IS 2. The tail of the
// array is unreached at the default. That is headroom, not a bug - raising
// TRAIL_STEPS needs alphas already there - but a reader counting entries to
// work out the trail length will get the wrong number.
//
// PIXEL_RATIO_CAP is the ceiling on devicePixelRatio, taken before the
// resolution governor's scale is applied. The two multiply.
export default {
    TARGET_FPS: 60,
    BACKGROUND_COLOR: '#04040c',
    PIXEL_RATIO_CAP: 2,
    TRAIL_STEPS: 2,
    TRAIL_ALPHAS: [1.0, 0.52, 0.24, 0.09, 0.02],
    BLOOM_INTENSITY: 1.0,
    GLOW_INTENSITY: 1.0,
    TRAIL_FADE: 0.5,
    SHOW_STARS: true,
    SHOW_CORONA: true,
    SHOW_ORBITS: false,
    DAY_NIGHT_CYCLE: false
};