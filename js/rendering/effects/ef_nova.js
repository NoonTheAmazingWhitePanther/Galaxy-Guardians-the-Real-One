// → ef_nova.md#file
// @role: NOVA EXPLOSIONS. THE LAW: physics always, visuals optional. A nova at novaShow 0 still burns, still pushes, still spawns real debris — the visual is a garnish on truth

import { state, SUN } from '../../core/co_state.js';
import { ManualOverrides } from '../../core/co_governor.js';
import { AtlasLedger } from '../../core/co_atlas-ledger.js';
import { QueOps } from '../../core/co_que-ops.js';
import { NovaFields } from '../../core/maps/ma_map-rule.js';
import { Accumulator } from '../../rendering/re_accumulator.js';
import { DEFAULT_MATERIAL } from '../../materials/ma_base-material.js';

const HOT_PAL = { hi: '#fff2c8', lo: '#ff6a22', gc: '255,160,70' };
let _idc = 0;
const _nid = () => `n_${Date.now()}_${(_idc++).toString(36)}`;

// → ef_nova.md#mulberry
const _mulberry = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const _easeOut = (t) => 1 - (1 - t) * (1 - t);

export const Nova = {
  _variants: [],           // → ef_nova.md#nova
  _bakeQueued: false,
  _drawCursor: 0,
  _cfgSig: '',

  stats: {
    active: 0, spawned: 0, drawn: 0,
    framesWanted: 0, framesBaked: 0, atlasMB: 0, capped: 0,
    mode: 'idle',
  },

  get enabled() { return ManualOverrides.get('novaOn', 1) >= 0.5; },
  get show()    { return ManualOverrides.get('novaShow', 1) >= 0.5; },

  spawn(x, y, opts = {}) {
    if (!this.enabled) return null;
    const energy    = opts.energy ?? ManualOverrides.get('novaEnergy', 1200);
    const radius    = opts.radius ?? ManualOverrides.get('novaRadius', 900);
    const lifeTicks = Math.max(10, ManualOverrides.get('novaLifeTicks', 90) | 0);
    const maxActive = Math.max(1, ManualOverrides.get('novaMaxActive', 6) | 0);

    this._ensureAtlas();                        // → ef_nova.md#spawn

    while (state.novas.length >= maxActive) state.novas.shift();

    const nova = {
      x, y, life: 1, _lifeStep: 1 / lifeTicks,
      radius, energy,
      plane: opts.plane | 0,
      variant: this._variants.length ? (this.stats.spawned % this._variants.length) : 0,
    };
    state.novas.push(nova);
    NovaFields.explode(x, y, energy, radius);
    this._debris(x, y, nova.plane);

    this.stats.spawned++;
    return nova;
  },

  _debris(x, y, plane) {
    const n = Math.max(0, ManualOverrides.get('novaDebris', 40) | 0);
    if (!n) return;
    const room = Math.max(0, 380 - state.loose.length);    // → ef_nova.md#room
    const count = Math.min(n, room);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 6 + Math.random() * 18;
      state.loose.push({
        id: _nid(), x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 8,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        mass: 0.4 + Math.random() * 0.8, pal: HOT_PAL, material: DEFAULT_MATERIAL,
        heat: DEFAULT_MATERIAL.vaporPoint * 0.9, life: 2 + Math.random() * 3, decay: 0.004 + Math.random() * 0.004,
        plane, isBurnt: true, burnedAt: performance.now(),
        meltRate: 0.004 + Math.random() * 0.004, detachSpeed: 10 + Math.random() * 8,
        birthTime: performance.now(),
      });
    }
  },

  tickLife() {
    const arr = state.novas;
    for (let i = arr.length - 1; i >= 0; i--) {
      const nv = arr[i];
      if (nv._lifeStep == null) continue;       // → ef_nova.md#ticklife
      nv.life -= nv._lifeStep;
      if (nv.life <= 0) arr.splice(i, 1);
    }
    if (ManualOverrides.get('novaTest', 0) >= 0.5) {
      ManualOverrides.reset('novaTest');
      const b = state.bodies.length
        ? state.bodies[(Math.random() * state.bodies.length) | 0] : null;
      const px = b ? b.cx + (Math.random() - 0.5) * 600 : SUN.x + 1800;
      const py = b ? b.cy + (Math.random() - 0.5) * 600 : SUN.y;
      this.spawn(px, py, { plane: b ? (b.plane | 0) : 0 });
    }
  },

  _ensureAtlas() {
    let frames  = Math.max(2, Math.min(240, ManualOverrides.get('novaFrames', 8) | 0));
    // → ef_nova.md#ensureatlas
    const d      = Accumulator.dpr || 2;
    const autoPx = Math.max(64, Math.min(384, Math.round((96 * d) / 32) * 32));
    const px    = Math.max(64, Math.min(512, ManualOverrides.get('novaSpritePx', autoPx) | 0));
    const nv    = Math.max(1, Math.min(4, ManualOverrides.get('novaVariants', 2) | 0));
    const capMB = Math.max(2, ManualOverrides.get('novaAtlasCapMB', 24));
    const mbPerFrame = (px * px * 4) / (1024 * 1024);
    const maxFrames = Math.max(2, Math.floor(capMB / (mbPerFrame * nv)));
    this.stats.capped = frames > maxFrames ? 1 : 0;
    frames = Math.min(frames, maxFrames);

    const sig = `${frames}x${px}x${nv}`;
    if (sig === this._cfgSig) return;
    this._cfgSig = sig;
    this._variants = [];
    for (let v = 0; v < nv; v++) {
      this._variants.push({
        frames: new Array(frames), baked: 0, wanted: frames, px,
        streaks: this._seedStreaks((v + 1) * 1237),
      });
    }
    this.stats.framesWanted = frames * nv;
    this.stats.framesBaked = 0;
    this.stats.atlasMB = +(frames * nv * mbPerFrame).toFixed(1);
    AtlasLedger.declare('nova', frames * nv * mbPerFrame * 1048576, { frames, px });
    this.stats.mode = 'baking';
    this._queueBake();
  },

  _seedStreaks(seed) {
    const rnd = _mulberry(seed);
    const n = 30 + ((rnd() * 14) | 0);
    const streaks = [];
    for (let i = 0; i < n; i++) {
      streaks.push({
        a: rnd() * Math.PI * 2,            // → ef_nova.md#seedstreaks
        k: 0.5 + rnd() * 0.5,
        w: 0.6 + rnd() * 2.2,
        hue: rnd(),
        wob: (rnd() - 0.5) * 0.5,
      });
    }
    return streaks;
  },

  _queueBake() {
    if (this._bakeQueued) return;
    const v = this._variants.find((x) => x.baked < x.wanted);
    if (!v) { this.stats.mode = state.novas.length ? 'live' : 'idle'; return; }
    this._bakeQueued = true;
    QueOps.add({
      subject: 'rendering', priority: 2, cost: 2,
      fn: () => {
        this._bakeQueued = false;
        if (!this._variants.includes(v)) { this._queueBake(); return; }   // → ef_nova.md#fn
        const per = Math.max(1, ManualOverrides.get('novaBakePerOp', 4) | 0);
        for (let k = 0; k < per && v.baked < v.wanted; k++) this._bakeFrame(v, v.baked++);
        this.stats.framesBaked = this._variants.reduce((t, x) => t + x.baked, 0);
        this._queueBake();
      },
    });
  },

  _bakeFrame(v, i) {
    const px = v.px, c = px / 2, R = px * 0.48;
    const t = v.wanted > 1 ? i / (v.wanted - 1) : 0;
    const cv = document.createElement('canvas');
    cv.width = px; cv.height = px;
    const g = cv.getContext('2d');
    g.globalCompositeOperation = 'lighter';
    const fade = Math.pow(1 - t, 1.3);

    // → ef_nova.md#bakeframe
    const ringA = Math.pow(1 - t, 2) * 0.55;
    if (ringA > 0.02) {
      g.strokeStyle = `rgba(255,240,210,${ringA})`;
      g.lineWidth = Math.max(1, px * 0.006 * (1 - t) * 3);
      g.beginPath();
      g.arc(c, c, _easeOut(t) * R * 0.98, 0, Math.PI * 2);
      g.stroke();
    }

    if (t < 0.25) {
      const ca = 1 - t / 0.25;
      const cr = R * (0.10 + 0.10 * ca);
      const grad = g.createRadialGradient(c, c, 0, c, c, cr);
      grad.addColorStop(0, `rgba(255,255,245,${0.95 * ca})`);
      grad.addColorStop(0.5, `rgba(255,225,150,${0.6 * ca})`);
      grad.addColorStop(1, 'rgba(255,150,60,0)');
      g.fillStyle = grad;
      g.beginPath(); g.arc(c, c, cr, 0, Math.PI * 2); g.fill();
    }

    const grow = t < 0.3 ? t / 0.3 : 1;                  // → ef_nova.md#grow
    for (let s = 0; s < v.streaks.length; s++) {
      const st = v.streaks[s];
      const head = _easeOut(t) * st.k;
      const tail = Math.max(0, head - 0.30 * grow * st.k * (1 - t * 0.55));
      if (head <= tail) continue;
      const ang = st.a + st.wob * t;
      const ca2 = Math.cos(ang), sa2 = Math.sin(ang);
      const x0 = c + ca2 * tail * R, y0 = c + sa2 * tail * R;
      const x1 = c + ca2 * head * R, y1 = c + sa2 * head * R;
      const heat = Math.max(0, 1 - t * (0.7 + st.hue * 0.6));
      const rC = 255;
      const gC = Math.round(120 + 135 * heat);
      const bC = Math.round(40 + 200 * heat * heat);
      const lg = g.createLinearGradient(x0, y0, x1, y1);
      lg.addColorStop(0, `rgba(${rC},${Math.round(gC * 0.5)},${Math.round(bC * 0.3)},0)`);
      lg.addColorStop(1, `rgba(${rC},${gC},${bC},${fade * (0.5 + 0.5 * heat)})`);
      g.strokeStyle = lg;
      g.lineWidth = Math.max(0.5, st.w * (1 - t * 0.6) * px / 192);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
    v.frames[i] = cv;
  },

  draw(ctx) {
    const arr = state.novas;
    this.stats.active = arr.length;
    if (arr.length) this._ensureAtlas();                  // → ef_nova.md#draw
    if (this.stats.mode !== 'baking') this.stats.mode = arr.length ? 'live' : 'idle';
    if (!this.show || !arr.length || !this._variants.length) { this.stats.drawn = 0; return; }

    const planeF = ManualOverrides.get('novaShowPlane', -1);
    const budget = Math.max(1, ManualOverrides.get('novaDrawBudget', 8) | 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    let drawn = 0;
    const n = arr.length;
    for (let k = 0; k < n && drawn < budget; k++) {
      const nv = arr[(this._drawCursor + k) % n];         // → ef_nova.md#nv
      if (planeF >= 0 && (nv.plane | 0) !== planeF) continue;
      const v = this._variants[(nv.variant | 0) % this._variants.length];
      if (!v.baked) continue;
      const t = 1 - Math.max(0, Math.min(1, nv.life));    // → ef_nova.md#t
      let fi = Math.min(v.wanted - 1, (t * v.wanted) | 0);
      if (fi >= v.baked) fi = v.baked - 1;
      const img = v.frames[fi];
      if (!img) continue;
      const r = nv.radius || 600;
      ctx.globalAlpha = Math.min(1, nv.life * 4);
      ctx.drawImage(img, nv.x - r, nv.y - r, r * 2, r * 2);
      drawn++;
    }
    this._drawCursor = (this._drawCursor + 1) % Math.max(1, n);
    ctx.restore();
    this.stats.drawn = drawn;
  },
};
