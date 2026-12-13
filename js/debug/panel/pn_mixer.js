// → pn_mixer.md#file
// @role: the minimized mixer channels and the ratio knob that scales them together

import { resolveVariable } from '../../core/co_governor.js';
import { ControlType } from '../de_controls.js';
export const MIXER = class {
  // → pn_mixer.md#mixer
  _mixChannels() {
    if (!this._controls) return [];
    const out = [];
    for (const c of this._controls) {
      let min, max, step;
      if (c.type === ControlType.BUTTON) {
        const g = c.config?.governor; if (!g) continue;
        min = g.min; max = g.max; step = g.step ?? 1;
      } else if (c.type === ControlType.KNOB) {
        min = c.min; max = c.max; step = c.step ?? 1;
      } else if (c.type === ControlType.SLIDER) {
        min = c.config?.min; max = c.config?.max; step = c.config?.step ?? 1;
      } else continue;
      const ref = c.variable;
      if (!ref || typeof ref.get !== 'function' || typeof ref.set !== 'function') continue;
      if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) continue;
      out.push({ ref, min, max, step, label: String(c.config?.text ?? '').trim() });
    }
    return out;
  }

  isMixer() {
    return !this.config?.minimizedKnob && this._mixChannels().length >= 2;
  }

  captureRatioBaseline() {
    const cfg = this.config.minimizedKnob;
    if (cfg?.ratioVars) {
      this._ratioBaseline = cfg.ratioVars.map(v => {
        const ref = resolveVariable(v.variable);
        return { ref, base: ref?.get() ?? 0, min: v.min ?? 0, max: v.max ?? Infinity };
      });
      return;
    }
    // → pn_mixer.md#captureratiobaseline
    this._ratioBaseline = this._mixChannels().map(ch => ({
      ref: ch.ref, base: ch.ref.get() ?? 0, min: ch.min, max: ch.max, step: ch.step
    }));
  }

  applyRatioScale(factor) {
    if (!this._ratioBaseline) return;
    for (const entry of this._ratioBaseline) {
      if (!entry.ref) continue;
      const raw   = entry.base * factor;
      const step  = entry.step || 0.1;
      let snapped = Math.round(raw / step) * step;
      snapped = Math.max(entry.min ?? -Infinity, Math.min(entry.max ?? Infinity, snapped));
      entry.ref.set(Math.round(snapped * 100) / 100);
    }
  }

  clearRatioBaseline() {
    this._ratioBaseline = null;
  }
}.prototype;
