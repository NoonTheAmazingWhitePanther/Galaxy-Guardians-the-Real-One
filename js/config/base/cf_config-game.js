// @role: FACTORY DEFAULTS, the world — sun mass and radii, asteroid spawn, tentacle count, and the instructions text. Data only, no behaviour
// → cf_config-game.md#file
export default {
    SUN_MASS: 182784,
    SUN_RADIUS: 240,
    SUN_BURN_RADIUS: 300,
    AST_SPAWN_INTERVAL: 600,
    AST_MAX: 3,
    TENTACLE_MAX: 18,
    INSTRUCTIONS: {
        title: "SYANIN: Arcade Sandbox",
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