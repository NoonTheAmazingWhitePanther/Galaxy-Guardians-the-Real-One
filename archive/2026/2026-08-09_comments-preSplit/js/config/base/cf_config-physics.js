// @role: FACTORY DEFAULTS, physics — timestep, substeps, vault size, gravity constant, spring and damping, and the body caps. Data only, no behaviour
// js/config/base/cf_config-physics.js
// FACTORY DEFAULTS - physics. One of five Base files merged by
// cf_config-index.js.
//
// Data only, no behaviour. Two things a reader should not have to derive:
//
// DAMPING IS 1.0, WHICH IS NO DAMPING. The knob exists and is wired; its
// default is the identity. Anything below 1 bleeds velocity every substep.
//
// TIMESTEP IS FIXED AT 1/60 AND IS NOT THE FRAME RATE. The tick integrates
// 1/60 of a second whatever the display is doing; MAX_FRAME_SKIP caps how many
// of those the engine will run to catch up before it gives up and lets time
// slip. A build targeting 30fps still steps at 1/60 here.
//
// MAX_BODIES 800 and MAX_LOOSE_PARTICLES 400 are CEILINGS, not budgets - they
// stop the scene growing without bound, and nothing in them says what the
// device can actually carry.
export default {
    TIMESTEP: 1 / 60,
    MAX_FRAME_SKIP: 16,
    VAULT_SIZE: 48,
    GRAVITY_CONSTANT: 120,
    SPRING_K: 0.40,
    DAMPING: 1.0,
    SUBSTEPS: 4,
    PARTICLE_R: 9,
    BREAK_MULT: 2.8,
    COLLISION_R_BASE_MULT: 1.15,
    MAX_BODIES: 800,
    MAX_LOOSE_PARTICLES: 400
};