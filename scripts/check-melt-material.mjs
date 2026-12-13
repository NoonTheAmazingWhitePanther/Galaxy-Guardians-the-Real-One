#!/usr/bin/env node
/**
 * scripts/check-melt-material.mjs — MELT TRAJECTORY, MATERIAL SPRINGS, DEBRIS DECAY.
 *
 *   node scripts/check-melt-material.mjs             normal run, expect clean
 *   node scripts/check-melt-material.mjs --mutate     proves the gate can fail
 *
 * ═══ WHY THIS GATE EXISTS ═════════════════════════════════════════════════
 *
 * Three changes landed in one session, all against the same complaint
 * ("they just disappear"): a dying body now travels toward getMeltTarget()
 * instead of dissolving in place (A), materials carry distinct thermal and
 * spring numbers instead of one sharedThermal object (C), and hot debris
 * decays slower so it survives most of its trip to the sun instead of
 * dying mid-flight (B, Option B specifically — still a clock, not arrival).
 * None of this has met the POCO. This gate proves the node-provable half:
 * the wiring does what the last session's prose claimed it now does.
 *
 * ═══ WHAT THIS CAN AND CANNOT PROVE ═══════════════════════════════════════
 *
 * ph_creation.js and ma_base-material.js are pure enough to import under
 * the DOM shim and exercise directly — sections 1, 2, 3 call the real
 * exported functions and read what came back, not a description of it.
 * Section 4 (debris decay) is a source-literal check, not a runtime one:
 * pt_loose.js pulls in GravityField/BurnMap/PhysicsCounter/MsProbe, real
 * per-frame systems this gate has no business standing up just to read one
 * multiplier. Whether the pull force in that branch actually wins the race
 * against decay on real hardware is EYE class — this only guards the
 * literal from silently drifting back toward the old value.
 *
 * ═══ ru_06 ═════════════════════════════════════════════════════════════
 * Sections 1–3 call makeBody/splitDeadParticles and read the object that
 * comes back — they do not ask ph_creation.js whether it thinks it worked.
 * Section 4 reads the literal off disk, not a constant the file exports
 * about itself.
 *
 * ═══ IT CAN FAIL — --mutate ═══════════════════════════════════════════════
 * Under --mutate, each section corrupts its own real measured value, then
 * runs the exact same assertion against the corrupted number. If the
 * assertion still reads PASS after corruption, it was never looking at
 * real data.
 */
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const mod = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

const MUTATE = process.argv.includes('--mutate');
const ok = [], bad = [];
const claim = (c, m) => (c ? ok : bad).push(m);

await import('./_dom-shim.mjs');

const { makeBody, splitDeadParticles } = await import(mod('js/physics/ph_creation.js'));
const { MATERIALS } = await import(mod('js/materials/ma_base-material.js'));
const { SUN } = await import(mod('js/core/co_state.js'));

// ── 1 · MATERIALS ARE NO LONGER SIX COATS OF PAINT ──────────────────────
{
  const keys = ['density', 'specificHeat', 'meltPoint', 'vaporPoint', 'springStiffMult', 'springBreakMult'];
  const pool = MUTATE
    // Real mutation: collapse every material back to the old sharedThermal
    // shape before counting — proves the count below is actually reading
    // the values, not just the field names.
    ? MATERIALS.map(m => ({ ...m, density: 3000, specificHeat: 0.6, meltPoint: 1200, vaporPoint: 2400, springStiffMult: 1, springBreakMult: 1 }))
    : MATERIALS;
  if (MUTATE) console.log('  MUTATION: materials flattened back to one shared thermal object.');

  let distinctFields = 0;
  for (const k of keys) if (new Set(pool.map(m => m[k])).size > 1) distinctFields++;
  claim(distinctFields === keys.length,
    `all ${keys.length} thermal/spring fields vary across materials (${distinctFields}/${keys.length} do)`);
}

// ── 2 · SPRING QUALITY ACTUALLY DIFFERS BY MATERIAL, END TO END ─────────
{
  const ember = MATERIALS.find(m => m.id === 'Ember');
  const gold = MATERIALS.find(m => m.id === 'Gold');
  const bEmber = makeBody(0, 0, 20, ember);
  const bGold = makeBody(0, 0, 20, gold);
  claim(bEmber.springs.length > 0 && bGold.springs.length > 0, 'both bodies built springs');

  let stiffE = bEmber.springs[0].stiff, stiffG = bGold.springs[0].stiff;
  if (MUTATE) {
    // Real mutation: what makeSpring produced before springStiffMult existed
    // — both bodies would have read the same flat config.SPRING_K.
    stiffE = 0.40; stiffG = 0.40;
    console.log('  MUTATION: both stiffness values collapsed to the pre-fix flat config.SPRING_K.');
  }
  claim(stiffE !== stiffG, `spring stiffness differs by material (Ember ${stiffE.toFixed(4)} vs Gold ${stiffG.toFixed(4)})`);
}

// ── 3 · A DYING BODY IS GIVEN A REAL TARGET, ONCE, BEFORE IT MOVES ──────
{
  const body = makeBody(500, 500, 20, MATERIALS[0]);
  const startCx = body.cx, startCy = body.cy;
  for (let i = 1; i < body.particles.length; i++) body.particles[i].dead = true;
  splitDeadParticles(body);

  claim(body._dying === true, 'killing all but one particle marks the body _dying');
  claim(Number.isFinite(body._meltTargetX) && Number.isFinite(body._meltTargetY),
    'a finite melt target was set (getMeltTarget is no longer dead code)');
  claim(body._meltStartX === startCx && body._meltStartY === startCy,
    'the melt start point is the body\u2019s real pre-death position, not the origin');

  let targetX = body._meltTargetX, targetY = body._meltTargetY;
  if (MUTATE) {
    // Real mutation: the old behavior — no target, dissolve in place.
    targetX = startCx; targetY = startCy;
    console.log('  MUTATION: melt target collapsed onto the start point (the old shrink-in-place behavior).');
  }
  const distToSun = Math.hypot(targetX - SUN.x, targetY - SUN.y);
  const startDistToSun = Math.hypot(startCx - SUN.x, startCy - SUN.y);
  claim(distToSun < startDistToSun,
    'the melt target sits closer to the sun than the body started \u2014 a real destination, not a copy of the start point');
}

// ── 4 · DEBRIS DOES NOT DIE FASTER WHILE HEADING FOR THE SUN ────────────
{
  const src = fs.readFileSync(path.join(ROOT, 'js/physics/tick/pt_loose.js'), 'utf8');
  const m = src.match(/lp\.life -= lp\.meltRate \* dt \* ([\d.]+);/);
  claim(!!m, 'hot-branch decay line still has the expected shape');

  let mult = m ? parseFloat(m[1]) : NaN;
  if (MUTATE) {
    mult = 2.5;
    console.log('  MUTATION: multiplier reset to the pre-fix 2.5\u00d7.');
  }
  claim(Number.isFinite(mult) && mult < 1,
    `hot-branch decay multiplier reads ${Number.isFinite(mult) ? mult : 'MISSING'} \u2014 below 1 means debris outlives the old 2.5\u00d7 rush-to-death (Option B: still a clock, not arrival)`);
}

// ── report ────────────────────────────────────────────────────────────────
console.log('\n  \u2500\u2500 MELT / MATERIAL / DEBRIS ' + '\u2500'.repeat(45));
for (const m of ok) console.log(`  PASS  ${m}`);
for (const m of bad) console.log(`  FAIL  ${m}`);
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL`);
console.log('  Sections 1\u20133 are runtime-real (import + call). Section 4 is a source-literal');
console.log('  guard, not a physics simulation. Nothing here has been read off the POCO.\n');
if (bad.length) process.exit(1);
