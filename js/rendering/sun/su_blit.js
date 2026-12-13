// → su_blit.md#file
// @role: the sun atlas blit and its device-pixel cap
import { SUN } from '../../core/co_state.js';
import { AnimOps } from '../../core/co_anim-ops.js';
import { maxDestPx } from '../re_sun-atlas.js';

export const BLIT = {
  blit(ctx, name) {
    const a = this._atlas[name];
    if (!this.enabled || !a) return false;
    const d = a.span * 2;

    // → su_blit.md#blit
    let devArea = Infinity;
    try {
      const m = ctx.getTransform();
      const sx_ = Math.hypot(m.a, m.b), sy_ = Math.hypot(m.c, m.d);
      const w = d * sx_, h = d * sy_;
      const cx = m.a * SUN.x + m.c * SUN.y + m.e;
      const cy = m.b * SUN.x + m.d * SUN.y + m.f;
      const cw = ctx.canvas?.width || w, ch = ctx.canvas?.height || h;
      const vw = Math.max(0, Math.min(cx + w / 2, cw) - Math.max(cx - w / 2, 0));
      const vh = Math.max(0, Math.min(cy + h / 2, ch) - Math.max(cy - h / 2, 0));
      devArea = vw * vh;
    } catch (_) { devArea = d * d; }

    if (devArea > maxDestPx()) {
      this._skipped[name] = `${Math.round(devArea / 1000)}k visible device px > ` +
                            `${Math.round(maxDestPx() / 1000)}k cap at this zoom`;
      AnimOps.setWarm(`sun.${name}`, false);
      return false;
    }
    if (this._skipped[name]) { delete this._skipped[name]; AnimOps.setWarm(`sun.${name}`, true); }

    const i = AnimOps.index(`sun.${name}`) % a.frames;
    const sx = (i % a.cols) * a.px, sy = Math.floor(i / a.cols) * a.px;
    ctx.drawImage(a.canvas, sx, sy, a.px, a.px, SUN.x - d / 2, SUN.y - d / 2, d, d);
    return true;
  },
};

export default BLIT;
