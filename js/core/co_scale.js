// → co_scale.md#file
// @role: what one pixel IS — L metres per pixel, K kilograms per mass unit, T real seconds per engine second. Three constants and not two, because density is scale-invariant
import { config } from './co_config.js';
import { SUN } from './co_state.js';
import { ManualOverrides } from './co_governor.js';

// → co_scale.md#real
export const REAL = {
  G:        6.67430e-11,
  M_SUN:    1.98892e30,
  R_SUN:    6.957e8,
  AU:       1.495979e11,
  YEAR:     3.15576e7,
  RHO_SUN:  1410.14,
};

// → co_scale.md#classes
const CLASSES = [
  { max: 1e2,  name: 'diffuse cloud' },
  { max: 1e4,  name: 'main-sequence star' },
  { max: 1e6,  name: 'dense/evolved star' },
  { max: 1e8,  name: 'sub-degenerate object' },
  { max: 1e12, name: 'white dwarf' },
  { max: 1e15, name: 'ultra-dense degenerate' },
  { max: Infinity, name: 'neutron star or denser' },
];

// → co_scale.md#source-stamp
export const SOURCE_STAMP = {
  GRAV_CONST: 120,
  SUN_MASS:   182784,
  TIMESTEP:   1 / 60,
};

export const Scale = {

  // → co_scale.md#scale
  sources() {
    return {
      G:        config.GRAV_CONST,
      sunMass:  SUN.mass,
      sunRadius: SUN.radius,
      timestep: config.TIMESTEP ?? (1 / 60),
    };
  },

  constants() {
    const { G: Ge, sunMass: Me, sunRadius: Re, timestep } = this.sources();
    const L = REAL.R_SUN / Re;                                    // → co_scale.md#l
    const T = Math.sqrt((Me * Ge * L * L * L) / (REAL.G * REAL.M_SUN));
    const K = (Ge * L * L * L) / (REAL.G * T * T);
    return { L, K, T, tickSeconds: T * timestep };
  },

  metres(px)         { return px * this.constants().L; },
  km(px)             { return px * this.constants().L / 1000; },
  pixels(metres)     { return metres / this.constants().L; },
  au(px)             { return px * this.constants().L / REAL.AU; },
  pxPerAu()          { return REAL.AU / this.constants().L; },
  kg(massUnits)      { return massUnits * this.constants().K; },
  seconds(engineSec) { return engineSec * this.constants().T; },
  days(engineSec)    { return engineSec * this.constants().T / 86400; },

  subPixelMetres()  { return this.constants().L / 100; },

  gravityAt(px) {
    const { G: Ge, sunMass: Me } = this.sources();
    const { L, T } = this.constants();
    if (px <= 0) return Infinity;
    return (Ge * Me / (px * px)) * (L / (T * T));
  },

  orbitalSpeedAt(px) {
    const { G: Ge, sunMass: Me } = this.sources();
    const { L, T } = this.constants();
    if (px <= 0) return Infinity;
    return Math.sqrt(Ge * Me / px) * (L / T);
  },

  orbitalPeriodAt(px) {
    const v = this.orbitalSpeedAt(px);
    return v > 0 ? (2 * Math.PI * this.metres(px)) / v : Infinity;
  },

  star() {
    const { sunMass: Me, sunRadius: Re } = this.sources();
    const { L, K } = this.constants();
    const m = Me * K, r = Re * L;
    const rho = m / ((4 / 3) * Math.PI * r * r * r);
    return {
      massKg: m,
      solarMasses: m / REAL.M_SUN,
      radiusM: r,
      radiusKm: r / 1000,
      solarRadii: r / REAL.R_SUN,
      density: rho,
      densityVsSun: rho / REAL.RHO_SUN,
      className: (CLASSES.find(c => rho < c.max) || CLASSES[CLASSES.length - 1]).name,
      isSunLike: Math.abs(rho / REAL.RHO_SUN - 1) < 0.02,
    };
  },

  representable() {
    const { L } = this.constants();
    const MIN_BODY_PX = 27;                   // → co_scale.md#min-body-px
    const floorM = MIN_BODY_PX * L;           // → co_scale.md#floorm
    const bodies = {
      earth:   6.371e6,
      neptune: 2.4622e7,
      jupiter: 6.9911e7,
    };
    const out = {};
    for (const [k, rM] of Object.entries(bodies)) {
      // → co_scale.md#representable
      out[k] = { radiusPx: rM / L, meshable: rM / L >= MIN_BODY_PX - 1e-9 };
    }
    return {
      metresPerPixel: L,
      minBodyPx: MIN_BODY_PX,
      smallestMeshableRadiusM: floorM,
      smallestMeshableKm: floorM / 1000,
      bodies: out,
      sunRadiusForEarth: Math.ceil(REAL.R_SUN / (bodies.earth / MIN_BODY_PX)),
    };
  },

  geometryWarnings() {
    const Re = this.sources().sunRadius;
    const w = [];
    if (Re >= SUN.burnRadius) {
      w.push(`SUN.radius ${Re} ≥ SUN.burnRadius ${SUN.burnRadius} — the burn zone is INSIDE the star.`);
    }
    // → co_scale.md#geometrywarnings
    const span = ManualOverrides.get('sunMapSpan', 12000);
    if (Re * 6 > span) {
      w.push(`camera clamp ±${(Re * 6).toLocaleString()} px exceeds the map anchor span ${span.toLocaleString()} px — bodies can leave every grid.`);
    }
    return w;
  },

  report() {
    const { L, K, T, tickSeconds } = this.constants();
    const s = this.star();
    const r = this.representable();
    const warn = this.geometryWarnings();
    return [
      `1 px            ${(L / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 })} km   (${L.toFixed(1)} m)`,
      `1 sub-px (0.01) ${this.subPixelMetres().toFixed(1)} m`,
      `1 mass unit     ${K.toExponential(4)} kg`,
      `1 engine sec    ${T.toFixed(2)} real s`,
      `1 tick          ${tickSeconds.toFixed(4)} real s`,
      ``,
      `star            ${s.className}`,
      `  radius        ${s.radiusKm.toLocaleString(undefined, { maximumFractionDigits: 0 })} km  (${s.solarRadii.toFixed(3)} R☉)`,
      `  mass          ${s.massKg.toExponential(4)} kg  (${s.solarMasses.toFixed(4)} M☉)`,
      `  density       ${s.density.toLocaleString(undefined, { maximumFractionDigits: 1 })} kg/m³  (${s.densityVsSun.toFixed(2)}× Sun)`,
      ``,
      `1 AU            ${this.pxPerAu().toLocaleString(undefined, { maximumFractionDigits: 0 })} px`,
      s.isSunLike
        ? `OUR SUN \u2713 — mass, radius and density all match by construction.`
        : `NOT sun-like — density is ${s.densityVsSun.toFixed(2)}\u00d7 our star.`,
      ``,
      `smallest meshable body   ${(r.smallestMeshableKm).toLocaleString(undefined,{maximumFractionDigits:0})} km radius (${r.minBodyPx} px)`,
      `  Earth    ${r.bodies.earth.radiusPx.toFixed(2)} px  ${r.bodies.earth.meshable ? '\u2713' : '\u2717 sub-mesh, cannot be simulated'}`,
      `  Jupiter  ${r.bodies.jupiter.radiusPx.toFixed(0)} px  ${r.bodies.jupiter.meshable ? '\u2713' : '\u2717'}`,
      ...warn.map(w => `\u26a0 ${w}`),
    ].join('\n');
  },
};

if (typeof window !== 'undefined') window._Scale = Scale;
export default Scale;
