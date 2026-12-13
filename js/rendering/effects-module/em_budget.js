// → em_budget.md#file
// @role: THE STAR ATLAS BUDGET — 65 lines deciding how big an atlas may be. The knobs are the wish; the byte budget is the answer (S.41)

import { DEBUG_STATE } from '../../debug/de_state.js';
import { ScreenGov } from '../../core/co_governor.js';
export const BUDGET = {
// → em_budget.md#starsigof
// ONE OWNER FOR THE KEY. This was two identical template literals — one in
// em_stars.js to compare, one in em_bake.js to store. Identical is not the
// same as shared: 1.009 edited the stored copy alone, the two stopped
// matching, and the whole atlas rebaked EVERY FRAME while the log said
// "clamped" over and over. The POCO read 10fps. SunAtlas has a THRASH guard
// for exactly this; the star field has none, so it must not be possible.
_starSigOf(width, height) {
    const rMin   = Math.max(0.05, +this._starKnob('starMinSize', 0.2));
    const rMax   = Math.max(rMin,  +this._starKnob('starMaxSize', 2.2));
    const total  = Math.max(1, Math.round(+this._starKnob('starCount', 95)));
    const layers = Math.max(1, Math.min(6, Math.round(+this._starKnob('starImages', 1))));
    const budget = this._starBudget(width, height, ScreenGov.bakeFrames, layers);
    const dpr = ((DEBUG_STATE && DEBUG_STATE.dpr) ||
                 (typeof window !== 'undefined' && window.devicePixelRatio) || 1) * budget.scale;
    return `${rMin}|${rMax}|${total}|${budget.frames}|${layers}|${width}x${height}|${dpr.toFixed(3)}`;
},

// → em_budget.md#budget
_starAtlasCapMB() {
    const k = this._starKnob('starAtlasCapMB', 16);
    return Math.max(2, Math.min(256, Number.isFinite(+k) ? +k : 16));
},

_starBudget(width, height, framesWanted, layers) {
    const capBytes = this._starAtlasCapMB() * 1048576;
    const baseDpr  = ((DEBUG_STATE && DEBUG_STATE.dpr) ||
                      (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    const wantScale = this._starFieldScale();

    const bytesFor = (frames, scale) => {
        const dpr  = Math.max(0.05, baseDpr * scale);
        const cols = Math.ceil(Math.sqrt(frames));
        const rows = Math.ceil(frames / cols);
        const cw = Math.max(1, Math.ceil(width * dpr));
        const ch = Math.max(1, Math.ceil(height * dpr));
        return cw * cols * ch * rows * 4 * layers;       // → em_budget.md#bytesfor
    };

    let frames = framesWanted, scale = wantScale;
    if (bytesFor(frames, scale) <= capBytes) {
        return { frames, scale, mb: +(bytesFor(frames, scale) / 1048576).toFixed(1),
                 capMB: this._starAtlasCapMB(), clamped: false };
    }
    // → em_budget.md#starbudget
    // Under THE BAKE LAW frames are the effective rate and may not be halved:
    // dropping frames is the skip the law exists to forbid. Scale gives way.
    while (scale > 0.05 && bytesFor(frames, scale) > capBytes) scale = Math.max(0.05, scale / 2);
    return { frames, scale, mb: +(bytesFor(frames, scale) / 1048576).toFixed(1),
             capMB: this._starAtlasCapMB(), clamped: true };
},
};
