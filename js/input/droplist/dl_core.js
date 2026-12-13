// → dl_core.md#file
// @role: the InDroplist object itself — register, the entry store, and the pan/zoom step constants. Declares, registers nothing
export const PAN_STEP  = 60;    // → dl_core.md#pan-step
export const ZOOM_STEP = 1.18;

const _entries = new Map();

// → dl_core.md#current-section
// THE SECTION IS SET ONCE PER FILE, NOT ONCE PER ENTRY. Thirty-five register
// calls would have meant thirty-five chances to type the wrong string or leave
// it out, and a picker that groups by a field two entries spell differently
// draws two headings for one section. A file already IS the grouping — every
// entry in dl_camera is a camera control — so the file declares it once at the
// top and the registry carries it down.
let _section = 'OTHER';

export const InDroplist = {
  // → dl_core.md#section
  section(name) { _section = String(name || 'OTHER').toUpperCase(); },

  register(entry) {
    if (!entry || !entry.id) return;
    // Explicit wins, so a file with one odd entry can still say so.
    if (!entry.section) entry.section = _section;
    _entries.set(entry.id, entry);
    // → dl_core.md#register
    if (entry.kind === 'modes' && Array.isArray(entry.modes)) {
      for (const m of entry.modes) {
        _entries.set(`${entry.id}.${m.id}`, {
          id: `${entry.id}.${m.id}`, family: entry.id, section: entry.section,
          name: `${entry.name} \u2014 ${m.name}`, glyph: m.glyph,
          desc: m.desc, kind: 'toggle', directional: false,
          state: m.state,
          fn: () => { if (m.state?.()) entry.packOff?.(); else m.enter(); },
        });
      }
    }
  },
  get(id) { return _entries.get(id) || null; },
  list()  { return [..._entries.values()]; },

  // → dl_core.md#bysection
  // GROUPED IN REGISTRATION ORDER, NOT ALPHABETICALLY. The barrel's import
  // order is a considered order — camera, render, paint, debug, system, keys,
  // stats — and sorting it would replace a decision with an accident of
  // spelling. Insertion order of a Map is the registration order, so this is
  // the barrel's order for free.
  bySection(filter = null) {
    const out = new Map();
    for (const e of _entries.values()) {
      if (filter && !filter(e)) continue;
      const k = e.section || 'OTHER';
      if (!out.has(k)) out.set(k, []);
      out.get(k).push(e);
    }
    return out;
  },

  // → dl_core.md#indroplist
  connected(id) {
    const e = _entries.get(id);
    if (!e) return null;
    if (e.family) return this.connected(e.family);    // → dl_core.md#connected
    if (typeof e.probe !== 'function') return null;
    try { return !!e.probe(); } catch (_) { return false; }
  },

  note(id) {
    const e = _entries.get(id);
    if (!e) return '';
    if (e.family) return this.note(e.family);
    return e.note || '';
  },

  cycleMode(id) {
    const e = _entries.get(id);
    if (!e) return false;
    // → dl_core.md#cyclemode
    if (typeof e.hold === 'function') {
      try { return !!e.hold(); } catch (_) { return false; }
    }
    if (e.kind !== 'modes' || !e.modes?.length) return false;
    const i = e.modes.findIndex(m => (m.dialed || m.state)?.());
    const next = e.modes[(i + 1 + e.modes.length) % e.modes.length] || e.modes[0];
    try {
      if (e.state?.()) next.enter();
      else (next.dial || next.enter)();
      return true;
    } catch (_) { return false; }
  },

  dialMode(id, modeId) {
    const e = _entries.get(id);
    if (!e || e.kind !== 'modes') return false;
    const m = e.modes?.find(x => x.id === modeId);
    if (!m) return false;
    try {
      if (e.state?.()) m.enter();
      else (m.dial || m.enter)();
      return true;
    } catch (_) { return false; }
  },

  dialedMode(id) {
    const e = _entries.get(id);
    if (!e || e.kind !== 'modes') return null;
    return e.modes?.find(m => (m.dialed || m.state)?.()) || null;
  },

  dispatch(id, role = 'prime', ctx = {}) {
    const e = _entries.get(id);
    if (!e) return false;
    // → dl_core.md#dispatch
    if (typeof role === 'string' && role.startsWith('mode:') && e.kind === 'modes') {
      const m = e.modes?.find(x => x.id === role.slice(5));
      if (!m) return false;
      try { if (m.state?.()) e.packOff?.(); else m.enter(); return true; }
      catch (_) { return false; }
    }
    if (typeof e.fn !== 'function') return false;
    try { e.fn(e.directional ? role : 'prime', { strength: 1, ...ctx }); return true; }
    catch (_) { return false; }
  },

  vec(role) {
    return {
      N: [0, -1], NE: [1, -1], E: [1, 0], SE: [1, 1],
      S: [0, 1], SW: [-1, 1], W: [-1, 0], NW: [-1, -1],
    }[role] || [0, 0];
  },
};
