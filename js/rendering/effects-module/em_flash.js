// → em_flash.md#file
// @role: the baked flash dot, novas, and drawFlashes — the other half of this file, and the only part with nothing to do with stars

import { clamp, PI2 } from '../../core/co_math.js';
import { state } from '../../core/co_state.js';
// → em_flash.md#flash
import { EffectsModule } from '../re_effects.js';
export const FLASH = {
_FLASH_D: 64,
_flashMaster: null,
_flashTints: null,
_ensureFlashDot() {
    if (this._flashMaster) return;
    const D = this._FLASH_D, c = document.createElement('canvas');
    c.width = c.height = D;
    const x = c.getContext('2d'), cx = D / 2;
    // → em_flash.md#ensureflashdot
    const g = x.createRadialGradient(cx, cx, 0, cx, cx, cx);
    g.addColorStop(0,    'rgba(255,255,255,1)');
    g.addColorStop(0.40, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.80, 'rgba(255,255,255,0.14)');
    g.addColorStop(1,    'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.beginPath(); x.arc(cx, cx, cx, 0, Math.PI * 2); x.fill();
    this._flashMaster = c;
    this._flashTints = new Map();
},
_flashDot(gc) {
    this._ensureFlashDot();
    if (gc === '255,255,255' || !gc) return this._flashMaster;
    let t = this._flashTints.get(gc);
    if (!t) {
        const D = this._FLASH_D, c = document.createElement('canvas');
        c.width = c.height = D;
        const x = c.getContext('2d');
        x.drawImage(this._flashMaster, 0, 0);        // → em_flash.md#flashdot
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = `rgb(${gc})`;
        x.fillRect(0, 0, D, D);
        this._flashTints.set(gc, c);
        t = c;
    }
    return t;
},addFlash: (x, y, r, gc) => {
    state.flashes.push({ x, y, r: r * 0.05, maxR: r * 3, gc: gc || '255,255,255', life: 0.55, speed: 0.14, kind: "ring" });
    state.flashes.push({ x, y, r: r * 0.1, maxR: r * 2, gc: gc || '255,255,255', life: 0.45, speed: 0.12, kind: "fill" });
    state.flashes.push({ x, y, r: 0, maxR: r * 0.8, gc: gc || '255,255,255', life: 0.60, speed: 0.10, kind: "core" });
},

addNova: (x, y, r, gc) => {
    state.flashes.push({ x, y, r: r * 0.9, maxR: r * 1.6, gc: gc || '255,255,255', life: 0.9, speed: 0.18, kind: "white" });
    state.flashes.push({ x, y, r: r * 0.04, maxR: r * 3.5, gc: gc || '255,255,255', life: 0.70, speed: 0.11, kind: "ring" });
    state.flashes.push({ x, y, r: r * 0.08, maxR: r * 2.2, gc: gc || '255,255,255', life: 0.55, speed: 0.10, kind: "fill" });
    state.flashes.push({ x, y, r: r * 0.15, maxR: r * 1.3, gc: gc || '255,255,255', life: 0.65, speed: 0.09, kind: "fill" });
    state.flashes.push({ x, y, r: 0, maxR: r * 0.9, gc: gc || '255,255,255', life: 0.75, speed: 0.08, kind: "core" });
},

drawFlashes: (ctx, camZoom) => {
    for (let i = state.flashes.length - 1; i >= 0; i--) {
        const f = state.flashes[i];
        if (f.life <= 0) { state.flashes.splice(i, 1); continue; }
        const r = Math.max(0.1, f.r), a = clamp(f.life, 0, 1);
        const gc = f.gc || '255,255,255';

        if (f.kind === "ring") {
            // → em_flash.md#drawflashes
            ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, PI2);
            ctx.strokeStyle = `rgba(${gc},${a * 0.22})`;
            ctx.lineWidth = Math.max(0.3, (f.maxR * 0.025) / camZoom) * a;
            ctx.stroke();
        } else if (f.kind === "white" || f.kind === "fill") {
            const peak = f.kind === 'white' ? 0.30 : 0.13;
            const dot = EffectsModule._flashDot(f.kind === 'white' ? '255,255,255' : gc);
            ctx.globalAlpha = a * peak;
            ctx.drawImage(dot, f.x - r, f.y - r, r * 2, r * 2);
            ctx.globalAlpha = 1;
        }
        f.r += (f.maxR - f.r) * f.speed;
        f.life -= 0.010;
    }
},

};
