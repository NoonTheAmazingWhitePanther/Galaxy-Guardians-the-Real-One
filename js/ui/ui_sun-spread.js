// → ui_sun-spread.md#file
// @role: the ONE satellite placement law — a 12-slot clock ring per anchor, 30° apart, walked from straight up until a free slot is found. Never a per-fan angle list again

export const SunSpread = {
  SLOTS: 12,
  STEP_DEG: 360 / 12,    // → ui_sun-spread.md#sunspread
  START_DEG: -90,

  slotAngle(slot) {
    return (this.START_DEG + slot * this.STEP_DEG) * Math.PI / 180;
  },

  MAX_LAPS: 3,

  place(anchors, sats, env) {
    const placed = new Map();
    const taken = {};                        // → ui_sun-spread.md#taken
    const half = env.size / 2;
    const obGap  = env.gap ?? 4;             // → ui_sun-spread.md#obgap
    const satGap = env.satGap ?? 1;          // → ui_sun-spread.md#satgap
    // → ui_sun-spread.md#place

    const anchorHalf = env.anchorHalf ?? env.size * 1.5;  // → ui_sun-spread.md#anchorhalf
    const edgeGap = Math.max(0, env.radius - anchorHalf - env.size / 2);
    const rowStep = env.size + edgeGap;

    const collides = (a, b, g) =>
      a.left - g < b.right && a.right + g > b.left &&
      a.top - g < b.bottom && a.bottom + g > b.top;

    for (const sat of sats) {
      const anchor = anchors[sat.family];
      if (!anchor) { console.warn(`[SunSpread] no anchor for family "${sat.family}" (${sat.id})`); continue; }

      const dir = anchor.x < env.screenW / 2 ? 1 : -1;
      const slotAt = k => ((k * dir) % this.SLOTS + this.SLOTS) % this.SLOTS;

      let chosen = null;
      for (let lap = 0; lap < this.MAX_LAPS && !chosen; lap++) {
        const key = `${sat.family}:${lap}`;
        if (!taken[key]) taken[key] = new Set();
        const R = env.radius + lap * rowStep;

        const tryPlace = (slot) => {
          if (taken[key].has(slot)) return false;
          const a = this.slotAngle(slot);
          const cx = anchor.x + R * Math.cos(a);
          const cy = anchor.y + R * Math.sin(a);
          const rect = { left: cx - half, top: cy - half, right: cx + half, bottom: cy + half };
          // → ui_sun-spread.md#tryplace
          if (rect.left < 0 || rect.top < 0 || rect.right > env.screenW || rect.bottom > env.screenH) return false;
          if (env.obstacles?.some(o => collides(rect, o, obGap))) return false;
          for (const p of placed.values()) {
            if (collides(rect, { left: p.cx - p.w / 2, top: p.cy - p.h / 2, right: p.cx + p.w / 2, bottom: p.cy + p.h / 2 }, satGap)) return false;
          }
          chosen = { cx, cy, slot, lap, key };
          return true;
        };

        if (lap === 0) {
          for (let k = 0; k < this.SLOTS && !chosen; k++) tryPlace(slotAt(k));
        } else {
          const inner = taken[`${sat.family}:${lap - 1}`] ?? new Set();
          let lastInnerK = -1;
          for (let k = 0; k < this.SLOTS; k++) if (inner.has(slotAt(k))) lastInnerK = k;
          for (let k = 0; k < this.SLOTS && !chosen; k++) {
            const slot = slotAt(k);
            if (inner.has(slot)) tryPlace(slot);
          }
          if (!chosen) {
            let newRayUsed = false;
            for (const s of taken[key]) if (!inner.has(s)) { newRayUsed = true; break; }
            if (!newRayUsed) {
              for (let k = lastInnerK + 1; k < this.SLOTS && !chosen; k++) {
                const slot = slotAt(k);
                if (!inner.has(slot)) tryPlace(slot);
              }
            }
          }
        }
      }

      if (!chosen) {
        console.warn(`[SunSpread] "${sat.id}": no free slot on "${sat.family}" ring after ${this.MAX_LAPS} laps — forced to slot 0`);
        const a = this.slotAngle(0);
        chosen = { cx: anchor.x + env.radius * Math.cos(a), cy: anchor.y + env.radius * Math.sin(a), slot: 0, lap: 0, key: `${sat.family}:0` };
        if (!taken[chosen.key]) taken[chosen.key] = new Set();
      }

      taken[chosen.key].add(chosen.slot);
      placed.set(sat.id, {
        cx: chosen.cx, cy: chosen.cy,
        w: env.size, h: env.size,
        slot: chosen.slot, lap: chosen.lap,
        angle: this.START_DEG + chosen.slot * this.STEP_DEG,
        family: sat.family
      });
    }
    return placed;
  }
};

export default SunSpread;
