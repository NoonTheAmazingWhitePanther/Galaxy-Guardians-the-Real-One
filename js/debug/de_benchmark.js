// → de_benchmark.md#file
// @role: BEST PREFERENCES — the planet ladder to 1000, sweeping each machine's knobs and RETURNING TO BASE between them so every sweep is isolated. Fenced from the split: slated for recreation, not refactor
// @fence recreation not refactor — the ladder is slated to be rebuilt whole, never split

import { ManualOverrides, ScreenGov, RenderGov } from '../core/co_governor.js';
import { GovernorProfiles } from '../core/governors/go_governor-profiles.js';
import { state, SUN, sunGravMult } from '../core/co_state.js';
import { MATERIALS } from '../materials/ma_base-material.js';
import { config } from '../core/co_config.js';
import { makeBody } from '../physics/ph_creation.js';
import { hypot, clamp } from '../core/co_math.js';
import { FutureCache } from '../core/co_future-cache.js';
import { CameraModule } from '../camera/ca_camera.js';
import { DebugRouter } from './de_router.js';

const STORAGE_KEY = 'gg_best_prefs';
const FILE_URL    = 'best-preferences.json';

// → de_benchmark.md#tiers
const TIERS = Array.from({ length: 100 }, (_, i) => (i + 1) * 10);

// → de_benchmark.md#modes
const MODES = {
  WAKEUP:     { label: 'Wakeup',     seconds: 60  },
  MODERATION: { label: 'Moderation', seconds: 180 },
  FULL:       { label: 'Full',       seconds: 300 },
};

// → de_benchmark.md#session-ms
const SESSION_MS      = 20000;
const VERDICT_RESERVE = 1800;

// → de_benchmark.md#target-ratio
const TARGET_RATIO = 0.92;
const TARGET_FPS = () => Math.round(ScreenGov.hz * TARGET_RATIO);

// → de_benchmark.md#floor-fps
const FLOOR_FPS = 6;

// → de_benchmark.md#max-live-particles
const MAX_LIVE_PARTICLES = 45000;

// → de_benchmark.md#skip-keys-list
const SKIP_KEYS_LIST = ['renderFrameSkip', 'physicsFrameSkip'];

// → de_benchmark.md#subjects
const SUBJECTS = [
  { name: 'queops', knobs: [
    { key: 'queOpsBudget',     values: [64, 128, 256, 512, 1024] },
    { key: 'queOpsDelay',      values: [0.5, 0.2, 0.1, 0.05] },
  ]},
  { name: 'cache', knobs: [
    { key: 'cacheMsBudget',    values: [1, 1.5, 2, 2.5, 3] },
    { key: 'cacheTargetAhead', values: [60, 250, 512, 1024] },
  ]},
  { name: 'dormancy', knobs: [
    { key: 'dormancyCoastK',   values: [8, 6, 4, 2, 1] },
    { key: 'dormancyHorizon',  values: [30, 60, 120, 240] },
  ]},
  { name: 'fields', knobs: [
    { key: 'mapRuleRes',       values: [0.25, 0.5, 1, 2] },
    { key: 'mapRuleSkip',      values: [8, 4, 2, 1] },
    { key: 'gravGridBudget',   values: [128, 256, 512, 1024] },
  ]},
];
const ALL_KNOBS = SUBJECTS.flatMap(s => s.knobs);
const CORE_KEYS = new Set(ALL_KNOBS.map(k => k.key));

// → de_benchmark.md#rotation-exclude-prefix
const ROTATION_EXCLUDE_PREFIX = ['ps', 'brush', 'guiGov'];
const ROTATION_EXCLUDE_KEYS = new Set([
  'panelGridSize', 'selectionPanSpeed',
  'gravGridOverlay', 'dormancyTween', 'dormancyTweenLock',
  'novaTest',
  // → de_benchmark.md#rotation-exclude-keys
  'physicsSkipBase', 'renderSkipBase', 'inputFrameSkip', 'inputSkipBase',
  'cycleTarget',
  'pulseHz',
  ...SKIP_KEYS_LIST,
]);
const ROTATION_PER_SESSION = 3;    // → de_benchmark.md#rotation-per-session

// → de_benchmark.md#autoladder
function _autoLadder(v) {
  if (v === 0 || v === 1) return [0, 1];
  if (Number.isInteger(v)) return [...new Set([Math.max(1, Math.round(v / 2)), v, v * 2])];
  return [...new Set([+(v / 2).toFixed(3), v, +(v * 2).toFixed(3)])];
}
// → de_benchmark.md#autoladder
export const autoLadder = _autoLadder;

// → de_benchmark.md#skip-keys
const SKIP_KEYS = SKIP_KEYS_LIST;

// → de_benchmark.md#raf
const _raf = () => new Promise(res => requestAnimationFrame(() => res()));
async function _waitFrames(n) { for (let i = 0; i < n; i++) await _raf(); }

export const Benchmark = {
  running:  false,
  status:   'idle',
  progress: 0,           // → de_benchmark.md#benchmark
  lastResults: null,
  lastPrefs:   null,
  _onStatus: null,
  _deadline: 0,
  _stopRequested: false,

  stop() { if (this.running) this._stopRequested = true; },

  _cut() { return this._stopRequested || this._timeLeft() <= 0; },

  _liveStrip(on) {
    try { document.getElementById('bench-live')?.classList.toggle('on', !!on); } catch (_) {}
  },

  signature() {
    let n = 0;
    for (const key of Object.keys(ManualOverrides)) {
      const desc = Object.getOwnPropertyDescriptor(ManualOverrides, key);
      if (!desc || typeof desc.get === 'function') continue;
      const entry = desc.value;
      if (entry && typeof entry === 'object' && typeof entry.isManual === 'boolean') n++;
    }
    return n;
  },

  _setStatus(status, progress = this.progress) {
    this.status = status;
    this.progress = progress;
    try { this._onStatus?.(status, progress); } catch (_) {}
  },

  _timeLeft()  { return Math.max(0, this._deadline - performance.now()); },
  _timeText()  {
    const s = Math.ceil(this._timeLeft() / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  },

  async load() {
    const sig = this.signature();
    try {
      const raw = (typeof localStorage !== 'undefined') && localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        if (data && data.signature === sig && data.base) {
          this._applyPreferences(data);
          this.lastResults = data.sessions ?? null;
          this.lastPrefs = data;
          this._setStatus('loaded (cache)');
          console.log('[Benchmark] best preferences loaded from cache');
          return true;
        }
      }
    } catch (e) { console.warn('[Benchmark] cache load failed', e); }

    try {
      const res = await fetch(FILE_URL, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.signature === sig && data.base) {
          this._applyPreferences(data);
          this.lastResults = data.sessions ?? null;
          this.lastPrefs = data;
          this._setStatus('loaded (file)');
          console.log('[Benchmark] best preferences loaded from', FILE_URL);
          return true;
        }
        console.log(`[Benchmark] ${FILE_URL} signature ${data?.signature} ≠ engine ${sig} — using Base`);
      }
    } catch (_) {  }

    this._fallbackToBase();
    this._setStatus('base (no saved prefs)');
    return false;
  },

  _fallbackToBase() {
    GovernorProfiles.applyProfile('BALANCE', 'machine');    // → de_benchmark.md#fallbacktobase
    console.log('[Benchmark] fell back to Base (BALANCE) profile');
  },

  _applyPreferences(data) {
    const base = data.base || {};
    for (const [key, value] of Object.entries(base)) {
      if (ManualOverrides[key] && typeof ManualOverrides[key] === 'object') {
        // → de_benchmark.md#applypreferences
        ManualOverrides.setMachine(key, value);
      }
    }
    GovernorProfiles.setBase?.(base);
  },

  _buildPreferences(sessions, mode) {
    // → de_benchmark.md#buildpreferences
    let base = {};
    for (let i = sessions.length - 1; i >= 0; i--) {
      const s = sessions[i];
      if (s.winner === 'manual' && s.settings) { base = { ...s.settings }; break; }
    }
    return {
      generated:  new Date().toISOString(),
      signature:  this.signature(),
      idealCycle: 1000,
      maxPlanets: 1000,
      mode,
      targetFps:  TARGET_FPS(),
      base,
      sessions,
    };
  },

  save(prefs) {
    const json = JSON.stringify(prefs, null, 2);
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, json);
    } catch (e) { console.warn('[Benchmark] cache save failed', e); }
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url; a.download = FILE_URL;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) { console.warn('[Benchmark] file export failed', e); }
  },

  _clearBodies() {
    state.bodies = [];
    state.loose  = [];
    state.flashes = [];
    try { FutureCache.invalidate(); } catch (_) {}
  },

  _viewRect() {
    const C = CameraModule;
    const a = C.screenToWorld(0, 0);
    const b = C.screenToWorld(C.width || 0, C.height || 0);
    return {
      minX: Math.min(a.x, b.x), maxX: Math.max(a.x, b.x),
      minY: Math.min(a.y, b.y), maxY: Math.max(a.y, b.y),
    };
  },

  _spawnTo(n) {
    const rect = this._viewRect();
    let particles = 0;
    for (const b of state.bodies) particles += b?.particles?.length || 0;
    while (state.bodies.length < n) {
      if (particles >= MAX_LIVE_PARTICLES) break;
      const radius = clamp(10 + Math.random() * 30, 16, 110);
      const spanX = Math.max(1, (rect.maxX - rect.minX) - radius * 2);
      const spanY = Math.max(1, (rect.maxY - rect.minY) - radius * 2);
      const x = rect.minX + radius + Math.random() * spanX;
      const y = rect.minY + radius + Math.random() * spanY;
      const material = MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
      const body = makeBody(x, y, radius, material);
      body.gravMult = sunGravMult;
      const nP = body.particles.length;
      const d  = hypot(x - SUN.x, y - SUN.y) || 1;
      const v  = Math.sqrt(config.GRAV_CONST * SUN.mass * sunGravMult / Math.max(nP, 1) / Math.max(d, 1));
      const vx = -(y - SUN.y) / d * v;
      const vy =  (x - SUN.x) / d * v;
      for (const p of body.particles) { p.vx = vx; p.vy = vy; }
      state.bodies.push(body);
      particles += nP;
    }
    try { FutureCache.invalidate(); } catch (_) {}
    return state.bodies.length;
  },

  async _measure(warmMs = 120, sampleMs = 380) {
    const w0 = performance.now();
    while (performance.now() - w0 < warmMs) await _raf();
    const t0 = performance.now();
    let frames = 0, t1 = t0;
    do { await _raf(); frames++; t1 = performance.now(); } while (t1 - t0 < sampleMs);
    const real = frames * 1000 / Math.max(1, t1 - t0);
    const base = RenderGov.BASE, skip = RenderGov.frameSkip;
    const virtual = real * base / Math.max(1, base - skip);
    return { fps: +real.toFixed(1), virtual: +virtual.toFixed(1) };
  },

  _eligibleRotationKeys() {
    const keys = [];
    for (const key of Object.keys(ManualOverrides)) {
      const desc = Object.getOwnPropertyDescriptor(ManualOverrides, key);
      if (!desc || typeof desc.get === 'function') continue;
      const entry = desc.value;
      if (!entry || typeof entry !== 'object' || typeof entry.isManual !== 'boolean') continue;
      if (CORE_KEYS.has(key) || ROTATION_EXCLUDE_KEYS.has(key)) continue;
      if (ROTATION_EXCLUDE_PREFIX.some(p => key.startsWith(p))) continue;
      if (typeof entry.value !== 'number' || entry.value < 0) continue;   // → de_benchmark.md#eligiblerotationkeys
      keys.push(key);
    }
    return keys;
  },

  tunableKeys() {
    return [...CORE_KEYS, ...this._eligibleRotationKeys()];
  },

  _rotationQueue() {
    const cov = this.lastPrefs?.coverage || {};
    return this._eligibleRotationKeys()
      .sort((a, b) => (cov[a] ?? -1) - (cov[b] ?? -1))
      .map(key => ({
        key,
        values: _autoLadder(ManualOverrides[key].value),
        subject: 'rotation',
      }));
  },

  async _session(planets, runNumber, modeBudgetMs, rotation = [], covered = null, si = 0) {
    this._clearBodies();
    const reached = this._spawnTo(planets);
    const sessionEnd = performance.now() + SESSION_MS;    // → de_benchmark.md#sessionend
    const sweepEnd   = sessionEnd - VERDICT_RESERVE;      // → de_benchmark.md#sweepend
    const sCut = () => this._cut() || performance.now() >= sweepEnd;
    const tick = (txt) => this._setStatus(
      `#${runNumber} · ${reached}p · ${txt} · ${this._timeText()}`,
      1 - this._timeLeft() / modeBudgetMs
    );

    // → de_benchmark.md#session
    for (const k of ALL_KNOBS) ManualOverrides.reset(k.key);
    for (const r of rotation) ManualOverrides.reset(r.key);
    if (this._cut()) return null;
    const auto = await this._measure();
    tick(`auto ${auto.fps}fps`);

    const knobReport = {};
    const settings = {};

    const core = SUBJECTS.flatMap(s => s.knobs.map(k => ({ ...k, subject: s.name })));
    const r0 = si % core.length;
    const plan = [...core.slice(r0), ...core.slice(0, r0), ...rotation];
    for (const knob of plan) {
        if (sCut()) break;
        const sweep = [];
        let bestV = null, bestFps = -1;
        for (const v of knob.values) {
          if (sCut()) break;
          ManualOverrides.setMachine(knob.key, v);
          const m = await this._measure();
          tick(`${knob.subject === 'rotation' ? '↻' : ''}${knob.key}=${v} · ${m.fps}fps`);
          sweep.push([v, m.fps, +(m.fps - auto.fps).toFixed(1)]);
          if (m.fps > bestFps + 1 || (m.fps > bestFps - 1 && bestV !== null &&
              knob.values.indexOf(v) > knob.values.indexOf(bestV))) {
            bestFps = Math.max(bestFps, m.fps); bestV = v;
          } else if (bestV === null) { bestFps = m.fps; bestV = v; }
        }
        ManualOverrides.reset(knob.key);
        if (bestV !== null) {
          settings[knob.key] = bestV;
          knobReport[knob.key] = {
            subject: knob.subject,
            best: bestV,
            delta: +(bestFps - auto.fps).toFixed(1),
            sweep,
          };
          if (knob.subject === 'rotation' && covered) covered.add(knob.key);
        }
        if (this._cut()) break;
    }

    let manual = null, winner = 'auto';
    if (Object.keys(settings).length && !this._cut()) {
      for (const [k, v] of Object.entries(settings)) ManualOverrides.setMachine(k, v);
      manual = await this._measure();
      tick(`manual ${manual.fps}fps vs auto ${auto.fps}fps`);
      winner = manual.fps > auto.fps ? 'manual' : 'auto';
      if (winner === 'auto') for (const k of Object.keys(settings)) ManualOverrides.reset(k);
    }

    return {
      planets, reached,
      capped:  reached < planets,
      auto,
      manual,
      winner,
      held:    Math.max(auto.fps, manual?.fps ?? 0) >= TARGET_FPS(),
      fps:     Math.max(auto.fps, manual?.fps ?? 0),
      settings: winner === 'manual' ? { ...settings } : {},
      knobs:   knobReport,
    };
  },

  get tierCount() { return TIERS.length; },
  get modes()     { return MODES; },

  async run({ mode = 'FULL' } = {}) {
    if (this.running) return;
    const M = MODES[mode] || MODES.FULL;
    this.running = true;
    this._stopRequested = false;
    this._deadline = performance.now() + M.seconds * 1000;
    this._liveStrip(true);
    this._setStatus(`${M.label} · starting…`, 0);

    const savedBodies  = state.bodies;
    const savedLoose   = state.loose;
    const savedFlashes = state.flashes;
    const savedPaused  = state.paused;
    const savedSpeed   = state.physSpeed;
    const savedDebug   = DebugRouter.masterEnabled;
    // → de_benchmark.md#run
    DebugRouter.setMaster(false);

    const prev = this.lastPrefs;
    const runNumber = (prev?.runs || 0) + 1;
    const sessions = [];
    let collapsed = false;

    try {
      state.paused    = false;
      state.physSpeed = 1;

      for (const k of SKIP_KEYS) ManualOverrides.setMachine(k, 0);    // → de_benchmark.md#k

      const queue = this._rotationQueue();
      const covered = new Set();
      let qi = 0;

      let si = 0;
      for (const planets of TIERS) {
        if (this._cut()) break;
        const slice = queue.slice(qi, qi + ROTATION_PER_SESSION);
        qi += slice.length;
        const s = await this._session(planets, runNumber, M.seconds * 1000, slice, covered, si++);
        if (!s) break;
        sessions.push(s);
        this._setStatus(
          `#${runNumber} · ${s.reached}p done · ${s.fps}fps · ${s.winner} · ${this._timeText()}`,
          1 - this._timeLeft() / (M.seconds * 1000)
        );
        if (s.fps <= FLOOR_FPS || s.capped) { collapsed = true; break; }
      }

      if (this._stopRequested) {
        this._setStatus('stopped · clean slate', 1);
        console.log('[Benchmark] stopped by the red button — nothing saved');
        return;
      }

      const heaviestHeld = sessions.reduce((s, r) => r.held ? Math.max(s, r.reached) : s, 0);
      const avgFps = +(sessions.reduce((s, r) => s + r.fps, 0) / Math.max(1, sessions.length)).toFixed(1);
      const score  = heaviestHeld;
      const prevScore = prev?.score ?? 0;
      const improvement = score - prevScore;

      const prefs = this._buildPreferences(sessions, mode);
      const coverage = { ...(prev?.coverage || {}) };
      for (const key of covered) coverage[key] = runNumber;
      const eligible = this._eligibleRotationKeys();
      prefs.coverage = coverage;
      prefs.untested = eligible.filter(k => !(k in coverage));
      prefs.rotationTested = [...covered];
      prefs.collapsed   = collapsed;
      prefs.runs        = runNumber;
      prefs.score       = score;
      prefs.avgFps      = avgFps;
      prefs.prevScore   = prevScore;
      prefs.improvement = improvement;
      prefs.history     = [...(prev?.history || []), { run: runNumber, mode, score, avgFps }].slice(-30);

      this.lastResults = sessions;
      this.lastPrefs   = prefs;
      this.save(prefs);
      this._applyPreferences(prefs);
      this._setStatus(`done · ${score}/1000 planets ${improvement >= 0 ? 'Δ+' : 'Δ'}${improvement}`, 1);
      console.log('[Benchmark] complete', prefs);
    } catch (e) {
      console.error('[Benchmark] failed', e);
      this._setStatus('failed', this.progress);
    } finally {
      for (const k of SKIP_KEYS) ManualOverrides.reset(k);
      if (this._stopRequested) {
        for (const k of ALL_KNOBS) ManualOverrides.reset(k.key);
        state.bodies = []; state.loose = []; state.flashes = [];
        state.paused    = savedPaused;
        state.physSpeed = savedSpeed;
      } else {
        state.bodies    = savedBodies;
        state.loose     = savedLoose;
        state.flashes   = savedFlashes;
        state.paused    = savedPaused;
        state.physSpeed = savedSpeed;
      }
      DebugRouter.setMaster(savedDebug);
      try { FutureCache.invalidate(); } catch (_) {}
      this._liveStrip(false);
      this._stopRequested = false;
      this.running = false;
    }
  },

  get info() {
    const p = this.lastPrefs;
    if (!p || !p.runs) return null;
    return {
      runs:        p.runs,
      score:       p.score ?? 0,
      avgFps:      p.avgFps ?? 0,
      improvement: p.improvement ?? 0,
      collapsed:   !!p.collapsed,
    };
  },

  get debugInfo() {
    return {
      signature: this.signature(),
      status:    this.status,
      running:   this.running,
      runs:      this.lastPrefs?.runs ?? 0,
      score:     this.lastPrefs?.score ?? 0,
    };
  }
};

export default Benchmark;

if (typeof window !== 'undefined') window._Benchmark = Benchmark;
