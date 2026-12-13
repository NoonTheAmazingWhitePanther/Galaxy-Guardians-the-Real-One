// → in_key-health.md#file
// @role: the four-colour keyboard — blue bound, grey unbound, red badly bound, yellow called but buggy. EVERY COLOUR NEEDS EVIDENCE: each state is derived from something checkable, never a hand-kept list

export const KeyHealth = {
  // → in_key-health.md#keyhealth
  _thrown: new Map(),
  _probes: new Map(),

  COLORS: {
    blue:   { fill: 'rgba(127,216,255,0.16)', line: 'rgba(127,216,255,0.75)', text: '#7fd8ff' },
    grey:   { fill: 'rgba(150,160,175,0.10)', line: 'rgba(170,180,195,0.34)', text: 'rgba(205,214,226,0.68)' },
    red:    { fill: 'rgba(255,107,107,0.18)', line: 'rgba(255,107,107,0.80)', text: '#ff9b9b' },
    yellow: { fill: 'rgba(255,205,90,0.16)',  line: 'rgba(255,205,90,0.80)',  text: '#ffd77f' },
  },

  probe(key, fn) { if (typeof fn === 'function') this._probes.set(key, fn); },

  noteThrow(key, err) {
    const rec = this._thrown.get(key) || { count: 0, msg: '', last: 0 };
    rec.count++;
    rec.last = Date.now();
    rec.msg = (err && (err.message || String(err))) || 'threw';
    this._thrown.set(key, rec);
    console.error(`[KeyHealth] '${key}' handler threw (${rec.count}×): ${rec.msg}`);
    return rec;
  },

  clear(key) { if (key === undefined) this._thrown.clear(); else this._thrown.delete(key); },

  _kb() { try { return window._InKeyboard || null; } catch (_) { return null; } },
  _br() { try { return window._ButtonRegistry || null; } catch (_) { return null; } },
  _hm() { try { return window._HotkeyMap || null; } catch (_) { return null; } },

  claims(key) {
    const kb = this._kb(), br = this._br(), hm = this._hm();
    const named = String(key).length > 1;
    const same = (a, b) => (named ? String(a).toLowerCase() === String(b).toLowerCase() : a === b);
    let binding = null, button = null, action = null;
    try { binding = (kb?.list?.() || []).find((b) => same(b.key, key)) || null; } catch (_) {}
    try { button = (br?.list?.() || []).find((b) => b?.hotkey && same(b.hotkey, key)) || null; } catch (_) {}
    try { action = (hm?.list?.() || []).find((a) => same(a.key, key)) || null; } catch (_) {}
    return { binding, button, action };
  },

  state(key) {
    const { binding, button, action } = this.claims(key);
    if (!binding && !button && !action) return 'grey';
    // → in_key-health.md#state
    if ([binding, button, action].filter(Boolean).length > 1) return 'red';
    if (this._thrown.has(key)) return 'yellow';
    if (binding) {
      const p = this._probes.get(key);
      if (p) { try { if (!p()) return 'yellow'; } catch (_) { return 'yellow'; } }
    }
    if (button) {
      let ok = null;
      try { ok = this._br()?.healthy?.(button.id); } catch (_) { ok = false; }
      if (ok === false) return 'yellow';
    }
    if (action) {
      if (!action.entry) return 'yellow';
      const pr = action.entry.probe;
      if (typeof pr === 'function') {
        try { if (!pr()) return 'yellow'; } catch (_) { return 'yellow'; }
      }
    }
    return 'blue';
  },

  isProbed(key) {
    const { binding, button, action } = this.claims(key);
    if (binding && this._probes.has(key)) return true;
    if (button) {
      try { return this._br()?.healthy?.(button.id) !== null; } catch (_) { return false; }
    }
    if (action) return typeof action.entry?.probe === 'function';
    return false;
  },

  why(key) {
    const s = this.state(key);
    const { binding, button, action } = this.claims(key);
    if (s === 'grey') return 'No engine binding claims this key. (A virtual key still sends its character.)';
    if (s === 'red') {
      const who = [];
      if (action) who.push(`hotkey map \u2192 ${action.id}`);
      if (button) who.push(`button '${button.id}'`);
      if (binding) who.push(`binding "${binding.label}"`);
      return `CLAIMED ${who.length}\u00d7 (${who.join(' \u00b7 ')}). Dispatch order is ` +
             `hotkey map \u2192 buttons \u2192 bindings, so only the FIRST can ever run.`;
    }
    if (s === 'yellow') {
      const t = this._thrown.get(key);
      if (t) return `Called, but THREW ${t.count}× — ${t.msg}`;
      if (button) {
        return `Called, but button '${button.id}' target is MISSING — the handler runs ` +
               `through optional chaining and does nothing.`;
      }
      if (action) {
        return action.entry
          ? `Bound to '${action.id}', but its probe fails — the action is not connected.`
          : `Bound to '${action.id}', which is NOT a registered action any more.`;
      }
      return 'Called, but its target is missing — the handler runs and does nothing.';
    }
    const who = binding ? `${binding.label} (${binding.on})`
              : action ? `${action.entry?.name || action.id}`
              : `button '${button.id}'`;
    return `Bound: ${who}${this.isProbed(key) ? ' \u00b7 probe passes' : ' \u00b7 no probe declared'}`;
  },

  colorOf(key) { return this.COLORS[this.state(key)]; },

  tally(keys) {
    const t = { blue: 0, grey: 0, red: 0, yellow: 0, probed: 0, claimed: 0 };
    for (const k of keys) {
      const s = this.state(k);
      t[s]++;
      if (s !== 'grey') {
        t.claimed++;
        if (this.isProbed(k)) t.probed++;
      }
    }
    return t;
  },

  audit() {
    const kb = this._kb(), br = this._br();
    const keys = new Set();
    try { for (const b of (kb?.list?.() || [])) keys.add(b.key); } catch (_) {}
    try { for (const b of (br?.list?.() || [])) if (b?.hotkey) keys.add(b.hotkey); } catch (_) {}
    try { for (const a of (this._hm()?.list?.() || [])) keys.add(a.key); } catch (_) {}
    const t = this.tally([...keys]);
    const pct = t.claimed ? Math.round((t.probed / t.claimed) * 100) : 0;
    const line = `[KeyHealth] ${t.claimed} claimed keys — ${t.blue} blue, ${t.yellow} yellow, ` +
                 `${t.red} red \u00b7 probe coverage ${t.probed}/${t.claimed} (${pct}%)`;
    if (t.red || t.yellow) console.warn(line); else console.log(line);
    return t;
  },
};

if (typeof window !== 'undefined') window._KeyHealth = KeyHealth;

export default KeyHealth;
