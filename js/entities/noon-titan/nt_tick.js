// → nt_tick.md#file
// @role: what it DOES — the orbit tick, THE SIEGE (how a Titan is actually hurt), target picking, firing and the shots in flight

import { state, SUN, sunGravMult } from '../../core/co_state.js';
import { ORBIT_MULT, ORBIT_WOBBLE, SPEED_HUNT, SPEED_RAGE, MAX_SHOTS, FIRE_EVERY_MS, RAGE_EVERY_MS, TITAN_R, ARMOR_VREL, ENERGY_PER_HP, RESTITUTION, HIT_COOLDOWN_MS, MAX_IMPACTS, IMPACT_MS, SHOT_SPEED, SHOT_R, SHOT_LIFE_MS, FENCE_MULT } from './nt_consts.js';
export const TICK = {
  // → nt_tick.md#tick
  tick(dtMs) {
    if (!this.active) return;
    const now = performance.now();

    if (this._shout && now > this._shoutUntil) this._shout = null;

    // → nt_tick.md#tick
    if (this.phase === 'provoked' && !this._shout) this.phase = 'hunting';

    const raging = this.phase === 'enraged';
    const dead   = this.phase === 'spent';

    if (!dead) {
      this._lastX = this.x; this._lastY = this.y;
      this._theta  += (raging ? SPEED_RAGE : SPEED_HUNT) * dtMs;
      this._breath += 0.0011 * dtMs;
      const r = SUN.radius * ORBIT_MULT * (1 + Math.sin(this._breath) * ORBIT_WOBBLE);
      this.x = Math.cos(this._theta) * r;
      this.y = Math.sin(this._theta) * r;
      this._tvx = this.x - this._lastX;
      this._tvy = this.y - this._lastY;
    }

    if (!dead && (this.phase === 'hunting' || raging)) {
      this._target = this._nearestLivePlanet();
      const every = raging ? RAGE_EVERY_MS : FIRE_EVERY_MS;
      if (this._target && now - this._fireAt >= every && this._shots.length < MAX_SHOTS) {
        this._fireAt = now;
        this._fire(this._target);
      }
    }

    this._tickShots(dtMs);
    if (!dead) this._tickSiege(now);
    for (let i = this._impacts.length - 1; i >= 0; i--) {
      if (now > this._impacts[i].until) this._impacts.splice(i, 1);
    }
  },

  _tickSiege(now) {
    const bodies = state.bodies;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (!b || b.dead) continue;

      const dx = b.cx - this.x, dy = b.cy - this.y;
      const reach = TITAN_R + (b.radius || 0);
      const d2 = dx * dx + dy * dy;
      if (d2 > reach * reach) continue;

      const id = b.id != null ? b.id : i;
      if ((this._hitCd.get(id) || 0) > now) continue;
      this._hitCd.set(id, now + HIT_COOLDOWN_MS);

      const d = Math.sqrt(d2) || 1;
      const nx = dx / d, ny = dy / d;       // → nt_tick.md#ny

      // → nt_tick.md#ticksiege
      let sx = 0, sy = 0, sm = 0;
      const ps = b.particles || [];
      for (let k = 0; k < ps.length; k++) {
        const p = ps[k];
        if (p.dead) continue;
        sx += p.vx * p.mass; sy += p.vy * p.mass; sm += p.mass;
      }
      if (sm <= 0) continue;
      const bvx = sx / sm, bvy = sy / sm;

      const rvx = bvx - this._tvx, rvy = bvy - this._tvy;
      const closing = -(rvx * nx + rvy * ny);
      if (closing <= 0) continue;

      const vrel = Math.hypot(rvx, rvy);
      const energy = 0.5 * sm * vrel * vrel;

      let dmg = 0;
      if (vrel >= ARMOR_VREL) {
        dmg = energy / ENERGY_PER_HP;
        this.damage(dmg);
      }

      for (let k = 0; k < ps.length; k++) {
        const p = ps[k];
        if (p.dead) continue;
        const pc = (p.vx - this._tvx) * nx + (p.vy - this._tvy) * ny;
        if (pc < 0) {
          p.vx -= (1 + RESTITUTION) * pc * nx;
          p.vy -= (1 + RESTITUTION) * pc * ny;
        }
        p.x += nx * 2; p.y += ny * 2;
      }

      if (this._impacts.length >= MAX_IMPACTS) this._impacts.shift();
      this._impacts.push({
        x: b.cx, y: b.cy, until: now + IMPACT_MS,
        vrel, energy, dmg, weak: vrel < ARMOR_VREL
      });
      state.flashes.push({
        x: b.cx, y: b.cy, r: (b.radius || 8) * 2, t: 0, life: 14,
        color: dmg > 0 ? '#ffd27a' : '#8899aa'
      });
    }
  },

  _nearestLivePlanet() {
    let best = null, bestD2 = Infinity;
    const bodies = state.bodies;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (!b || b.dead) continue;
      const dx = b.cx - this.x, dy = b.cy - this.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) { bestD2 = d2; best = b; }
    }
    return best;
  },

  _fire(target) {
    const dx = target.cx - this.x, dy = target.cy - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const lead = dist / SHOT_SPEED;                        // → nt_tick.md#lead
    const px = target.cx + (target.vx || 0) * lead;
    const py = target.cy + (target.vy || 0) * lead;
    const ax = px - this.x, ay = py - this.y;
    const al = Math.hypot(ax, ay) || 1;
    this._shots.push({
      x: this.x, y: this.y,
      vx: (ax / al) * SHOT_SPEED,
      vy: (ay / al) * SHOT_SPEED,
      born: performance.now()
    });
  },

  _tickShots(dtMs) {
    const now   = performance.now();
    const fence = SUN.radius * FENCE_MULT;
    const sunR  = SUN.radius;
    const G     = 0.8;
    const bodies = state.bodies;

    for (let i = this._shots.length - 1; i >= 0; i--) {
      const s = this._shots[i];

      // → nt_tick.md#tickshots
      const sdx = -s.x, sdy = -s.y;
      const sd  = Math.hypot(sdx, sdy) || 1;
      if (sd > sunR) {
        const f = (G * SUN.mass * sunGravMult) / (sd * sd);
        s.vx += (sdx / sd) * f * 0.016;
        s.vy += (sdy / sd) * f * 0.016;
      }
      s.x += s.vx;
      s.y += s.vy;

      if (sd < sunR || sd > fence || now - s.born > SHOT_LIFE_MS) {
        this._shots.splice(i, 1);
        continue;
      }

      let hit = false;
      for (let j = 0; j < bodies.length; j++) {
        const b = bodies[j];
        if (!b || b.dead) continue;
        const dx = b.cx - s.x, dy = b.cy - s.y;
        const rr = (b.radius + SHOT_R);
        if (dx * dx + dy * dy <= rr * rr) {
          b.dead = true;
          state.flashes.push({ x: b.cx, y: b.cy, r: b.radius * 3, t: 0, life: 18, color: '#ff8a5c' });
          hit = true;
          break;
        }
      }
      if (hit) this._shots.splice(i, 1);
    }
  },
};
