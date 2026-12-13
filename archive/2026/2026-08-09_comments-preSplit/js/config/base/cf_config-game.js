// @role: FACTORY DEFAULTS, the world — sun mass and radii, asteroid spawn, tentacle count, and the instructions text. Data only, no behaviour
// js/config/base/cf_config-game.js
// FACTORY DEFAULTS - the world. One of five Base files merged by
// cf_config-index.js.
//
// Data only, no behaviour - but not numbers only. INSTRUCTIONS is a text blob:
// title, disclaimer, controls and tips, all of it presentation copy. It lives
// here because it is a default a shipped build carries, and it is the reason
// this file is the largest of the five and the only one anyone edits for
// reasons other than tuning.
//
// THE DISCLAIMER IS A STANCE, NOT AN APOLOGY: the simulation is stated at
// roughly 23% accurate, designed for emergent fun rather than rigid science.
// A reader meeting the physics constants should meet that sentence first.
//
// AST_SPAWN_INTERVAL is in FRAMES, not milliseconds - it is counted down by
// the tick, so its real-world period moves with the frame rate.
export default {
    SUN_MASS: 182784,
    SUN_RADIUS: 240,
    SUN_BURN_RADIUS: 300,
    AST_SPAWN_INTERVAL: 600,
    AST_MAX: 3,
    TENTACLE_MAX: 18,
    INSTRUCTIONS: {
        title: "Galaxy Guardians: Arcade Sandbox",
        disclaimer: "⚠️ Physics Simulation is ~23% Accurate. Designed for emergent fun, not rigid science!",
        controls: [
            "🖱️ Left Click + Hold: Charge & Spawn Planet",
            "🖱️ Right/Middle Drag: Pan Camera",
            "🖱️ Scroll Wheel: Zoom In/Out",
            "⌨️ [F]: Frame all bodies to fit screen",
            "⌨️ [Space]: Pause / Resume Timeline",
            "⌨️ [+] / [-]: Adjust Simulation Speed"
        ],
        tips: [
            "💡 Drop an Ice Asteroid in the Goldilocks Zone to spark life!",
            "💡 Planets shatter into soft-body debris when they burn."
        ]
    }
};