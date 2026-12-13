// → ma_base-material.md#file
// @role: THE BASE MATERIAL DECLARATION — what a body is made of. Static,
// shared, never mutated at runtime. Single producer for melt/vapor points,
// thermal response and base color; body.material is the only pointer to it.
// Absorbs PALS (ruling, 2026-09-07): baseColor is now a Material property,
// not a separate palette a body wears independently of what it's made of.
// co_state.js's PALS/PAL_NAMES are no longer read by spawn code — kept in
// place, unread, rather than torn out in the same pass as this file.

// → ma_base-material.md#numbers
// PLACEHOLDER NUMBERS, STILL NOT MEASURED. Previously one sharedThermal
// object spread into all six — six identical-but-for-color materials,
// disclosed as the honest state at the time. This pass gives each material
// its own numbers so springs and thermal response can actually differ —
// but "own numbers" still means chosen to feel distinct against existing
// geometry, not derived from a source and not POCO-measured. Same
// disclosure, now per-material instead of once: nothing below is real
// until it's read off the glass.
//
// springStiffMult / springBreakMult scale config.SPRING_K / config.BREAK_MULT
// at spring-creation time in makeBody (ph_creation.js) — the spring itself
// still reads one flat stiff/breakAt number per pt_springs.md#solvesprings,
// core-immutability intact; only the per-body baked value now varies by
// what the body is made of.
export const MATERIALS = [
    { id: "Ember",   density: 2200, specificHeat: 0.85, meltPoint: 900,  vaporPoint: 1900, springStiffMult: 0.75, springBreakMult: 0.85, baseColor: { hi: "#ffeeaa", mid: "#ff8800", lo: "#5a1800", gc: "255,140,50" }, emitOnMelt: "drip", onVaporize: "burst" },
    { id: "Ocean",   density: 1000, specificHeat: 0.7,  meltPoint: 700,  vaporPoint: 1600, springStiffMult: 0.6,  springBreakMult: 1.1,  baseColor: { hi: "#cceeff", mid: "#0088ff", lo: "#001a44", gc: "60,180,255" }, emitOnMelt: "drip", onVaporize: "burst" },
    { id: "Violet",  density: 3400, specificHeat: 0.4,  meltPoint: 1500, vaporPoint: 2900, springStiffMult: 1.3,  springBreakMult: 0.7,  baseColor: { hi: "#eeccff", mid: "#aa00ff", lo: "#1a0033", gc: "160,60,255" }, emitOnMelt: "drip", onVaporize: "burst" },
    { id: "Emerald", density: 3200, specificHeat: 0.45, meltPoint: 1400, vaporPoint: 2700, springStiffMult: 1.2,  springBreakMult: 0.8,  baseColor: { hi: "#aaffcc", mid: "#00cc66", lo: "#003322", gc: "40,200,120" }, emitOnMelt: "drip", onVaporize: "burst" },
    { id: "Magenta", density: 2600, specificHeat: 0.6,  meltPoint: 1100, vaporPoint: 2200, springStiffMult: 0.9,  springBreakMult: 1.0,  baseColor: { hi: "#ffccee", mid: "#ff0077", lo: "#330011", gc: "255,60,140" }, emitOnMelt: "drip", onVaporize: "burst" },
    { id: "Gold",    density: 5000, specificHeat: 0.95, meltPoint: 1050, vaporPoint: 2500, springStiffMult: 1.1,  springBreakMult: 1.4,  baseColor: { hi: "#ffffaa", mid: "#ddcc00", lo: "#332200", gc: "220,200,60" }, emitOnMelt: "drip", onVaporize: "burst" },
];

export const DEFAULT_MATERIAL = MATERIALS[0];
