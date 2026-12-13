// → ef_body-glow-bake.md#file
// @role: the burn sequence and the aura as sprites. Hot bodies bypass every bake — REFRESH_HOT_MS is 0 — so a burning body was constructing two radial gradients per body per frame

import { AtlasLedger } from '../../core/co_atlas-ledger.js';
import { ManualOverrides } from '../../core/co_governor.js';

const BURN_LEVELS  = 16;     // → ef_body-glow-bake.md#burn-levels
const BURN_PX      = 128;    // → ef_body-glow-bake.md#burn-px
const AURA_PX      = 128;
const AURA_CACHE_MAX = 32;   // → ef_body-glow-bake.md#aura-cache-max

// → ef_body-glow-bake.md#fill-px
const FILL_PX        = 192;
const FILL_EXT       = 1.5;
const FILL_CACHE_MAX = 24;   // → ef_body-glow-bake.md#fill-cache-max

// EVERY SPRITE THIS FILE MAKES PASSES THROUGH HERE, which is why the census
// hooks the factory and not the three call sites: a fourth call site would
// otherwise be born uncounted.
let _glowBytes = 0;
const _canvas = (px) => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  _glowBytes += px * px * 4;
  AtlasLedger.declare('bodyGlow', _glowBytes, { lastPx: px });
  return c;
};

export const BodyGlowBake = {
  enabled: true,             // → ef_body-glow-bake.md#bodyglowbake

  _burn: new Array(BURN_LEVELS).fill(null),
  _aura: new Map(),
  _fill: new Map(),
  _fillScale: 1,
  _burnBakes: 0,
  _auraBakes: 0,
  _fillBakes: 0,

  _burnLevel(f) {
    return Math.max(0, Math.min(BURN_LEVELS - 1, Math.floor(f * BURN_LEVELS)));
  },

  _bakeBurn(level) {
    const cv = _canvas(BURN_PX);
    if (!cv) return null;
    // → ef_body-glow-bake.md#bakeburn
    const f  = Math.min(1, (level + 0.5) / BURN_LEVELS);
    const g2 = cv.getContext('2d');
    const c  = BURN_PX / 2;
    const grad = g2.createRadialGradient(c, c, 0, c, c, c);
    grad.addColorStop(0,   `rgba(255,240,100,${f * 0.7})`);
    grad.addColorStop(0.4, `rgba(220,60,10,${f * 0.8})`);
    grad.addColorStop(0.8, `rgba(30,5,0,${f * 0.9})`);
    grad.addColorStop(1,   `rgba(0,0,0,${f * 0.95})`);
    g2.fillStyle = grad;
    g2.fillRect(0, 0, BURN_PX, BURN_PX);
    this._burnBakes++;
    return cv;
  },

  drawBurn(ctx, cx, cy, radius, burnFactor) {
    if (!this.enabled) return false;
    const lvl = this._burnLevel(burnFactor);
    let cv = this._burn[lvl];
    if (!cv) {
      cv = this._bakeBurn(lvl);
      if (!cv) return false;
      this._burn[lvl] = cv;
    }
    const r = radius * 1.1;
    ctx.save();
    ctx.clip();                           // → ef_body-glow-bake.md#drawburn
    ctx.drawImage(cv, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();
    return true;
  },

  _bakeAura(hi, lo) {
    const cv = _canvas(AURA_PX);
    if (!cv) return null;
    const g2 = cv.getContext('2d');
    const c  = AURA_PX / 2;
    // → ef_body-glow-bake.md#bakeaura
    const grad = g2.createRadialGradient(c, c, Math.max(0.5, c * 0.00625), c, c, c * 1.1);
    grad.addColorStop(0,   hi + '66');
    grad.addColorStop(0.5, lo + '33');
    grad.addColorStop(1,   lo + '00');
    g2.fillStyle = grad;
    g2.beginPath();
    g2.arc(c, c, c, 0, Math.PI * 2);
    g2.fill();
    this._auraBakes++;
    return cv;
  },

  drawAura(ctx, cx, cy, auraRadius, hi, lo) {
    if (!this.enabled) return false;
    const key = `${hi}|${lo}`;
    let cv = this._aura.get(key);
    if (!cv) {
      cv = this._bakeAura(hi, lo);
      if (!cv) return false;
      // → ef_body-glow-bake.md#drawaura
      if (this._aura.size >= AURA_CACHE_MAX) {
        const oldest = this._aura.keys().next().value;
        this._aura.delete(oldest);
      }
      this._aura.set(key, cv);
    }
    ctx.drawImage(cv, cx - auraRadius, cy - auraRadius, auraRadius * 2, auraRadius * 2);
    return true;
  },

  _bakeFill(hi, mid, lo) {
    const px = Math.max(32, Math.round(FILL_PX * this._fillScale));
    const cv = _canvas(px);
    if (!cv) return null;
    const g2 = cv.getContext('2d');
    const c  = px / 2;
    // → ef_body-glow-bake.md#bakefill
    const grad = g2.createRadialGradient(c, c, 0, c, c, c / FILL_EXT);
    grad.addColorStop(0,    hi  + 'dd');
    grad.addColorStop(0.35, mid + 'cc');
    grad.addColorStop(0.75, lo  + 'bb');
    grad.addColorStop(1,    lo  + '44');
    g2.fillStyle = grad;
    g2.fillRect(0, 0, px, px);
    this._fillBakes++;
    return cv;
  },

  drawFill(ctx, cx, cy, radius, pal) {
    if (!this.enabled) return false;
    if (ManualOverrides.get('bodyFillBake', 1) < 1) return false;
    const k = Math.max(0.25, Math.min(3, ManualOverrides.get('bodyFillScale', 1.0)));
    if (k !== this._fillScale) { this._fillScale = k; this._fill.clear(); }
    const key = `${pal.hi}|${pal.mid}|${pal.lo}`;
    let cv = this._fill.get(key);
    if (!cv) {
      cv = this._bakeFill(pal.hi, pal.mid, pal.lo);
      if (!cv) return false;
      // → ef_body-glow-bake.md#drawfill
      if (this._fill.size >= FILL_CACHE_MAX) {
        const oldest = this._fill.keys().next().value;
        this._fill.delete(oldest);
      }
      this._fill.set(key, cv);
    }
    const e = radius * FILL_EXT;
    ctx.save();
    ctx.clip();
    ctx.drawImage(cv, cx - e, cy - e, e * 2, e * 2);
    ctx.restore();
    return true;
  },

  get debugInfo() {
    return {
      state:      this.enabled ? 'baked' : 'live gradients',
      burnBank:   `${this._burn.filter(Boolean).length}/${BURN_LEVELS} · ${BURN_PX}px`,
      auraCache:  `${this._aura.size}/${AURA_CACHE_MAX} · ${AURA_PX}px`,
      fillCache:  `${this._fill.size}/${FILL_CACHE_MAX} · ${Math.max(32, Math.round(FILL_PX * this._fillScale))}px`,
      burnBakes:  this._burnBakes,
      auraBakes:  this._auraBakes,
      fillBakes:  this._fillBakes,
      bankKB:     Math.round((this._burn.filter(Boolean).length * BURN_PX * BURN_PX * 4 +
                              this._aura.size * AURA_PX * AURA_PX * 4 +
                              this._fill.size * Math.max(32, Math.round(FILL_PX * this._fillScale)) ** 2 * 4) / 1024),
    };
  },
};

if (typeof window !== 'undefined') window._BodyGlowBake = BodyGlowBake;

export default BodyGlowBake;
