// → em_bake.md#file
// @role: _bakeStarField and the three sprite makers — 81 lines of bake, then dot, glow and cross

import { DEBUG_STATE } from '../../debug/de_state.js';
import { AtlasLedger } from '../../core/co_atlas-ledger.js';
import { ScreenGov } from '../../core/co_governor.js';
export const BAKE = {
_bakeStarField(width, height) {
    if (typeof document === 'undefined' || !this._sprites) return;

    const rMin   = Math.max(0.05, +this._starKnob('starMinSize', 0.2));
    const rMax   = Math.max(rMin,  +this._starKnob('starMaxSize', 2.2));
    const total  = Math.max(1, Math.round(+this._starKnob('starCount', 95)));
    const layers = Math.max(1, Math.min(6, Math.round(+this._starKnob('starImages', 1))));
    const wantFrames = ScreenGov.bakeFrames;

    // → em_bake.md#bakestarfield
    const budget = this._starBudget(width, height, wantFrames, layers);
    const frames = budget.frames;
    const dpr = ((DEBUG_STATE && DEBUG_STATE.dpr) ||
                 (typeof window !== 'undefined' && window.devicePixelRatio) || 1) * budget.scale;
    const sig = this._starSigOf(width, height);
    this._starBudgetLast = budget;
    AtlasLedger.declare('stars', budget.mb * 1048576,
      { frames: budget.frames, scale: budget.scale, clamped: budget.clamped });
    // → em_bake.md#saidonce
    // SAY IT ONCE PER VERDICT. A rebake storm used to print this every frame,
    // which reads as a clamp problem and hides the storm that IS the problem.
    if (budget.clamped && this._starSaid !== sig) {
        this._starSaid = sig;
        console.log(`[Stars] ATLAS BUDGET \u2014 ${wantFrames}f@${this._starFieldScale()} would exceed ${budget.capMB}MB; using ${frames}f@${budget.scale} = ${budget.mb}MB`);
        try { window.UpdateFeed?.push(`STARS clamped \u2192 ${frames}f @ ${budget.scale} \u00b7 ${budget.mb}MB / ${budget.capMB}MB cap`); } catch (_) {}
    }

    const perLayer = Math.max(1, Math.round(total / layers));
    const built = [];
    for (let L = 0; L < layers; L++) {
        const depth = layers > 1 ? 1 - L / (layers) : 1;    // → em_bake.md#depth
        const stars = [];
        for (let i = 0; i < perLayer; i++) {
            const r = rMin + Math.random() * (rMax - rMin);
            stars.push({
                x: Math.random() * width,
                y: Math.random() * height,
                r: r * (0.5 + 0.5 * depth),
                bri: (0.2 + Math.random() * 0.8) * (0.5 + 0.5 * depth),
                ts: Math.random() * 0.008 + 0.001,
                to: Math.random() * Math.PI * 2,
                type: this._STAR_TYPES[Math.floor(Math.random() * this._STAR_TYPES.length)],
            });
        }
        const cols = Math.ceil(Math.sqrt(frames));
        const rows = Math.ceil(frames / cols);
        const cw = Math.max(1, Math.ceil(width * dpr));
        const ch = Math.max(1, Math.ceil(height * dpr));
        const atlas = document.createElement('canvas');
        atlas.width = cw * cols;
        atlas.height = ch * rows;
        const x = atlas.getContext('2d');
        for (let fr = 0; fr < frames; fr++) {
            const phase = (fr / frames) * Math.PI * 2;
            const gx = (fr % cols) * cw;          // → em_bake.md#gx
            const gy = Math.floor(fr / cols) * ch;
            x.save();
            x.translate(gx, gy);
            x.scale(dpr, dpr);
            for (const s of stars) {
                const twinkle = 0.55 + 0.45 * Math.sin(phase * (s.ts / 0.004) + s.to);
                const a = s.bri * twinkle;
                if (a < 0.02) continue;
                const sprite = this._sprites[s.type];
                const drawR = s.r * (sprite.width / 8);
                x.globalAlpha = a;
                x.drawImage(sprite, s.x - drawR, s.y - drawR, drawR * 2, drawR * 2);
            }
            x.restore();
        }
        built.push({ atlas, depth, cols, rows, cw, ch, frames });
    }
    this._starLayers = built;
    this._starDims = { w: width, h: height };
    this._starBakeDpr = dpr;
    this._starSig = sig;
},

_makeSpriteDot(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0,    'rgba(255, 255, 255, 1)');
    g.addColorStop(0.18, 'rgba(220, 235, 255, 0.85)');
    g.addColorStop(0.45, 'rgba(180, 210, 255, 0.3)');
    g.addColorStop(1,    'rgba(140, 180, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return c;
},

_makeSpriteGlow(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0,    'rgba(255, 255, 255, 1)');
    g.addColorStop(0.08, 'rgba(240, 248, 255, 0.95)');
    g.addColorStop(0.2,  'rgba(200, 225, 255, 0.55)');
    g.addColorStop(0.5,  'rgba(160, 200, 255, 0.15)');
    g.addColorStop(0.75, 'rgba(120, 160, 255, 0.05)');
    g.addColorStop(1,    'rgba(100, 140, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.12)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    return c;
},

_makeSpriteCross(size) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const cx = size / 2;
    const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.4);
    g.addColorStop(0,   'rgba(255, 255, 255, 1)');
    g.addColorStop(0.3, 'rgba(220, 240, 255, 0.8)');
    g.addColorStop(1,   'rgba(180, 220, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    const drawSpike = (angle) => {
        ctx.save();
        ctx.translate(cx, cx);
        ctx.rotate(angle);
        const sg = ctx.createLinearGradient(-cx, 0, cx, 0);
        sg.addColorStop(0,   'rgba(200, 230, 255, 0)');
        sg.addColorStop(0.4, 'rgba(220, 240, 255, 0.18)');
        sg.addColorStop(0.5, 'rgba(255, 255, 255, 0.55)');
        sg.addColorStop(0.6, 'rgba(220, 240, 255, 0.18)');
        sg.addColorStop(1,   'rgba(200, 230, 255, 0)');
        ctx.fillStyle = sg;
        ctx.fillRect(-cx, -0.8, size, 1.6);
        ctx.restore();
    };
    drawSpike(0);
    drawSpike(Math.PI / 2);
    drawSpike(Math.PI / 4);
    drawSpike(-Math.PI / 4);
    return c;
},
};
