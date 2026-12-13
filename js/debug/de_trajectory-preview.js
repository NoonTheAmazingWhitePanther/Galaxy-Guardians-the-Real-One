// → de_trajectory-preview.md#file
// @role: the orbit preview IS FutureCache — it walks the candidate through peekAt() of the already-computed real future. The old standalone integrator was fake physics wearing a pretty line
import { config } from '../core/co_config.js';
import { state, SUN } from '../core/co_state.js';
import { FutureCache } from '../core/co_future-cache.js';
import { PhysicsGov, ManualOverrides } from '../core/co_governor.js';
import { MsProbe } from '../core/co_ms-probe.js';

const SOFT_SUN    = 500;    // → de_trajectory-preview.md#soft-sun
const SOFT_PLANET = 300;    // → de_trajectory-preview.md#soft-planet

export const TrajectoryPreview = {
  _live: false,
  _seed: null,              // → de_trajectory-preview.md#trajectorypreview
  _path: new Map(),
  _fromTick: 0,
  _lastWalked: 0,
  _burnsAt: null,
  _collidesAt: null,

  stats: {
    live: 0, pathTicks: 0, walked: 0, fromTick: 0, toTick: 0,
    burnsAt: -1, collidesAt: -1, splicedLast: 0, msWalk: 0, mode: 'IDLE',
  },

  get enabled() { return ManualOverrides.get('trajPreviewOn', 1) >= 0.5; },

  beginIfChanged(wx, wy, vx, vy, gravMult, radius, nP) {
    const s = this._seed;
    const changed = !s
      || Math.abs(s.wx - wx) >= 2 || Math.abs(s.wy - wy) >= 2
      || s.gravMult !== gravMult || s.nP !== nP;
    if (!changed) return;

    this._seed = { wx, wy, vx, vy, gravMult, radius, nP };
    this._path.clear();
    const seedTick = FutureCache.playheadTick;
    this._path.set(seedTick, { cx: wx, cy: wy, vx, vy });
    this._fromTick = seedTick;
    this._lastWalked = seedTick;
    this._burnsAt = null;
    this._collidesAt = null;
    this._live = true;
  },

  update(msBudget) {
    if (!this._live || !this.enabled || state.bodies.length === 0) return;
    const budget = msBudget != null ? msBudget : ManualOverrides.get('trajPreviewMsBudget', 1.5);
    const t0 = performance.now();
    const burnR2 = SUN.burnRadius * SUN.burnRadius;
    const G = config.GRAV_CONST;
    const substeps = config.SUBSTEPS;
    const dt = PhysicsGov.step / substeps;
    const seed = this._seed;

    let tick = this._lastWalked;
    let cur = this._path.get(tick);
    let walked = 0;

    while (tick < FutureCache.frontierTick) {
      if (performance.now() - t0 > budget) break;
      const next = tick + 1;
      const cached = FutureCache.peekAt(next);
      if (!cached) break;                  // → de_trajectory-preview.md#update

      const others = cached.bodies;
      let px = cur.cx, py = cur.cy, vx = cur.vx, vy = cur.vy;
      let burnt = false;

      for (let sub = 0; sub < substeps; sub++) {
        const sdx = SUN.x - px, sdy = SUN.y - py;
        const sd2 = sdx * sdx + sdy * sdy;
        if (sd2 < burnR2) { this._burnsAt = next; burnt = true; break; }
        const sd = Math.sqrt(sd2) + 0.1;
        let ax = (sdx / sd) * (G * SUN.mass * seed.gravMult / ((sd2 + SOFT_SUN) * seed.nP));
        let ay = (sdy / sd) * (G * SUN.mass * seed.gravMult / ((sd2 + SOFT_SUN) * seed.nP));

        for (let bi = 0; bi < others.length; bi++) {
          const b = others[bi];
          const dx = b.cx - px, dy = b.cy - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > b.mass * 10000) continue;
          const d = Math.sqrt(d2) + 0.1;
          const f = G * b.mass / ((d2 + SOFT_PLANET) * seed.nP);
          ax += (dx / d) * f;
          ay += (dy / d) * f;
          if (this._collidesAt == null && d2 < (b.radius + seed.radius) * (b.radius + seed.radius)) {
            this._collidesAt = next;
          }
        }

        vx = (vx + ax * dt) * config.DAMPING;
        vy = (vy + ay * dt) * config.DAMPING;
        px += vx * dt;
        py += vy * dt;
      }

      cur = { cx: px, cy: py, vx, vy };
      this._path.set(next, cur);
      tick = next;
      walked++;
      if (burnt) break;
    }

    this._lastWalked = tick;
    const ms = performance.now() - t0;
    this.stats.live = 1;
    this.stats.pathTicks = this._path.size;
    this.stats.walked = walked;
    this.stats.fromTick = this._fromTick;
    this.stats.toTick = this._lastWalked;
    this.stats.burnsAt = this._burnsAt != null ? this._burnsAt : -1;
    this.stats.collidesAt = this._collidesAt != null ? this._collidesAt : -1;
    this.stats.msWalk = +ms.toFixed(3);
    this.stats.mode = this._burnsAt != null ? 'BURNS' : (walked > 0 ? 'WALKING' : 'WAITING');
    MsProbe.record('physics.trajectory', ms);
  },

  getPathPoints() {
    if (!this._live) return [];
    const keys = [...this._path.keys()].sort((a, b) => a - b);
    const out = new Array(keys.length);
    for (let i = 0; i < keys.length; i++) {
      const p = this._path.get(keys[i]);
      out[i] = { x: p.cx, y: p.cy };
    }
    return out;
  },

  commit(body) {
    if (!this._live || this._path.size < 2) {
      FutureCache.invalidate();
      this._reset();
      return;
    }
    const offsets = body.particles.map(p => ({
      dx: p.x - body.cx, dy: p.y - body.cy, mass: p.mass, pal: p.pal, isCore: p.isCore,
    }));
    const path = this._path;
    let seq = 0;
    const n = FutureCache.spliceBodyIntoFuture((tick) => {
      const pt = path.get(tick);
      if (!pt) return null;
      const particles = new Array(offsets.length);
      for (let i = 0; i < offsets.length; i++) {
        const o = offsets[i];
        particles[i] = {
          id: `${body.id}_g${seq++}`, x: pt.cx + o.dx, y: pt.cy + o.dy,
          vx: pt.vx, vy: pt.vy, fx: 0, fy: 0,
          mass: o.mass, pal: o.pal, isCore: o.isCore, body: null, dead: false, heat: 0,
        };
      }
      return {
        ...body,
        cx: pt.cx, cy: pt.cy, vx: pt.vx, vy: pt.vy,
        particles,
        springs: body.springs.map(s => ({ ...s })),
      };
    });
    this.stats.splicedLast = n;
    this._reset();
  },

  cancel(bodyId) {
    if (bodyId != null) FutureCache.unspliceBody(bodyId);
    this._reset();
  },

  _reset() {
    this._live = false;
    this._seed = null;
    this._path.clear();
    this.stats.live = 0;
    this.stats.mode = 'IDLE';
  },
};
