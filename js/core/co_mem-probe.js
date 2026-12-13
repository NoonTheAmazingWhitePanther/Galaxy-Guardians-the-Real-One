// → co_mem-probe.md#file
// @role: THE MEMORY CENSUS — every byte this engine holds, split into five sections and reconciled against the real heap. EXACT where the bytes are countable, ESTIMATE where they are shaped, UNKNOWN where the runtime will not say. The remainder is printed rather than absorbed

import { ManualOverrides } from './co_governor.js';
import { AtlasLedger } from './co_atlas-ledger.js';

// → co_mem-probe.md#sections
// FIVE SECTIONS, AND THE SPLIT IS BY HOW THE NUMBER IS OBTAINED, not by what
// the bytes are for. A census that mixes a byteLength with a guess produces one
// total nobody can defend. Each section carries its own confidence and the
// readout prints it beside the figure, every time.
//
//   GRAPHICS  EXACT     canvas backing store, w × h × 4 at device density
//   BUFFERS   EXACT     typed arrays, .byteLength, no arithmetic at all
//   VAULT     EXACT     localStorage, UTF-16, (key + value) × 2
//   LISTS     ESTIMATE  per-item bytes × count, the per-item figure DECLARED
//   ENGINE    UNKNOWN   V8 object overhead, GC slack, hidden classes, strings
export const SECTIONS = ['GRAPHICS', 'BUFFERS', 'VAULT', 'LISTS'];

const CONFIDENCE = {
  GRAPHICS: 'EXACT (floor — see AtlasLedger census coverage)',
  BUFFERS:  'EXACT (byteLength)',
  VAULT:    'EXACT (UTF-16)',
  LISTS:    'ESTIMATE (declared per-item × count)',
};

// → co_mem-probe.md#onegraphicsproducer
// GRAPHICS IS NOT RECOUNTED HERE. AtlasLedger already owns every baked surface
// and a second walk of the same canvases would be two producers of one
// signature — the rebake storm in a new costume. This section READS that total
// and inherits its floor: 8 of 26 allocators report, so GRAPHICS is a lower
// bound and the readout says so rather than letting the sum look complete.
const _graphicsBytes = () => AtlasLedger.totalBytes;

// → co_mem-probe.md#registry
// TWO WAYS IN, and the difference matters. declare() is a number the allocator
// already knows and will not change until it reallocates — it is written once
// and read for free. source() is a function the census CALLS, for anything that
// grows: a list, a ring, a map. A source is called on the probe's own clock and
// never on the frame path.
const _static  = new Map();   // key -> { section, bytes, meta }
const _sources = new Map();   // key -> { section, fn, meta }

// → co_mem-probe.md#itemsizes
// THE DECLARED PER-ITEM TABLE, and every figure in it is a DECLARATION. A JS
// object's true footprint depends on hidden class, property count, whether the
// engine has boxed a double and whether the array is packed — none of which is
// readable from inside the page. These are floors built from field counts at 8
// bytes a slot plus a 32-byte object header, and they are labelled ESTIMATE
// everywhere they surface. They are not measurements and must never be quoted
// as the engine's memory.
export const ITEM_BYTES = {
  particle: 120,   // x y px py vx vy mass radius heat flags + header
  spring:    72,   // a b rest k damp broken + header
  body:     560,   // the shell: com, bounds, palette, flags, cached spans
  loose:    104,   // a particle without the spring back-pointers
  snapshot:  48,   // per body per vault slot, the interpolation pair
  entry:     96,   // a probe entry, a history row, a ledger bucket
};

// → co_mem-probe.md#estimate
// count × declared. Returned as a number so a source can sum several kinds, and
// deliberately NOT rounded — the rounding belongs to the readout, where the
// confidence label sits next to it.
export function estimate(count, kind) {
  const n = Math.max(0, Number(count) || 0);
  const b = ITEM_BYTES[kind];
  return Number.isFinite(b) ? n * b : 0;
}

// → co_mem-probe.md#vault
// LOCALSTORAGE IS COUNTABLE EXACTLY and nothing in this engine has ever counted
// it. Strings are UTF-16, so a stored character is two bytes and the key pays
// the same as the value. This is the section that grows while nobody is
// looking: every history row, every layout book, every preference write.
function _vaultBytes() {
  if (typeof localStorage === 'undefined') return { bytes: 0, keys: 0, top: '—' };
  let bytes = 0, keys = 0, topKey = '', topB = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k === null) continue;
      const v = localStorage.getItem(k) || '';
      const b = (k.length + v.length) * 2;
      bytes += b; keys++;
      if (b > topB) { topB = b; topKey = k; }
    }
  } catch { return { bytes: 0, keys: 0, top: 'BLOCKED' }; }
  return { bytes, keys, top: topKey ? `${topKey} ${(topB / 1024).toFixed(0)}KB` : '—' };
}

// → co_mem-probe.md#heap
// THE ONLY NUMBER THE RUNTIME VOLUNTEERS, and it is not a measurement of what
// we allocated. usedJSHeapSize is quantized, lags a GC, and is absent outside
// Chromium. It is used here for ONE purpose: to be compared against what the
// census claims, so the part nobody has accounted for has a name and a size.
//
// CANVAS BACKING STORE IS NOT IN THE JS HEAP. It lives in the renderer's own
// allocation, so GRAPHICS must never be subtracted from usedJSHeapSize — doing
// so would make the unexplained figure smaller by exactly the amount we are
// most confident about, which is the wrong direction to be wrong in.
function _heapBytes() {
  const m = (typeof performance !== 'undefined') ? performance.memory : null;
  return m && Number.isFinite(m.usedJSHeapSize) ? m.usedJSHeapSize : null;
}

let _last = null;      // the finished sample
let _at   = 0;         // when it was taken
let _costMs = 0;       // what taking it cost
let _samples = 0;

export const MemProbe = {

  // → co_mem-probe.md#enabled
  // OFF IS THE DEFAULT AND OFF IS FREE. Nothing below runs, no map is walked,
  // no localStorage key is read. The same law DrawCallCounter and
  // PhysicsCounter already obey: a probe that costs while disabled is an
  // instrument that changed the experiment.
  get enabled() { return ManualOverrides.get('memProbeOn', 0) >= 1; },

  // → co_mem-probe.md#clock
  // ITS OWN CLOCK, NOT THE FRAME'S. The census walks maps and strings; doing
  // that per frame would put the instrument in the budget it is reporting on.
  // Default 500ms, the same order as the panel refresh rates.
  get intervalMs() {
    const n = Number(ManualOverrides.get('memProbeMs', 500));
    return Math.max(100, Math.min(5000, Number.isFinite(n) ? n : 500));
  },

  // → co_mem-probe.md#declare
  // A NUMBER THE ALLOCATOR ALREADY KNOWS. bytes is what was actually allocated,
  // never what was wanted — a clamped buffer reporting its wish moves the total
  // the wrong way and hides the clamp that worked.
  declare(section, key, bytes, meta = {}) {
    const b = Number(bytes);
    if (!SECTIONS.includes(section) || !key || !Number.isFinite(b) || b < 0) return false;
    _static.set(String(key), { section, bytes: b, ...meta });
    return true;
  },

  // → co_mem-probe.md#source
  // A FUNCTION THE CENSUS CALLS, for anything that grows. It must return bytes
  // and must not allocate to answer — a source that builds an array to measure
  // an array is measuring itself.
  source(section, key, fn, meta = {}) {
    if (!SECTIONS.includes(section) || !key || typeof fn !== 'function') return false;
    _sources.set(String(key), { section, fn, ...meta });
    return true;
  },

  release(key) { return _static.delete(String(key)) || _sources.delete(String(key)); },

  clear() { _static.clear(); _sources.clear(); _last = null; },

  // → co_mem-probe.md#sample
  // ONE PASS, and it times itself. A census that cannot say what it cost is a
  // knob with no reader: the cost is printed beside the total so a reader can
  // decide whether the instrument is worth its own weight at this interval.
  sample(now = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
    if (!this.enabled) return _last;
    if (_last && now - _at < this.intervalMs) return _last;
    const t0 = (typeof performance !== 'undefined') ? performance.now() : now;

    const sec = { GRAPHICS: 0, BUFFERS: 0, VAULT: 0, LISTS: 0 };
    const rows = [];

    sec.GRAPHICS = _graphicsBytes();
    rows.push({ key: 'atlases', section: 'GRAPHICS', bytes: sec.GRAPHICS });

    for (const [key, e] of _static) {
      sec[e.section] += e.bytes;
      rows.push({ key, section: e.section, bytes: e.bytes });
    }

    for (const [key, e] of _sources) {
      let b = 0;
      // A THROWING SOURCE IS A ZERO WITH A NAME, never a dead census. One
      // module tearing down mid-sample must not take the reading with it.
      try { b = Number(e.fn()) || 0; } catch { b = 0; }
      if (b < 0) b = 0;
      sec[e.section] += b;
      rows.push({ key, section: e.section, bytes: b });
    }

    const v = _vaultBytes();
    sec.VAULT += v.bytes;
    rows.push({ key: 'localStorage', section: 'VAULT', bytes: v.bytes, keys: v.keys });

    // HEAP SECTIONS ONLY. GRAPHICS is renderer memory and is excluded from the
    // reconciliation on purpose — see #heap.
    const claimedHeap = sec.BUFFERS + sec.LISTS + sec.VAULT;
    const heap = _heapBytes();

    _last = {
      sections: sec,
      rows: rows.sort((a, b) => b.bytes - a.bytes),
      total: sec.GRAPHICS + claimedHeap,
      claimedHeap,
      heap,
      // POSITIVE MEANS UNACCOUNTED, and that is the useful direction. Negative
      // would mean the census claims more than the heap holds, which is a bug
      // in a declared figure and is reported rather than clamped away.
      unexplained: heap === null ? null : heap - claimedHeap,
      vaultKeys: v.keys,
      vaultTop:  v.top,
    };
    _at = now;
    _samples++;
    _costMs = ((typeof performance !== 'undefined') ? performance.now() : now) - t0;
    return _last;
  },

  get last() { return _last; },
  get sections() { return _last ? _last.sections : null; },
  get totalMB() { return _last ? +(_last.total / 1048576).toFixed(2) : 0; },

  // → co_mem-probe.md#fits
  // DOES THE INSTRUMENT FIT THE BEAT IT IS REPORTING ON. The census runs on its
  // own clock, so its cost is amortised: one sample every intervalMs against a
  // beat of 1000/hz. Over 5% of one beat and it is no longer free, and the
  // answer is to raise the interval, not to keep the number and hope.
  fitsBeat(hz) {
    const h = Math.max(1, Number(hz) || 60);
    const beat = 1000 / h;
    const perBeat = _costMs * (beat / this.intervalMs);
    return { beatMs: +beat.toFixed(2), costMs: +_costMs.toFixed(3),
             perBeatMs: +perBeat.toFixed(4), fits: perBeat < beat * 0.05 };
  },

  get debugInfo() {
    const s = _last;
    const mb = (b) => `${(b / 1048576).toFixed(2)} MB`;
    if (!s) {
      return {
        state: this.enabled ? 'ARMED — no sample yet' : 'OFF',
        totalMB: '—', graphics: '—', buffers: '—', vault: '—', lists: '—',
        heap: '—', unexplained: '—', sources: _sources.size, declared: _static.size,
        costMs: '—', interval: `${this.intervalMs} ms`, samples: _samples,
        heaviest: '—', vaultKeys: '—', confidence: 'no reading',
      };
    }
    return {
      state:       'LIVE',
      totalMB:     this.totalMB,
      graphics:    `${mb(s.sections.GRAPHICS)}  EXACT·floor`,
      buffers:     `${mb(s.sections.BUFFERS)}  EXACT`,
      vault:       `${mb(s.sections.VAULT)}  EXACT`,
      lists:       `${mb(s.sections.LISTS)}  ESTIMATE`,
      heap:        s.heap === null ? 'UNAVAILABLE (not Chromium)' : mb(s.heap),
      // THE HONEST REMAINDER. Everything the census does not explain, named as
      // such. It is not an error and it is not overhead we have measured — it
      // is the size of what nobody has wired yet, and shrinking it is the work.
      unexplained: s.unexplained === null ? 'UNKNOWN — no heap reading'
                                          : `${mb(s.unexplained)}  UNACCOUNTED`,
      declared:    _static.size,
      sources:     _sources.size,
      vaultKeys:   s.vaultKeys,
      vaultTop:    s.vaultTop,
      heaviest:    s.rows.length ? `${s.rows[0].key} ${mb(s.rows[0].bytes)}` : '—',
      top:         s.rows.slice(0, 6).map(r => `${r.key} ${(r.bytes / 1048576).toFixed(1)}`).join(' · ') || '—',
      costMs:      +_costMs.toFixed(3),
      interval:    `${this.intervalMs} ms`,
      samples:     _samples,
      confidence:  'GRAPHICS+BUFFERS+VAULT exact · LISTS declared · the rest UNKNOWN',
    };
  },
};

// → co_mem-probe.md#handle
if (typeof window !== 'undefined') window.MemProbe = MemProbe;

export default MemProbe;
