// → ph_tick.md#file
// @role: THE PHYSICS TICK — integration, springs, gravity, loose matter, plane merge. 671 lines, named P1 and deliberately unsplit; roughly half the measured frame lives here and gravity alone is 54% at 300 bodies
import { config } from '../core/co_config.js';
import { state, SUN, sunGravMult } from '../core/co_state.js';
import { interBodyCollisions, looseVsPlanets } from './ph_collisions.js';
import { splitDeadParticles } from './ph_creation.js';
import { PhysicsCounter } from '../debug/de_physics-counter.js';
import { QueOps } from '../core/co_que-ops.js';
import { GravityField } from './maps/dynamic/ma_gravity-field.js';
import { MsProbe } from '../core/co_ms-probe.js';
import { BurnMap } from '../heat/maps/dynamic/ma_burn-map.js';
import { TweenGovernor } from '../core/governors/go_tween-governor.js';
import { BurningParticles } from '../rendering/effects/ef_burning-particles.js';
import { BurningSystem } from '../heat/he_burning-system.js';
import { Dormancy } from '../core/co_dormancy.js';
import { ManualOverrides, PhysicsGov } from '../core/co_governor.js';
import { SunGravMap } from './maps/static/ma_sun-grav-map.js';
import { BodyFields, ForceField, ImpactField, LooseFields } from '../core/maps/ma_map-rule.js';
// → ph_tick.md#updatecom
import { FutureCache } from '../core/co_future-cache.js';
import { Nova } from '../rendering/effects/ef_nova.js';

export const updateCOM = (body) => {
  let sx = 0, sy = 0, sm = 0;
  const particles = body.particles;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    if (p.dead) continue;
    sx += p.x * p.mass;
    sy += p.y * p.mass;
    sm += p.mass;
  }
  if (sm > 0) {
    const newCx = sx / sm;
    const newCy = sy / sm;
    if (Number.isFinite(newCx) && Number.isFinite(newCy)) {
      body.cx = newCx;
      body.cy = newCy;
      body.mass = sm;
    }
  }
};

export const integrateParticle = (p, dt, damping) => {
  if (p.dead) return;
  p.vx = (p.vx + (p.fx / p.mass) * dt) * damping;
  p.vy = (p.vy + (p.fy / p.mass) * dt) * damping;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.fx = 0;
  p.fy = 0;
};

// → ph_tick.md#svmap
const _svMap = new Map();
let _svStamp = 0;

const _springView = (body) => {
  const ss = body.springs, ps = body.particles;
  let v = _svMap.get(body.id);
  if (v && v.slen === ss.length && v.plen === ps.length) { v.touch = _svStamp; return v; }
  const n = ss.length;
  v = {
    slen: n, plen: ps.length, touch: _svStamp,
    a: new Int32Array(n), b: new Int32Array(n),
    // → ph_tick.md#springview
    stiff: new Float64Array(n), rest: new Float64Array(n), rest2: new Float64Array(n),
    break2: new Float64Array(n), wA: new Float64Array(n), wB: new Float64Array(n),
  };
  for (let i = 0; i < n; i++) {
    const sp = ss[i];
    if (sp.a < 0 || sp.a >= ps.length || sp.b < 0 || sp.b >= ps.length) { sp.broken = true; continue; }
    const pa = ps[sp.a], pb = ps[sp.b];
    const ma = (pa && pa.mass) || 1, mb = (pb && pb.mass) || 1;
    const tm = ma + mb;
    v.a[i] = sp.a; v.b[i] = sp.b;
    v.stiff[i] = sp.stiff;
    v.rest[i] = sp.restLen; v.rest2[i] = sp.restLen * sp.restLen;
    v.break2[i] = sp.breakAt * sp.breakAt;
    v.wA[i] = mb / tm; v.wB[i] = ma / tm;
  }
  _svMap.set(body.id, v);
  if (_svMap.size > 512) {
    const cut = _svStamp - 4096;
    for (const [k, x] of _svMap) if (x.touch < cut) _svMap.delete(k);
  }
  return v;
};

export const solveSprings = (body, dt) => {
  const ps = body.particles;
  const ss = body.springs;
  const n = ss.length;
  if (!n) return;
  _svStamp++;
  // → ph_tick.md#solvesprings
  const fast = ManualOverrides.get('springFastLen', 0) >= 0.5;

  if (ManualOverrides.get('springSoA', 1) >= 0.5 && body.id != null) {
    const v = _springView(body);
    const va = v.a, vb = v.b, vs = v.stiff, vr = v.rest, vr2 = v.rest2,
          vk2 = v.break2, vwa = v.wA, vwb = v.wB;
    let solved = 0;
    for (let i = 0; i < n; i++) {
      const sp = ss[i];
      if (sp.broken) continue;
      const pa = ps[va[i]], pb = ps[vb[i]];
      if (!pa || !pb || pa.dead || pb.dead) { sp.broken = true; continue; }
      const dx = pb.x - pa.x, dy = pb.y - pa.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > vk2[i]) { sp.broken = true; continue; }
      solved++;
      let s;
      if (fast) {
        s = vs[i] * dt * (d2 - vr2[i]) / (d2 + vr2[i]);
      } else {
        const len = Math.sqrt(d2) || 0.001;
        s = vs[i] * (len - vr[i]) * dt / len;
      }
      const sx = dx * s, sy = dy * s;
      pa.vx += sx * vwa[i];
      pa.vy += sy * vwa[i];
      pb.vx -= sx * vwb[i];
      pb.vy -= sy * vwb[i];
    }
    if (n) PhysicsCounter.add('springsDue', n);
    if (solved) PhysicsCounter.add('springsSolved', solved);
    return;
  }

  let solved = 0;
  for (let i = 0; i < n; i++) {
    const sp = ss[i];
    if (sp.broken) continue;
    if (sp.a < 0 || sp.a >= ps.length || sp.b < 0 || sp.b >= ps.length) {
      sp.broken = true;
      continue;
    }
    const pa = ps[sp.a], pb = ps[sp.b];
    if (!pa || !pb || pa.dead || pb.dead) { sp.broken = true; continue; }
    if (sp.wA === undefined) {
      const tm = pa.mass + pb.mass;
      sp.wA = pb.mass / tm;
      sp.wB = pa.mass / tm;
      sp.breakAt2 = sp.breakAt * sp.breakAt;
      sp.rest2 = sp.restLen * sp.restLen;
    }
    const dx = pb.x - pa.x, dy = pb.y - pa.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > sp.breakAt2) { sp.broken = true; continue; }
    solved++;
    let s;
    if (fast) {
      s = sp.stiff * dt * (d2 - sp.rest2) / (d2 + sp.rest2);
    } else {
      const len = Math.sqrt(d2) || 0.001;
      s = sp.stiff * (len - sp.restLen) * dt / len;
    }
    const sx = dx * s, sy = dy * s;
    pa.vx += sx * sp.wA;
    pa.vy += sy * sp.wA;
    pb.vx -= sx * sp.wB;
    pb.vy -= sy * sp.wB;
  }
  if (n) PhysicsCounter.add('springsDue', n);
  if (solved) PhysicsCounter.add('springsSolved', solved);
};

const _gfOut = { x: 0, y: 0 };    // → ph_tick.md#gfout
const _sunOut = { x: 0, y: 0 };   // → ph_tick.md#sunout
const _ffOut  = { x: 0, y: 0 };   // → ph_tick.md#ffout

// → ph_tick.md#ghostfaron
let _ghostFarOn = false;
const _farNear = [];    // → ph_tick.md#farnear
const _farFx = [];      // → ph_tick.md#farfx
const _farFy = [];

const prepGhostFar = (bodies, gravConst) => {
  _ghostFarOn = false;
  if (!GravityField.ghostMode) return;                           // → ph_tick.md#prepghostfar
  if (ManualOverrides.get('cacheFarCluster', 1) === 0) return;
  const N = bodies.length;
  if (N < 3) return;
  const pad = ManualOverrides.get('cacheFarDist', 400);
  for (let i = 0; i < N; i++) {
    bodies[i]._farIdx = i;
    (_farNear[i] || (_farNear[i] = [])).length = 0;
    _farFx[i] = 0; _farFy[i] = 0;
  }
  for (let i = 0; i < N; i++) {
    const A = bodies[i];
    const rA = (Number.isFinite(A.radius) && A.radius > 0) ? A.radius : 8;
    for (let j = 0; j < N; j++) {
      if (j === i) continue;
      const B = bodies[j];
      const dx = B.cx - A.cx, dy = B.cy - A.cy;
      const d2 = dx * dx + dy * dy;
      if (d2 > B.mass * 10000) continue;
      const rB = (Number.isFinite(B.radius) && B.radius > 0) ? B.radius : 8;
      const thr = rA + rB + pad;
      if (d2 < thr * thr) { _farNear[i].push(B); continue; }
      const d = Math.sqrt(d2) + 0.1;
      const f = (gravConst * B.mass) / (d2 + 300);  // → ph_tick.md#f
      _farFx[i] += (dx / d) * f;
      _farFy[i] += (dy / d) * f;
    }
  }
  _ghostFarOn = true;
};

// → ph_tick.md#gsunmap
let _gSunMap = 0, _gSunExact = 0, _gGrid = 0, _gGhostFar = 0, _gLegacy = 0;

// → ph_tick.md#gnearchecks
let _gNearChecks = 0, _gFarNearChecks = 0, _gLegacyChecks = 0;

export const resetGravityPathMix = () => {
  _gSunMap = _gSunExact = _gGrid = _gGhostFar = _gLegacy = 0;
  _gNearChecks = _gFarNearChecks = _gLegacyChecks = 0;
};
export const gravityPathMix = () => ({ gravSunMap: _gSunMap, gravSunExact: _gSunExact,
  gravGrid: _gGrid, gravGhostFar: _gGhostFar, gravLegacy: _gLegacy,
  gravNearChecks: _gNearChecks, gravFarNearChecks: _gFarNearChecks,
  gravLegacyChecks: _gLegacyChecks });

// → ph_tick.md#applygravity

export const applyGravity = (p, nParticles, gravConst, sunMass, sunX, sunY, bodies, sunGrav) => {
  const gm = (p.body && p.body.gravMult != null) ? p.body.gravMult : sunGrav;
  if (SunGravMap.enabled && SunGravMap.sampleInto(p.x, p.y, _sunOut)) {
    const k = (gravConst * sunMass * gm / nParticles) * p.mass;
    p.fx += _sunOut.x * k;
    p.fy += _sunOut.y * k;
    _gSunMap++;
  } else {
    _gSunExact++;
    const sdx = sunX - p.x, sdy = sunY - p.y;
    const sd2 = sdx * sdx + sdy * sdy;
    const sd = Math.sqrt(sd2) + 0.1;
    const sf = (gravConst * sunMass * gm / (sd2 + 500)) / nParticles;
    p.fx += (sdx / sd) * sf * p.mass;
    p.fy += (sdy / sd) * sf * p.mass;
  }
  if (GravityField.active && GravityField.sampleInto(p.x, p.y, _gfOut)) {
    const scale = p.mass / nParticles;
    p.fx += _gfOut.x * scale;
    p.fy += _gfOut.y * scale;
    const nearChecks = GravityField.gatherNear(p.x, p.y, p.body, _gfOut);
    p.fx += _gfOut.x * scale;
    p.fy += _gfOut.y * scale;

    _gNearChecks += nearChecks;
    _gGrid++;
    return;
  }

  if (_ghostFarOn && p.body && p.body._farIdx != null) {
    const idx = p.body._farIdx;
    p.fx += _farFx[idx] * (p.mass / nParticles);
    p.fy += _farFy[idx] * (p.mass / nParticles);
    const near = _farNear[idx];
    let nChecks = 0;
    for (let ni = 0; ni < near.length; ni++) {
      const b = near[ni];
      const dx = b.cx - p.x, dy = b.cy - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > b.mass * 10000) continue;
      nChecks++;
      const d = Math.sqrt(d2) + 0.1;
      const f = (gravConst * b.mass / (d2 + 300)) / nParticles;
      p.fx += (dx / d) * f * p.mass;
      p.fy += (dy / d) * f * p.mass;
    }
    _gFarNearChecks += nChecks;
    _gGhostFar++;
    return;
  }

  _gLegacy++;
  let checks = 0;
  for (let bi = 0; bi < bodies.length; bi++) {
    const b = bodies[bi];
    if (p.body === b) continue;
    const dx = b.cx - p.x, dy = b.cy - p.y;
    const d2 = dx * dx + dy * dy;
    if (d2 > b.mass * 10000) continue;
    checks++;
    const d = Math.sqrt(d2) + 0.1;
    const f = (gravConst * b.mass / (d2 + 300)) / nParticles;
    p.fx += (dx / d) * f * p.mass;
    p.fy += (dy / d) * f * p.mass;
  }
  _gLegacyChecks += checks;
};

export const tickLoose = (dt) => {
  const _probe = MsProbe.enabled && !GravityField.ghostMode;    // → ph_tick.md#probe
  // → ph_tick.md#tickloose
  if (!GravityField.ghostMode) resetGravityPathMix();
  const _t0 = _probe ? performance.now() : 0;
  const gravConst = config.GRAV_CONST;
  const sunMass = SUN.mass;
  const sunX = SUN.x;
  const sunY = SUN.y;
  const sunBurnR = SUN.burnRadius;
  const sunGrav = sunGravMult;
  const bodies = state.bodies;

  const survivors = [];
  const looseArr = state.loose;
  const maxSurvivors = 350;
  const hardCap = looseArr.length > 400;

  BurnMap.update(SUN, state.novas || [], state.supernovas || []);

  const _loosePaint = LooseFields.enabled && !GravityField.ghostMode;
  if (_loosePaint) LooseFields.clear();

  for (let li = looseArr.length - 1; li >= 0; li--) {
    const lp = looseArr[li];
    if (lp.life <= 0.02) continue;
    PhysicsCounter.add('looseTicked');
    if (hardCap && survivors.length >= maxSurvivors) break;

    const mapHeat = BurnMap.queryHeat(lp.x, lp.y);
    const inBurnZone = mapHeat > 0.1;
    const inCritical = mapHeat > 0.8;

    if (!lp.isBurnt && lp.heat > 0.7 && !inBurnZone) {
      lp.isBurnt = true;
      lp.burnedAt = performance.now();
    }
    if (inCritical) continue;

    if (lp.isBurnt && inBurnZone) {
      lp.life -= lp.meltRate * dt * 2.5;
      const sdx = sunX - lp.x, sdy = sunY - lp.y;
      const sd = Math.sqrt(sdx * sdx + sdy * sdy) + 0.1;
      const escapeFactor = lp.detachSpeed / 15;
      lp.vx += (sdx / sd) * escapeFactor * 0.3 * dt;
      lp.vy += (sdy / sd) * escapeFactor * 0.3 * dt;
    } else if (lp.heat > 0.7) {
      lp.life -= (lp.decay + 0.012) * dt;
    } else if (lp.isBurnt) {
      lp.life -= lp.decay * dt;
    } else {
      lp.life -= lp.isRing ? lp.decay * dt : (lp.decay + 0.008) * dt;
    }

    if (lp.isBurnt) {
      lp.vx += (Math.random() - 0.5) * 0.1 * dt;
      lp.vy += (Math.random() - 0.5) * 0.1 * dt;
    }

    if (inCritical) continue;

    const sdx = sunX - lp.x, sdy = sunY - lp.y;
    const sd2 = sdx * sdx + sdy * sdy;
    const sd = Math.sqrt(sd2) + 0.1;
    const sf = gravConst * sunMass * sunGrav / (sd2 + 500) * 0.04;
    lp.vx += sdx / sd * sf * dt;
    lp.vy += sdy / sd * sf * dt;

    for (let bi = 0; bi < bodies.length; bi++) {
      const b = bodies[bi];
      const dx = b.cx - lp.x, dy = b.cy - lp.y;
      const d2 = dx * dx + dy * dy;
      if (d2 > b.mass * 8000) continue;
      const d = Math.sqrt(d2) + 0.1;
      const f = gravConst * b.mass * (lp.isRing ? 0.01 : 0.06) / (d2 + 150);
      lp.vx += dx / d * f * dt;
      lp.vy += dy / d * f * dt;
    }

    lp.vx *= 0.995;
    lp.vy *= 0.995;
    lp.x += lp.vx * dt;
    lp.y += lp.vy * dt;

    const currentHeat = BurnMap.queryHeat(lp.x, lp.y);
    if (lp.isBurnt) {
      lp.heat = currentHeat > 0.1
        ? Math.min(1, lp.heat + (0.015 * currentHeat) * dt)
        : Math.max(0.5, lp.heat - 0.003 * dt);
    } else {
      lp.heat = currentHeat > 0.1
        ? Math.min(1, lp.heat + (0.02 * currentHeat) * dt)
        : Math.max(0, lp.heat - 0.008 * dt);
    }

    survivors.push(lp);
    if (_loosePaint) LooseFields.mark(lp.x, lp.y, 1);
  }
  state.loose = survivors;
  if (_probe) MsProbe.record('physics.tick.loose', performance.now() - _t0);
};

// → ph_tick.md#mergeplanes
export const mergePlanes = (bodies) => {
  const n = bodies.length;
  const margin = config.COLLISION_R * 4;
  for (let i = 0; i < n; i++) {
    const b = bodies[i];
    if (b.mergeSoft > 0) b.mergeSoft--;
    if ((b.plane | 0) === 0) continue;
    if (b.mergeDelay === undefined) b.mergeDelay = config.PLANE_MERGE_GRACE | 0;
    if (b.mergeDelay > 0) { b.mergeDelay--; continue; }

    let clear = true;
    for (let j = 0; j < n; j++) {
      const o = bodies[j];
      if ((o.plane | 0) !== 0) continue;
      const dx = o.cx - b.cx, dy = o.cy - b.cy;
      const need = o.radius + b.radius + margin;
      if (dx * dx + dy * dy < need * need) { clear = false; break; }
    }

    b.mergeTries = (b.mergeTries | 0) + 1;
    if (clear || b.mergeTries >= (config.PLANE_MERGE_FORCE | 0)) {
      b.plane = 0;
      b.mergeSoft = config.PLANE_MERGE_SOFT | 0;
      const ps = b.particles;
      for (let k = 0; k < ps.length; k++) ps[k].plane = 0;   // → ph_tick.md#k
    } else {
      b.mergeDelay = config.PLANE_MERGE_RETRY | 0;
    }
  }
};

export const tickBodies = (scaledDt) => {
  // → ph_tick.md#tickbodies
  if (!GravityField.ghostMode && ManualOverrides.get('physicsSubstepsLive', 1) >= 1) {
    const want = Math.max(1, Math.min(32, PhysicsGov.substeps | 0));
    if (want && want !== config.SUBSTEPS) config.SUBSTEPS = want;
  }
  const dt = scaledDt / config.SUBSTEPS;
  const bodies = state.bodies;
  const numBodies = bodies.length;
  if (numBodies === 0) return;

  BurningParticles.updateBurningPhysics(scaledDt);

  for (const body of bodies) {
    if (!body.dead) {
      BurningSystem.updateBodyHeat(body);
      BurningSystem.onBurnStart(body);
    }
  }

  const _probe = MsProbe.enabled && !GravityField.ghostMode;
  let _msGrav = 0, _msSpring = 0, _msColl = 0, _t0 = 0;

  const gravConst = config.GRAV_CONST;
  const sunMass = SUN.mass;
  const sunX = SUN.x;
  const sunY = SUN.y;
  const _dampDeclared = config.DAMPING;
  const damping = (_dampDeclared !== 1 && ManualOverrides.get('physicsDampingPerTick', 1) >= 1)
    ? Math.pow(_dampDeclared, 1 / Math.max(1, config.SUBSTEPS))
    : _dampDeclared;
  const sunGrav = sunGravMult;

  const sunSurfaceR = SUN.radius;
  const burnZoneR = SUN.burnRadius;
  const sunSurfaceSq = sunSurfaceR * sunSurfaceR;
  const burnZoneSq = burnZoneR * burnZoneR;

  const nAlives = new Array(numBodies);

  for (let sub = 0; sub < config.SUBSTEPS; sub++) {
    let forceHot = ForceField.hot;
    let ffScale = 1;
    if (forceHot && GravityField.ghostMode) {
      ffScale = ForceField.ghostScale(FutureCache.bufferedAhead + 1);
      if (ffScale < 0.01) forceHot = false;
    }
    if (sub === 0) {
      for (let bi = 0; bi < numBodies; bi++) {
        let n = 0;
        const particles = bodies[bi].particles;
        for (let pi = 0; pi < particles.length; pi++) {
          if (!particles[pi].dead) n++;
        }
        nAlives[bi] = n || 1;
      }
      prepGhostFar(bodies, gravConst);
      if (_probe) SunGravMap.update();
    }

    if (_probe) _t0 = performance.now();
    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];

      if (TweenGovernor.shouldPause(body.id)) continue;

      const coastMult = Dormancy.coastMultiplier(body);
      if (coastMult === 0) continue;
      const bodyDt = coastMult === 1 ? dt : dt * coastMult;
      if (coastMult > 1 && sub === 0) {
        body._coastFromX = body.cx;
        body._coastFromY = body.cy;
        body._coastJump = true;
      }

      const na = nAlives[bi];
      const particles = body.particles;
      for (let pi = 0; pi < particles.length; pi++) {
        const p = particles[pi];
        if (p.dead) continue;
        PhysicsCounter.add('particlesIntegrated');

        applyGravity(p, na, gravConst, sunMass, sunX, sunY, bodies, sunGrav);

        if (forceHot && ForceField.absorbInto(p.x, p.y, _ffOut)) {
          p.fx += _ffOut.x * p.mass * ffScale;
          p.fy += _ffOut.y * p.mass * ffScale;
        }

        p.vx = (p.vx + (p.fx / p.mass) * bodyDt) * damping;
        p.vy = (p.vy + (p.fy / p.mass) * bodyDt) * damping;
        p.x += p.vx * bodyDt;
        p.y += p.vy * bodyDt;
        p.fx = 0;
        p.fy = 0;

        const dx = sunX - p.x, dy = sunY - p.y;
        const sd2 = dx * dx + dy * dy;
        if (sd2 < sunSurfaceSq) {
          p.dead = true;
          p.heat = 1;
          body._burnDied = true;
        } else if (sd2 < burnZoneSq) {
          const dist = Math.sqrt(sd2);
          const proximity = 1 - (dist / burnZoneR);
          p.heat = Math.min(2, p.heat + (0.012 + proximity * 0.0001));
          if (p.heat >= 1.75) {
            p.dead = true;
            body._burnDied = true;
          }
        } else {
          if (p.heat > 0) p.heat = Math.max(0, p.heat - 0.005);
        }
      }
    }

    if (_probe) { const t = performance.now(); _msGrav += t - _t0; _t0 = t; }
    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];
      if (TweenGovernor.shouldPause(body.id)) continue;
      solveSprings(body, dt);
    }

    for (let bi = 0; bi < numBodies; bi++) {
      const body = bodies[bi];
      if (body.heat && body.heat > 0.5) {
        BurningParticles.emit(body, dt);
      }
    }

    if (_probe) { const t = performance.now(); _msSpring += t - _t0; _t0 = t; }
    if (sub === config.SUBSTEPS - 1) interBodyCollisions(scaledDt);
    if (_probe) _msColl += performance.now() - _t0;
  }

  if (_probe) _t0 = performance.now();
  for (let bi = 0; bi < numBodies; bi++) {
    if (TweenGovernor.shouldPause(bodies[bi].id)) continue;
    updateCOM(bodies[bi]);
  }

  BodyFields.tick(bodies);
  if (!GravityField.ghostMode) { ForceField.coolOne(); Nova.tickLife(); }

  for (let bi = 0; bi < numBodies; bi++) {
    const A = bodies[bi];
    if (!A._coastJump) continue;
    A._coastJump = false;
    const x0 = A._coastFromX, y0 = A._coastFromY;
    const dxJ = A.cx - x0, dyJ = A.cy - y0;
    const jump2 = dxJ * dxJ + dyJ * dyJ;
    if (jump2 < 1) continue;
    const rA = (Number.isFinite(A.radius) && A.radius > 0) ? A.radius : 8;
    let bestT = Infinity;
    for (let bj = 0; bj < numBodies; bj++) {
      if (bj === bi) continue;
      const B = bodies[bj];
      if ((B.plane | 0) !== (A.plane | 0)) continue;
      const rB = (Number.isFinite(B.radius) && B.radius > 0) ? B.radius : 8;
      const R = rA + rB;
      const mx = x0 - B.cx, my = y0 - B.cy;
      const b2 = mx * dxJ + my * dyJ;
      const c2 = mx * mx + my * my - R * R;
      if (c2 <= 0) { bestT = 0; break; }
      const disc = b2 * b2 - jump2 * c2;
      if (disc <= 0) continue;
      const t = (-b2 - Math.sqrt(disc)) / jump2;
      if (t >= 0 && t <= 1 && t < bestT) bestT = t;
    }
    if (bestT <= 1) {
      const back = Math.max(0, bestT - 0.02);
      const cx = x0 + dxJ * back, cy = y0 + dyJ * back;
      const ddx = cx - A.cx, ddy = cy - A.cy;
      const ps = A.particles;
      for (let pi = 0; pi < ps.length; pi++) { ps[pi].x += ddx; ps[pi].y += ddy; }
      A.cx = cx; A.cy = cy;
      A.coastHit = true;
      A.coastHitT = bestT;
      Dormancy.wake(A.id);
      const _hx = A.cx, _hy = A.cy;
      QueOps.add({ subject: 'physics', priority: 1, cost: 1, maxLateMs: 150,
                   fn: () => ImpactField.pulse(_hx, _hy, 1) });
    } else if (A.coastHit) {
      A.coastHit = false;
    }
  }
  for (let bi = 0; bi < numBodies; bi++) {
    const body = bodies[bi];
    const ss = body.springs;
    if (!ss) continue;
    let hasActivity = !!body._burnDied;
    body._burnDied = false;
    if (!hasActivity) {
      for (let si = 0; si < ss.length; si++) {
        if (ss[si].broken) { hasActivity = true; break; }
      }
    }
    if (hasActivity) {
      splitDeadParticles(body);
    } else {
      const _bid = body.id;
      QueOps.add({
        subject: 'physics', priority: 1, cost: 2,
        key: `split:${_bid}`,
        staleIf: () => {
          const b = state.bodies.find((x) => x.id === _bid);
          return !b || b.dead || !b.springs;
        },
        fn: () => {
          const b = state.bodies.find((x) => x.id === _bid);
          if (b && !b.dead && b.springs) splitDeadParticles(b);
        }
      });
    }
  }

  let writeIdx = 0;
  for (let bi = 0; bi < numBodies; bi++) {
    if (!bodies[bi].dead) {
      bodies[writeIdx++] = bodies[bi];
    }
  }
  bodies.length = writeIdx;

  mergePlanes(bodies);

  if (state.loose.length >= 5) {
    looseVsPlanets();
  }

  if (_probe) {
    MsProbe.record('physics.tick.gravity',    _msGrav);
    MsProbe.record('physics.tick.springs',    _msSpring);
    MsProbe.record('physics.tick.collisions', _msColl);
    MsProbe.record('physics.tick.cleanup',    performance.now() - _t0);
  }

  if (!GravityField.ghostMode) {
    const mix = gravityPathMix();
    for (const k in mix) if (mix[k]) PhysicsCounter.add(k, mix[k]);
  }
};
