// @role: FACTORY DEFAULTS, rendering — target fps, pixel-ratio cap, trail steps and alphas, bloom and glow, the scene switches. Data only, no behaviour
// → cf_config-render.md#file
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