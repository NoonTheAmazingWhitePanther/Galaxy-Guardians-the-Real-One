// @role: THE ATLAS CENSUS — every baked surface's bytes in one place, against one declared ceiling. It DECIDES NOTHING: four allocators already held four private caps that never met, so the first missing thing is not a policy, it is a total

import { ManualOverrides } from './co_governor.js';

// FOUR CAPS, NO SUM. starAtlasCapMB is 16, novaAtlasCapMB is 24, sunAtlasKB is
// 6144, and the accumulator, the slider atlas, the dot atlas, GraphBake and the
// body glow bake declare nothing at all. Each of the three was individually
// reasonable and their sum was never computed by anything. A broker that starts
// reallocating before the total is known is the empty-dataset false PASS in a
// new costume, so this file reports and does not act.
const _r = new Map();

// THE CEILING IS DECLARED, NOT MEASURED, AND SAYS SO. Chrome on Android caps
// total canvas backing store well below device RAM, and crossing it yields a
// silently dropped surface rather than a throw — there is nothing to catch. The
// real number can only come off the POCO. Until it does, `headroom` is a
// comparison against a guess and every reader of it must treat it as one.
const _ceilingMB = () => Math.max(8, Math.min(2048, ManualOverrides.get('atlasCeilingMB', 96)));

export const AtlasLedger = {

  // bytes is what the allocator ACTUALLY allocated, never what it wanted. A
  // clamped atlas that reports its wish is worse than no entry: it moves the
  // total in the wrong direction and hides the clamp that already worked.
  declare(key, bytes, meta = {}) {
    const b = Number(bytes);
    if (!key || !Number.isFinite(b) || b < 0) return false;
    _r.set(String(key), { bytes: b, ...meta });
    return true;
  },

  release(key) { return _r.delete(String(key)); },

  clear() { _r.clear(); },

  get totalBytes() {
    let n = 0;
    for (const e of _r.values()) n += e.bytes;
    return n;
  },

  get totalMB() { return +(this.totalBytes / 1048576).toFixed(2); },

  get ceilingMB() { return _ceilingMB(); },

  // 0 = nothing claimed, 1 = at the declared ceiling. Over 1 is legal to report
  // and is the whole reason this exists.
  get load() {
    const cap = _ceilingMB() * 1048576;
    return cap > 0 ? +(this.totalBytes / cap).toFixed(3) : 0;
  },

  // Sorted heaviest first: the census is only useful if it names who to ask.
  get census() {
    return [..._r.entries()]
      .map(([key, e]) => ({ key, mb: +(e.bytes / 1048576).toFixed(2), ...e }))
      .sort((a, b) => b.mb - a.mb);
  },

  get debugInfo() {
    const c = this.census;
    return {
      surfaces:  c.length,
      totalMB:   this.totalMB,
      ceilingMB: this.ceilingMB,
      loadPct:   +(this.load * 100).toFixed(1),
      // The ceiling is a declaration. Saying so in the readout is the only
      // thing stopping the number from being quoted later as a measurement.
      ceiling:   'DECLARED — the device has not voted',
      heaviest:  c.length ? `${c[0].key} ${c[0].mb}MB` : '—',
      top:       c.slice(0, 6).map(x => `${x.key} ${x.mb}`).join(' · ') || '—',
    };
  },
};

if (typeof window !== 'undefined') window.AtlasLedger = AtlasLedger;

export default AtlasLedger;
