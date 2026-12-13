// → fc_shadow.md#file
// @role: the shadow tick that runs ahead of the sim, on spare frame budget. Never lets the frontier fall behind or overlap itself
import { PhysicsCounter } from '../../debug/de_physics-counter.js';
import { AsteroidsModule } from '../../entities/en_asteroids.js';
import { GravityField } from '../../physics/maps/dynamic/ma_gravity-field.js';
import { tickBodies, tickLoose } from '../../physics/ph_tick.js';
import { config } from '../co_config.js';
import { CacheGov, ManualOverrides, PhysicsGov } from '../co_governor.js';
import { MsProbe } from '../co_ms-probe.js';
import { QueOps } from '../co_que-ops.js';
import { state } from '../co_state.js';
import { HARD_CAP, cloneAsteroids, cloneBodies, cloneLoose } from './fc_util.js';

export const shadow = {
  _shadowTick() {
    const packed = this.packed;
    let working;
    if (packed) {
      // → fc_shadow.md#shadowtick
      if (!this._ws) {
        if (this.bufferedAhead > 0) this.invalidate();
        this._ws = {
          bodies:    cloneBodies(state.bodies),
          loose:     cloneLoose(state.loose),
          asteroids: cloneAsteroids(state.asteroids),
          astTimer:  state.astTimer,
        };
        this._wsSig = this._sig(this._ws.bodies);
        this._wsGen = ++this._genSeq;
        this._liveGen = this._wsGen;
      }
      working = this._ws;
    } else {
      const seed = this._buffer.get(this._frontierTick);
      const seedOk = seed && seed.kind !== 'packed';    // → fc_shadow.md#seedok
      working = seedOk
        ? {
            bodies:    cloneBodies(seed.bodies),
            loose:     cloneLoose(seed.loose),
            asteroids: cloneAsteroids(seed.asteroids),
            astTimer:  seed.astTimer,
          }
        : {
            bodies:    cloneBodies(state.bodies),
            loose:     cloneLoose(state.loose),
            asteroids: cloneAsteroids(state.asteroids),
            astTimer:  state.astTimer,
          };
      if (seed && !seedOk) this.invalidate();
    }

    GravityField.ghostMode = true;
    const liveBodies = state.bodies, liveLoose = state.loose, liveFlashes = state.flashes,
          liveAsteroids = state.asteroids, liveAstTimer = state.astTimer;

    state.bodies    = working.bodies;
    state.loose     = working.loose;
    state.flashes   = [];
    state.asteroids = working.asteroids;
    state.astTimer  = working.astTimer;

    const queueCapture = [];
    QueOps.beginGhostCapture(queueCapture);

    const savedCounters = { ...PhysicsCounter.stats };  // → fc_shadow.md#savedcounters
    const savedSubsteps = config.SUBSTEPS;

    let events = null;
    let resultBodies, resultLoose, resultAsteroids, resultAstTimer;
    let ghostFailed = false;

    try {
      const step = PhysicsGov.step;
      const dirt = ManualOverrides.get('cacheDirtySubsteps', 0);
      if (dirt > 0) config.SUBSTEPS = Math.max(1, Math.round(dirt));
      MsProbe.call('physics.cacheTick', () => {
        tickBodies(step);
        tickLoose(step);
        AsteroidsModule.tick(step);
      });

      events = { flashes: state.flashes, queueOps: queueCapture };

      resultBodies    = state.bodies;
      resultLoose     = state.loose;
      resultAsteroids = state.asteroids;
      resultAstTimer  = state.astTimer;
    } catch (err) {
      ghostFailed = true;
      console.error('[FutureCache] ghost tick threw — future dropped, live sim untouched:', err);
    } finally {
      config.SUBSTEPS = savedSubsteps;
      PhysicsCounter.stats = savedCounters;
      QueOps.endGhostCapture();
      GravityField.ghostMode = false;
      state.bodies    = liveBodies;
      state.loose     = liveLoose;
      state.flashes   = liveFlashes;
      state.asteroids = liveAsteroids;
      state.astTimer  = liveAstTimer;
    }

    if (ghostFailed) {
      this.invalidate();
      return;
    }

    this._frontierTick++;
    if (this.packed && this._ws) {
      this._ws.bodies    = resultBodies;
      this._ws.loose     = resultLoose;
      this._ws.asteroids = resultAsteroids;
      this._ws.astTimer  = resultAstTimer;
      if (this._sigMatches(resultBodies)) {
        this._store(this._frontierTick, this._packEntry(this._wsGen, events));
      } else {
        this._wsSig = this._sig(resultBodies);
        this._wsGen = ++this._genSeq;
        this._store(this._frontierTick, {
          kind: 'key', gen: this._wsGen,
          bodies: cloneBodies(resultBodies),
          loose: cloneLoose(resultLoose),
          asteroids: cloneAsteroids(resultAsteroids),
          astTimer: resultAstTimer, events,
        });
      }
    } else {
      this._store(this._frontierTick, {
        kind: 'key', gen: this._liveGen,
        bodies: resultBodies, loose: resultLoose, asteroids: resultAsteroids,
        astTimer: resultAstTimer, events,
      });
    }
  },

  // → fc_shadow.md#shadow

  _ghostMsEma: 0.5,

  _timedShadowTick() {
    const t0 = performance.now();
    this._shadowTick();
    this._ghostMsEma = this._ghostMsEma * 0.8 + (performance.now() - t0) * 0.2;
  },

  pump(consumed, msBudget, targetAhead) {
    // → fc_shadow.md#pump
    if (!this.active) return 0;
    const cap = Math.min(HARD_CAP, targetAhead);
    const start = performance.now();
    const queGate = ManualOverrides.get('cacheQueGate', 0) >= 1;
    const fits = () =>
      (performance.now() - start) + this._ghostMsEma * 0.75 <= msBudget
      && (!queGate || QueOps.remaining() > 0);

    let steps = 0;

    let owe = Math.min(consumed, Math.max(0, cap - this.bufferedAhead));
    while (owe > 0 && fits()) { this._timedShadowTick(); steps++; owe--; }
    const starved = owe > 0;    // → fc_shadow.md#starved

    if (this.bufferedAhead < cap && fits()) { this._timedShadowTick(); steps++; }

    if (steps === 0 && this.bufferedAhead < cap) this._ghostMsEma *= 0.98;

    CacheGov.reportFill(starved);
    return steps;
  },

};
