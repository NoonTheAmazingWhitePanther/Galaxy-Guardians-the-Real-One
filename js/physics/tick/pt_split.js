// → pt_split.md#file
// @role: THE AFTERMATH — bodies that lost a particle or broke a spring split now, the quiet ones split later through QueOps, and the dead are compacted out in place

import { state, DYING_FRAMES } from '../../core/co_state.js';
import { QueOps } from '../../core/co_que-ops.js';
import { splitDeadParticles } from '../ph_creation.js';
import { AnimOps } from '../../core/co_anim-ops.js';
import { lerp } from '../../core/co_math.js';

// → pt_split.md#splitchangedbodies
export function splitChangedBodies(bodies, numBodies) {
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
      continue;
    }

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
      },
    });
  }
}

// → pt_split.md#compactdead
export function compactDead(bodies, numBodies) {
  let writeIdx = 0;
  for (let bi = 0; bi < numBodies; bi++) {
    const b = bodies[bi];
    // → pt_split.md#dying-promotion
    // THE ONLY PLACE _dying BECOMES dead. splitDeadParticles starts the melt
    // sequence and never finishes it — compactDead already runs unconditionally
    // every tick, so it is the one place that can ask AnimOps "is it done yet"
    // without a second scheduler owning the same question.
    if (b._dying && !b.dead) {
      // → pt_split.md#melt-trajectory
      // Runs every tick regardless of isDone, same as the fade/shrink in
      // re_bodies.js reads DYING_FRAMES on its own clock. updateCOM (called
      // earlier this same tick, ph_tick.md#com) will have already pulled
      // b.cx/cy back toward whatever's left of the particle centroid — this
      // write happens after it and wins for render. Next tick updateCOM
      // pulls it again and this overwrites it again; the fixed start/target
      // and monotonic t mean that race is harmless, not accidental.
      if (Number.isFinite(b._meltTargetX)) {
        const idx = AnimOps.index(`melt.${b.id}`);
        const t = Math.min(1, idx / Math.max(1, DYING_FRAMES - 1));
        b.cx = lerp(b._meltStartX, b._meltTargetX, t);
        b.cy = lerp(b._meltStartY, b._meltTargetY, t);
      }
      if (AnimOps.isDone(`melt.${b.id}`)) {
        AnimOps.unregister(`melt.${b.id}`);
        b.dead = true;
      } else {
        bodies[writeIdx++] = b;
        continue;
      }
    }
    if (!b.dead) bodies[writeIdx++] = b;
  }
  bodies.length = writeIdx;
}
