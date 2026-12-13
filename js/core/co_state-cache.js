// → co_state-cache.md#file
// @role: THE VAULT — physics snapshots held for interpolation, sized from CONFIG.physics.VAULT_SIZE
import { CONFIG } from '../config/cf_config-index.js';
import { TrailGov } from './co_governor.js';

export const StateCache = {
    buffer: [],
    isReady: false,

    // → co_state-cache.md#statecache
    get maxSize() {
        return Math.max(CONFIG.physics.VAULT_SIZE, Math.min(1002, TrailGov.maxTrails + 2));
    },

    _f(v, fallback = 0) {
        return Number.isFinite(v) ? v : fallback;
    },

    _synthIds: new WeakMap(),
    _synthSeq: 0,
    _idOf(b) {
        if (b.id != null) return b.id;
        let sid = this._synthIds.get(b);
        if (sid === undefined) { sid = `synth_${this._synthSeq++}`; this._synthIds.set(b, sid); }
        return sid;
    },

    captureSnapshot(bodies, loose) {
        if (bodies.length === 0 && loose.length === 0) {
            return { bodies: [], loose: [] };
        }

        // → co_state-cache.md#capturesnapshot
        const snapshotBodies = [];
        for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            if (b.dead) continue;
            snapshotBodies.push({
                id: this._idOf(b),
                cx: this._f(b.cx, 0),
                cy: this._f(b.cy, 0),
                vx: this._f(b.vx, 0),
                vy: this._f(b.vy, 0),
                radius: this._f(b.radius, 10),
                rotation: this._f(b.rotation, 0),
                pal: b.pal,
                dead: false
            });
        }

        const seenIds = new Set();
        const snapshotLoose = [];
        for (let i = 0; i < loose.length; i++) {
            const p = loose[i];
            if (!p) continue;
            const id = (p.id != null) ? p.id : `l_${i}`;
            if (seenIds.has(id)) continue;
            seenIds.add(id);

            snapshotLoose.push({
                id: id,
                x: this._f(p.x, 0),
                y: this._f(p.y, 0),
                vx: this._f(p.vx, 0),
                vy: this._f(p.vy, 0),
                life: this._f(p.life, 0),
                maxLife: this._f(p.maxLife, p.life),
                r: this._f(p.r, 0),
                pal: p.pal
            });
        }

        return { bodies: snapshotBodies, loose: snapshotLoose };
    },

    push(snapshot) {
        this.buffer.push(snapshot);
        // → co_state-cache.md#push
        if (this.buffer.length > this.maxSize) {
            this.buffer.shift();
        }
    },

    getInterpolationData(alpha) {
        if (this.buffer.length < 2) return null;
        const len = this.buffer.length;
        return {
            stateA: this.buffer[len - 2],
            stateB: this.buffer[len - 1],
            // → co_state-cache.md#getinterpolationdata
            stateP: len >= 3 ? this.buffer[len - 3] : null,
            alpha: alpha
        };
    },

    getRecentBodies(n) {
        const len = this.buffer.length;
        if (len < 2 || n < 1) return [];
        const count = Math.min(n, len - 1);
        const out = [];
        for (let i = len - 1 - count; i < len - 1; i++) {
            out.push(this.buffer[i].bodies);
        }
        return out;
    },

    clear() {
        this.buffer = [];
        this.isReady = false;  // → co_state-cache.md#clear
    },

    get debugInfo() {
        const used = this.buffer.length;
        const max  = this.maxSize;
        return {
            ready:  this.isReady,
            used,
            max,
            fill:   max > 0 ? ((used / max) * 100).toFixed(0) + '%' : '0%',
            bodies: used > 0 ? (this.buffer[used - 1]?.bodies?.length ?? 0) : 0,
            loose:  used > 0 ? (this.buffer[used - 1]?.loose?.length  ?? 0) : 0,
        };
    }
};