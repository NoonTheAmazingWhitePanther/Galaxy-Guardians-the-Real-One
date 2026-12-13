// → em_stars.md#file
// @role: drawStars — playback only. Twinkle and parallax are knobs that never trigger a re-bake, which is the whole point of baking

export const STARS = {
drawStars(ctx, t, width, height) {
    // → em_stars.md#drawstars
    const sig = this._starSigOf(width, height);
    if (!this._starLayers || sig !== this._starSig) this._bakeStarField(width, height);
    if (!this._starLayers || !this._starLayers.length) return;

    const twSpeed = Math.max(0, +this._starKnob('starTwinkleSpeed', 1));
    const scroll  = +this._starKnob('starScrollSpeed', 0);    // → em_stars.md#scroll

    for (let L = this._starLayers.length - 1; L >= 0; L--) {
        const layer = this._starLayers[L];
        const N = layer.frames;
        const idx = ((Math.floor(t * 0.004 * twSpeed * N / (Math.PI * 2)) % N) + N) % N;
        const sx = (idx % layer.cols) * layer.cw;
        const sy = Math.floor(idx / layer.cols) * layer.ch;
        const sw = layer.cw, sh = layer.ch;
        if (scroll !== 0) {
            let ox = ((t / 1000) * scroll * layer.depth) % width;
            if (ox < 0) ox += width;
            ctx.drawImage(layer.atlas, sx, sy, sw, sh, -ox, 0, width, height);
            ctx.drawImage(layer.atlas, sx, sy, sw, sh, width - ox, 0, width, height);
        } else {
            ctx.drawImage(layer.atlas, sx, sy, sw, sh, 0, 0, width, height);
        }
    }
},
};
