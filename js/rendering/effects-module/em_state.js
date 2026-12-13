// → em_state.md#file
// @role: the shared state and init — the sprite alphabet every effect draws from

import { ManualOverrides } from '../../core/co_governor.js';
export const STATE = {
stars: [],
starSprite: null,

init(width, height) {
    // → em_state.md#init
    this._sprites = {
        dot:   this._makeSpriteDot(14),
        glow:  this._makeSpriteGlow(22),
        cross: this._makeSpriteCross(28)
    };
    this._starDims = { w: width, h: height };
    this._bakeStarField(width, height);
},

// → em_state.md#state
_STAR_TYPES: ['dot', 'dot', 'dot', 'glow', 'glow', 'cross'],
_starLayers: null,
get starLayerCount() { return this._starLayers ? this._starLayers.length : 0; },
_starDims: { w: 0, h: 0 },
_starSig: '',

_starKnob(name, dflt) {
    try { return ManualOverrides.get ? ManualOverrides.get(name, dflt) : dflt; } catch (_) { return dflt; }
},
_starFieldScale() {
    const k = this._starKnob('starFieldScale', 1);
    return Math.max(0.25, Math.min(3, Number.isFinite(k) ? k : 1));
},
};
