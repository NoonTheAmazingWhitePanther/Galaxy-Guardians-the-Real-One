// → pt_gravity.md#file
// @role: THE FOUR GRAVITY PATHS — sun map or sun exact, then grid, ghost-far cluster or the legacy all-pairs fallback; every path counts itself so the mix is reportable

import { ManualOverrides } from '../../core/co_governor.js';
import { GravityField } from '../maps/dynamic/ma_gravity-field.js';
import { SunGravMap } from '../maps/static/ma_sun-grav-map.js';

const _gfOut  = { x: 0, y: 0 };   // → pt_gravity.md#gfout
const _sunOut = { x: 0, y: 0 };   // → pt_gravity.md#sunout

// → pt_gravity.md#ghostfaron
let _ghostFarOn = false;
const _farNear = [];   // → pt_gravity.md#farnear
const _farFx = [];     // → pt_gravity.md#farfx
const _farFy = [];

// → pt_gravity.md#gsunmap
let _gSunMap = 0, _gSunExact = 0, _gGrid = 0, _gGhostFar = 0, _gLegacy = 0;
// → pt_gravity.md#gnearchecks
let _gNearChecks = 0, _gFarNearChecks = 0, _gLegacyChecks = 0;

export const resetGravityPathMix = () => {
  _gSunMap = _gSunExact = _gGrid = _gGhostFar = _gLegacy = 0;
  _gNearChecks = _gFarNearChecks = _gLegacyChecks = 0;
};

export const gravityPathMix = () => ({
  gravSunMap: _gSunMap, gravSunExact: _gSunExact, gravGrid: _gGrid,
  gravGhostFar: _gGhostFar, gravLegacy: _gLegacy,
  gravNearChecks: _gNearChecks, gravFarNearChecks: _gFarNearChecks,
  gravLegacyChecks: _gLegacyChecks,
});

export function prepGhostFar(bodies, gravConst) {
  _ghostFarOn = false;
  if (!GravityField.ghostMode) return;                       // → pt_gravity.md#prepghostfar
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
      const f = (gravConst * B.mass) / (d2 + 300);            // → pt_gravity.md#f
      _farFx[i] += (dx / d) * f;
      _farFy[i] += (dy / d) * f;
    }
  }
  _ghostFarOn = true;
}

// → pt_gravity.md#applygravity
export function applyGravity(p, nParticles, gravConst, sunMass, sunX, sunY, bodies, sunGrav) {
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
}
