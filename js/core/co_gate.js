// → co_gate.md#file
// @role: GATES — pass/skip on the SYNCHRONOUS path, one Map lookup per label. Keyed on MsProbe's dot-labels, so the measurement namespace IS the control namespace

const _gates = new Map();    // → co_gate.md#gates

export const Gate = {
  // → co_gate.md#gate
  declare(label, opts = {}) {
    const g = _gates.get(label) || { every: 1, mute: false, n: 0, skipped: 0, passed: 0 };
    if (Number.isFinite(opts.every)) g.every = Math.max(1, opts.every | 0);
    if (opts.mute !== undefined) g.mute = !!opts.mute;
    _gates.set(label, g);
    try { window.UpdateFeed?.push(`GATE ${label} ${g.mute ? 'MUTE' : '1/' + g.every}`); } catch (_) {}
    return g;
  },

  clear(label) { _gates.delete(label); },
  clearAll()   { _gates.clear(); },

  pass(label) {
    const g = _gates.get(label);
    if (!g) return true;
    if (g.mute) { g.skipped++; return false; }
    g.n++;
    if (g.n % g.every === 0) { g.passed++; return true; }
    g.skipped++;
    return false;
  },

  list() {
    const out = [];
    for (const [label, g] of _gates) out.push({ label, every: g.every, mute: g.mute, skipped: g.skipped, passed: g.passed });
    return out;
  },

  get stats() {
    let skipped = 0, passed = 0;
    for (const g of _gates.values()) { skipped += g.skipped; passed += g.passed; }
    return { declared: _gates.size, skipped, passed };
  },
};

if (typeof window !== 'undefined') window.Gate = Gate;

export default Gate;
