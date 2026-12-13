// → ph_creation.md#file
// @role: entity creation — particles, springs, ring spawning, and the debris split when a particle dies
import { hypot, lerp, rnd, rndR } from '../core/co_math.js';
import { QueOps } from '../core/co_que-ops.js';
import { config } from '../core/co_config.js';
import { state, SUN, DYING_FRAMES } from '../core/co_state.js';
import { AnimOps } from '../core/co_anim-ops.js';
import { DEFAULT_MATERIAL } from '../materials/ma_base-material.js';
import { BurningSystem } from '../heat/he_burning-system.js';

// → ph_creation.md#addflash
const addFlash = (x, y, r, gc) => {
    const validGc = gc || '255,255,255';
    QueOps.add({
        subject: 'rendering', priority: 2, cost: 1, maxLateMs: 250,
        fn: () => {
            state.flashes.push({ x, y, r: r * 0.05, maxR: r * 3, gc: validGc, life: 0.55, speed: 0.14, kind: "ring" });
            state.flashes.push({ x, y, r: r * 0.1, maxR: r * 2, gc: validGc, life: 0.45, speed: 0.12, kind: "fill" });
            state.flashes.push({ x, y, r: 0, maxR: r * 0.8, gc: validGc, life: 0.60, speed: 0.10, kind: "core" });
        }
    });
};

export const addNova = (x, y, r, gc) => {
    const validGc = gc || '255,255,255';
    QueOps.add({
        subject: 'rendering', priority: 2, cost: 1, maxLateMs: 250,
        fn: () => {
            state.flashes.push({ x, y, r: r * 0.9, maxR: r * 1.6, gc: validGc, life: 0.9, speed: 0.18, kind: "white" });
            state.flashes.push({ x, y, r: r * 0.04, maxR: r * 3.5, gc: validGc, life: 0.70, speed: 0.11, kind: "ring" });
            state.flashes.push({ x, y, r: r * 0.08, maxR: r * 2.2, gc: validGc, life: 0.55, speed: 0.10, kind: "fill" });
            state.flashes.push({ x, y, r: r * 0.15, maxR: r * 1.3, gc: validGc, life: 0.65, speed: 0.09, kind: "fill" });
            state.flashes.push({ x, y, r: 0, maxR: r * 0.9, gc: validGc, life: 0.75, speed: 0.08, kind: "core" });
        }
    });
};

let _idCounter = 0;
const nextId = () => `e_${Date.now()}_${(_idCounter++).toString(36)}_${Math.random().toString(36).slice(2, 5)}`;

export const makeParticle = (x, y, mass, pal, isCore) => ({
    id: nextId(), x, y, vx: 0, vy: 0, fx: 0, fy: 0,
    mass: mass || 1, pal, isCore: !!isCore, body: null, dead: false, heat: 0
});

export const makeSpring = (a, b, restLen, stiff, breakAt) => ({
    a, b, restLen, stiff: stiff || config.SPRING_K,
    breakAt: breakAt || (restLen * config.BREAK_MULT), broken: false
});

// → ph_creation.md#estimateparticlecount
export const estimateParticleCount = (radius) => {
    const spacing = config.PARTICLE_R * 1.82;
    const rows = Math.ceil(radius / spacing) * 2 + 1, cols = rows;
    const ox = -(cols - 1) * spacing * 0.5, oy = -(rows - 1) * spacing * 0.5;
    let n = 0;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const px = ox + col * spacing + (row % 2) * 0.5 * spacing, py = oy + row * spacing;
            if (hypot(px, py) > radius + spacing * 0.3) continue;
            n++;
        }
    }
    return Math.max(1, n);
};export const makeBody = (cx, cy, radius, material, plane = 0) => {
    // → ph_creation.md#material-sync
    // pal used to be handed in directly, picked from PALS by the caller.
    // It's now derived from material.baseColor — same {hi,mid,lo,gc} shape,
    // so every existing renderer read of body.pal / p.pal keeps working
    // unchanged. material itself is what's new: body.material is the only
    // pointer to it, read by pt_integrate.js and re_bodies.js this session.
    const mat = material || DEFAULT_MATERIAL;
    const pal = mat.baseColor;
    const particles = [], springs = [], grid = {};
    const spacing = config.PARTICLE_R * 1.82;
    const rows = Math.ceil(radius / spacing) * 2 + 1, cols = rows;
    const ox = cx - (cols - 1) * spacing * 0.5, oy = cy - (rows - 1) * spacing * 0.5;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const px = ox + col * spacing + (row % 2) * 0.5 * spacing, py = oy + row * spacing;
            const dx = px - cx, dy = py - cy;
            if (hypot(dx, dy) > radius + spacing * 0.3) continue;
            const p = makeParticle(px, py, 1, pal, hypot(dx, dy) < radius * 0.3);
            grid[`${col},${row}`] = particles.length;
            particles.push(p);
        }
    }
    const dirs = [[1, 0], [0, 1], [1, 1], [-1, 1], [2, 0], [0, 2]];
    const seen = new Set();
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const ai = grid[`${col},${row}`];
            if (ai === undefined) continue;
            for (const [dc, dr] of dirs) {
                const bi = grid[`${col + dc},${row + dr}`];
                if (bi === undefined) continue;
                const key = ai < bi ? `${ai}-${bi}` : `${bi}-${ai}`;
                if (seen.has(key)) continue;
                seen.add(key);
                const pa = particles[ai], pb = particles[bi];
                const len = hypot(pb.x - pa.x, pb.y - pa.y);
                const isDirect = len < spacing * 1.2;
                // → ph_creation.md#material-springs
                // stiffMult/breakMult were declared on Material and read by
                // nothing — makeSpring baked a flat config.SPRING_K /
                // BREAK_MULT into every body regardless of mat. One spring
                // quality existed in the whole engine. This bakes the
                // per-material scale in at creation time, same as isDirect
                // already scales the cross-brace springs — core-immutability
                // holds, pt_springs.js still reads one flat number per spring.
                const sMult = mat.springStiffMult || 1, bMult = mat.springBreakMult || 1;
                springs.push(makeSpring(ai, bi, len,
                    (isDirect ? config.SPRING_K : config.SPRING_K * 0.6) * sMult,
                    (isDirect ? len * config.BREAK_MULT : len * config.BREAK_MULT * 0.8) * bMult));
            }
        }
    }
    let tm = 0;
    for (const p of particles) {
        p.mass = lerp(2.0, 0.6, hypot(p.x - cx, p.y - cy) / radius);
        p.plane = plane | 0;       // → ph_creation.md#makebody
        tm += p.mass;
    }
    const shineIntensity = 0.3 + Math.random() * 0.7;   // → ph_creation.md#shineintensity
    const shineCount = Math.floor(3 + shineIntensity * 4);   // → ph_creation.md#shinecount
    const body = {
        id: nextId(), particles, springs, pal, material: mat, cx, cy, mass: tm, radius,
        dead: false, gravMult: 1.0, plane: plane | 0,
        mergeDelay: (plane | 0) !== 0 ? (config.PLANE_MERGE_GRACE | 0) : 0,
        mergeSoft: 0, mergeTries: 0,
        shine: {
            intensity: shineIntensity,
            count: shineCount,
            points: Array.from({ length: shineCount }, () => ({
                angle: Math.random() * Math.PI * 2,
                distance: Math.random() * radius * 0.8,
                brightness: 0.4 + Math.random() * 0.6
            }))
        }
    };
    for (const p of particles) p.body = body;   // → ph_creation.md#pbody — declared in makeParticle, never assigned until now
    return body;
};

export const spawnDeathBurst = (body) => {
    // → ph_creation.md#spawndeathburst
    // Was spawnRing — the orbital debris loop is removed completely (ruling,
    // 2026-09-08), extremely bad on device. Death debris now comes only
    // from the explosion-scatter block in splitDeadParticles below. This is
    // the flash/nova burst, nothing else — renamed because it no longer
    // spawns a ring.
    const rx = body.cx, ry = body.cy;
    const gc = (body.pal && body.pal.gc) ? body.pal.gc : '255,255,255';
    addFlash(rx, ry, body.radius * 4, gc);
    addNova(rx, ry, body.radius * 3, gc);
};

export const splitDeadParticles = (body) => {
    const { particles: ps, springs: ss } = body;
    const n = ps.length; if (!n) return;
    const adj = Array.from({ length: n }, () => []);
    for (const sp of ss) {
        if (!sp.broken && !ps[sp.a].dead && !ps[sp.b].dead) {
            adj[sp.a].push(sp.b); adj[sp.b].push(sp.a);
        }
    }
    const vis = new Uint8Array(n);
    let seed = -1;
    for (let i = 0; i < n; i++) { if (!ps[i].dead) { seed = i; break; } }
    if (seed === -1) return;
    const q = [seed]; vis[seed] = 1;
    while (q.length) {
        const c = q.shift();
        for (const nb of adj[c]) { if (!vis[nb]) { vis[nb] = 1; q.push(nb); } }
    }
    let alive = 0, debrisCount = 0;
    const MAX_DEBRIS = 5;
    for (let i = 0; i < n; i++) {
        const p = ps[i];
        if (p.dead) continue;
        if (!vis[i]) {
            if (debrisCount < MAX_DEBRIS && state.loose.length < 280) {
                const _p = p;
                QueOps.add({
                    subject: 'particles', priority: 2, cost: 1,
                    fn: () => {
                        if (state.loose.length >= 280) return;
                        state.loose.push({
                            id: nextId(), x: _p.x, y: _p.y, vx: _p.vx, vy: _p.vy,
                            mass: _p.mass, pal: _p.pal, material: body.material, heat: _p.heat, life: 1,
                            plane: _p.plane | 0,
                            decay: rndR(0.004, 0.008), isBurnt: false, burnedAt: 0,
                            meltRate: rndR(0.003, 0.008), detachSpeed: rndR(8, 16),
                            birthTime: performance.now()
                        });
                    }
                });
                debrisCount++;
            }
            p.dead = true;
        } else { alive++; }
    }
    if (alive < Math.max(3, n * 0.08)) {
        const remaining = n - debrisCount;
        if (remaining > 0 && state.loose.length < 295) {
            const burst = Math.min(MAX_DEBRIS - debrisCount, remaining);
            for (let i = 0; i < burst; i++) {
                const _pi = ps[i];
                // → ph_creation.md#explosion-scatter
                // Was vx/vy inherited straight from the dying particle — debris
                // just drifted on whatever momentum it already had. This is the
                // one place that's actually an explosion: a random outward kick
                // on top of that, so debris scatters instead of coasting.
                const scatterAngle = Math.random() * Math.PI * 2;
                const scatterSpeed = rndR(6, 16);
                const evx = _pi.vx + Math.cos(scatterAngle) * scatterSpeed;
                const evy = _pi.vy + Math.sin(scatterAngle) * scatterSpeed;
                QueOps.add({
                    subject: 'particles', priority: 3, cost: 1,
                    fn: () => {
                        if (state.loose.length >= 295) return;
                        state.loose.push({
                            id: nextId(), x: _pi.x, y: _pi.y, vx: evx, vy: evy,
                            mass: _pi.mass, pal: _pi.pal, material: body.material, heat: _pi.heat, life: 0.6,
                            decay: rndR(0.005, 0.01), isBurnt: false, burnedAt: 0,
                            meltRate: rndR(0.005, 0.012), detachSpeed: rndR(12, 22),
                            birthTime: performance.now()
                        });
                    }
                });
            }
        }
        spawnDeathBurst(body);
        // → ph_creation.md#dying-not-dead
        // HELD, NOT SPLICED. This used to be `body.dead = true` here, one line
        // before compactDead removed it — same tick, zero transition frames.
        // It now enters a registered AnimOps sequence (family 'melt',
        // loop:false) and stays in state.bodies until compactDead sees the
        // sequence report done. body.dead is set there, not here — see
        // pt_split.md#dying-promotion.
        if (!body._dying) {
            body._dying = true;
            body._dyingRadius = body.radius;
            // → ph_creation.md#melt-trajectory
            // getMeltTarget was written and never called — a real target
            // position (sun, or nearer nova if one is closer) already
            // existed. Fixed once here, not recomputed per frame: the sun
            // and any nova can move while this body is dying, but chasing a
            // moving target mid-dissolve is a second decision, not this
            // pass. Consumed by compactDead's position lerp.
            const target = BurningSystem.getMeltTarget(body);
            body._meltStartX = body.cx;
            body._meltStartY = body.cy;
            body._meltTargetX = target.x;
            body._meltTargetY = target.y;
            AnimOps.register(`melt.${body.id}`, { frames: DYING_FRAMES, step: 1, family: 'melt', loop: false });
        }
    }
};