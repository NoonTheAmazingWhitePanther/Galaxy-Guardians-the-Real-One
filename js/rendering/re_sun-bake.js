// → re_sun-bake.md#file
// @role: THE BAKED SUN — the glow stack becomes one sprite. Its cost is load-independent, which is why an empty field never helped: four fresh radial gradients per frame is the frame on a WebView without GPU raster
import { SUN } from '../core/co_state.js';
import { Accumulator } from './re_accumulator.js';
import { ManualOverrides } from '../core/co_governor.js';

const PI2 = Math.PI * 2;

// → re_sun-bake.md#bakepx
const _bakePx = () => {
  const d = Accumulator.dpr || 1;
  const k = Math.max(0.25, Math.min(2, ManualOverrides.get('sunBakeScale', 1)));
  return Math.max(128, Math.min(1024, Math.round((256 * Math.max(1, d) * k) / 128) * 128));
};

// → re_sun-bake.md#span-mult
const SPAN_MULT = 6;

function _canvas(px) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  return c;
}

export const SunBake = {
  enabled: true,           // → re_sun-bake.md#sunbake

  _halo: null,
  _ambient: null,
  _key: '',
  _rebakes: 0,

  _keyOf(col, radius, glow, halos, amb) {
    const q = (v) => Math.round(v / 8) * 8;
    // → re_sun-bake.md#keyof
    return `${q(col.r)},${q(col.g)},${q(col.b)}|${Math.round(radius)}|${glow}|${halos}|${amb}|${_bakePx()}`;
  },

  ensure(col, radius, glow = 1, halos = 4, amb = 1) {
    const key = this._keyOf(col, radius, glow, halos, amb);
    if (key === this._key && this._halo && this._ambient) return true;
    if (!this._bake(col, radius, glow, halos, amb)) return false;
    this._key = key;
    this._rebakes++;
    return true;
  },

  _bake(col, radius, glow = 1, halos = 4, ambK = 1) {
    const PX = _bakePx();
    const halo = _canvas(PX), amb = _canvas(PX);
    if (!halo || !amb) return false;
    this._px = PX;

    // → re_sun-bake.md#bake
    const span = radius * SPAN_MULT;
    const s = (PX / 2) / span;           // → re_sun-bake.md#s
    const cx = PX / 2, cy = PX / 2;
    const base = `rgba(${col.r},${col.g},${col.b}`;

    const hctx = halo.getContext('2d');
    const shells = [[radius * 5.5, 0.015], [radius * 3.8, 0.03],
                    [radius * 2.5, 0.055], [radius * 1.7, 0.09]];
    for (const [r, a0] of shells.slice(0, Math.max(0, Math.min(halos, shells.length)))) {
      const a = a0 * glow;
      const R = r * s;
      const g = hctx.createRadialGradient(cx, cy, radius * 0.6 * s, cx, cy, R);
      g.addColorStop(0, `${base},${a})`);
      g.addColorStop(0.5, `${base},${a * 0.4})`);
      g.addColorStop(1, `rgba(${col.r},${Math.max(0, col.g - 80)},0,0)`);
      hctx.fillStyle = g;
      hctx.beginPath(); hctx.arc(cx, cy, R, 0, PI2); hctx.fill();
    }

    const actx = amb.getContext('2d');
    const gR = radius * 6 * s;
    const ag = actx.createRadialGradient(cx, cy, radius * 0.8 * s, cx, cy, gR);
    ag.addColorStop(0, `${base},${0.12 * ambK})`);
    ag.addColorStop(0.4, `${base},${0.04 * ambK})`);
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    actx.fillStyle = ag;
    actx.beginPath(); actx.arc(cx, cy, gR, 0, PI2); actx.fill();

    this._halo = halo; this._ambient = amb; this._span = span;
    return true;
  },

  drawHalos(ctx, pulse = 1) {
    if (!this.enabled || !this._halo) return false;
    const d = this._span * 2 * pulse;
    ctx.drawImage(this._halo, SUN.x - d / 2, SUN.y - d / 2, d, d);
    return true;
  },

  drawAmbient(ctx) {
    if (!this.enabled || !this._ambient) return false;
    const d = this._span * 2;
    const prev = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(this._ambient, SUN.x - d / 2, SUN.y - d / 2, d, d);
    ctx.globalCompositeOperation = prev;
    return true;
  },

  get debugInfo() {
    return {
      state: this.enabled ? (this._halo ? 'baked' : 'pending') : 'live gradients',
      rebakes: this._rebakes,
      px: this._px || _bakePx(),
      key: this._key || '—',
    };
  },
};

if (typeof window !== 'undefined') window._SunBake = SunBake;

export default SunBake;
