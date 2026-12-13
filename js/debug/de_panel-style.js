// → de_panel-style.md#file
// @role: PANEL SETTINGS — the single writer of DEBUG_STATE.style and .scale, so every panel inherits a change at once. Values are SCALES not pixels, and sizing is separate from the pure view zoom
import { DEBUG_STATE } from './de_state.js';
import { ManualOverrides } from '../core/co_governor.js';

// → de_panel-style.md#base
const BASE = {
  fontSize:   11,
  padX:       10,
  padY:        6,
  radius:     10,
  lineHeight: 15,
  labelW:     95,
  valW:       45,
  knobR:      14,
  minChR:      9,
  minMR:      14,
  minFont:     7,
};

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const num = (k, d) => {
  const o = ManualOverrides[k];
  const v = o ? o.value : undefined;
  return Number.isFinite(v) ? v : d;
};

export const PanelStyle = {
  BASE,

  apply() {
    const overall = clamp(num('psOverall', 2), 0.30, 3.00);    // → de_panel-style.md#overall
    const locked  = num('psLock', 1) >= 0.5;

    // → de_panel-style.md#apply
    const im = (k) => (locked ? 1 : clamp(num(k, 1), 0.25, 2.00));

    DEBUG_STATE.scale = overall;

    const st = DEBUG_STATE.style;
    st.fontSize   = round1(BASE.fontSize   * im('psFont'));
    const p       = im('psPad');
    st.padX       = round1(BASE.padX       * p);
    st.padY       = round1(BASE.padY       * p);
    st.lineHeight = round1(BASE.lineHeight * im('psLine'));
    st.labelW     = Math.round(BASE.labelW * im('psLabelW'));
    st.valW       = Math.round(BASE.valW   * im('psValW'));
    st.radius     = round1(BASE.radius     * im('psRadius'));

    const knobMul = locked ? 1 : clamp(num('psKnob', 1), 0.25, 2.00);
    st.knobR = Math.max(6, Math.round(BASE.knobR * overall * knobMul));

    const minKnobMul = clamp(num('psMinKnob', 1), 0.25, 2.00);
    const minFontMul = clamp(num('psMinFont', 1), 0.25, 2.00);
    st.minChR      = Math.max(5, Math.round(BASE.minChR  * overall * minKnobMul));
    st.minMasterR  = Math.max(7, Math.round(BASE.minMR   * overall * minKnobMul));
    st.minFontSize = Math.max(5, round1(BASE.minFont * overall * minFontMul));
  },
};

function round1(v) { return Math.round(v * 10) / 10; }

// → de_panel-style.md#headericons
export function headerIcons(pw, sc) {
  const size = Math.max(16, Math.round(16 * sc));    // → de_panel-style.md#size
  const gap  = Math.max(5,  Math.round(6 * sc));     // → de_panel-style.md#gap
  const y    = Math.max(4,  Math.round(4 * sc));
  const min  = pw - size - gap;                      // → de_panel-style.md#min
  const max  = min - size - gap;
  const pin  = max - size - gap;
  const shr  = pin - size - gap;
  const edt  = shr - size - gap;
  const nfo  = edt - size - gap;                     // → de_panel-style.md#nfo
  return { size, gap, y, bandH: y * 2 + size,
           xs: { nfo, edt, shr, min, pin, max } };
}

export default PanelStyle;
