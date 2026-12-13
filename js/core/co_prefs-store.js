// → co_prefs-store.md#file
// @role: USER PREFERENCES saved in real time — the knobs the person actually touched, panel geometry, the debug view. THE ORIGIN LAW: a machine write never persists
import { ManualOverrides } from './co_governor.js';
import { DEBUG_STATE } from '../debug/de_state.js';
import { GovernorProfiles } from './governors/go_governor-profiles.js';

const KEY     = 'gg-user-prefs';
const KEY_TMP = 'gg-user-prefs.tmp';    // → co_prefs-store.md#key-tmp
const SAVE_MS = 800;

const PANEL_FIELDS = [
  'x', 'y', 'minimized', 'shrunk', 'pinned', '_minVertical',
  '_userW', '_userH', '_userMinW', '_userMinH',
  'contentScale', 'keepTuningRatio',
];

// → co_prefs-store.md#rangemap
function _rangeMap() {
  const map = {};
  for (const p of (window._DebugRouter?.panels || [])) {
    const rows = [...(p.config?.lines || [])];
    if (p.config?.minimizedKnob) rows.push({ ...p.config.minimizedKnob, governor: p.config.minimizedKnob });
    for (const ln of rows) {
      const v = ln.variable;
      const g = ln.governor;
      if (!v || !g) continue;
      const mtc = /^ManualOverrides\.([A-Za-z0-9_]+)\.value$/.exec(v);
      if (mtc && Number.isFinite(g.min) && Number.isFinite(g.max)) {
        map[mtc[1]] = { min: g.min, max: g.max };
      }
    }
  }
  return map;
}

// → co_prefs-store.md#canset
function _canSet(obj, prop) {
  try {
    const d = Object.getOwnPropertyDescriptor(obj, prop);
    if (!d) return Object.isExtensible(obj);
    if (d.get && !d.set) return false;
    if (d.set) return true;
    return d.writable !== false;
  } catch (_) { return false; }
}
function _isWritableOverride(o) {
  return o && typeof o === 'object' && _canSet(o, 'value') && _canSet(o, 'isManual');
}

export const PrefsStore = {
  _last: '',
  _timer: null,
  _revision: 0,

  collect() {
    const overrides = {};
    for (const [k, o] of Object.entries(ManualOverrides)) {
      // → co_prefs-store.md#collect
      if (o && typeof o === 'object' && o.isManual && o._origin !== 'machine' && _isWritableOverride(o)) {
        overrides[k] = o.value;
      }
    }
    const panels = {};
    for (const p of (window._DebugRouter?.panels || [])) {
      const rec = {};
      for (const f of PANEL_FIELDS) if (p[f] !== undefined && p[f] !== null) rec[f] = p[f];
      panels[p.id] = rec;
    }
    return {
      _about: 'SYANIN user preferences — readable, editable, re-importable.',
      savedAt: new Date().toISOString(),
      profile: 'user',
      inheritsFrom: 'base',
      revision: ++this._revision,
      integrity: { overrides: Object.keys(overrides).length, panels: Object.keys(panels).length },
      overrides,
      panels,
      device: {
        w: window.innerWidth, h: window.innerHeight,
        dpr: window.devicePixelRatio || 1,
        cores: navigator.hardwareConcurrency || 0,
      },
      view: {
        zoom: DEBUG_STATE.viewZoom,
        panX: DEBUG_STATE.viewPanX,
        panY: DEBUG_STATE.viewPanY,
      },
    };
  },

  // → co_prefs-store.md#prefsstore
  _integrityOk(prefs) {
    if (!prefs || typeof prefs !== 'object') return false;
    const i = prefs.integrity;
    if (!i) return true;    // → co_prefs-store.md#integrityok
    return Object.keys(prefs.overrides || {}).length === i.overrides &&
           Object.keys(prefs.panels || {}).length === i.panels;
  },

  apply(prefs) {
    if (!prefs || typeof prefs !== 'object') return false;
    // → co_prefs-store.md#apply
    if (Number.isFinite(prefs.revision)) this._revision = prefs.revision;
    const ranges = _rangeMap();
    this._fixed = 0;
    for (const [k, v] of Object.entries(prefs.overrides || {})) {
      const o = ManualOverrides[k];
      if (!o || typeof o !== 'object' || !Number.isFinite(v) || !_isWritableOverride(o)) {
        this._fixed++;
        continue;
      }
      let val = v;
      const r = ranges[k];
      if (r && (val < r.min || val > r.max)) {
        val = Math.min(r.max, Math.max(r.min, val));
        this._fixed++;
      }
      try { o.value = val; o.isManual = true; o._origin = 'user'; } catch (_) { this._fixed++; }
    }
    const _n = Object.keys(prefs.overrides || {}).length;
    if (_n > 0) {
      try { window.UpdateFeed?.warn(`PREFS → ${_n} MANUAL KNOB${_n === 1 ? '' : 'S'} RESTORED · GGPrefs.knobs()`); } catch (_) {}
    }
    for (const p of (window._DebugRouter?.panels || [])) {
      const rec = prefs.panels?.[p.id];
      if (!rec) continue;
      for (const f of PANEL_FIELDS) if (rec[f] !== undefined) p[f] = rec[f];
      p._chromeDirty = true;
    }
    if (prefs.view) {
      if (Number.isFinite(prefs.view.zoom)) DEBUG_STATE.viewZoom = prefs.view.zoom;
      if (Number.isFinite(prefs.view.panX)) DEBUG_STATE.viewPanX = prefs.view.panX;
      if (Number.isFinite(prefs.view.panY)) DEBUG_STATE.viewPanY = prefs.view.panY;
    }
    this._fixViewCoords();
    try { window._InAims?.syncDebugPanels(); } catch (_) {}
    return true;
  },

  _fixViewCoords() {
    const R = window._DebugRouter;
    const panels = (R?.panels || []).filter(p => p.visible);
    if (!panels.length) return;
    const vz = DEBUG_STATE.viewZoom || 1;
    let cx = 0, cy = 0;
    for (const p of panels) { cx += p.x + (p.w || 120) / 2; cy += p.y + (p.h || 60) / 2; }
    cx /= panels.length; cy /= panels.length;
    const sx = cx * vz + (DEBUG_STATE.viewPanX || 0);
    const sy = cy * vz + (DEBUG_STATE.viewPanY || 0);
    const W = window.innerWidth, H = window.innerHeight, M = 40;
    if (sx < M || sx > W - M || sy < M || sy > H - M) {
      DEBUG_STATE.viewPanX = W / 2 - cx * vz;
      DEBUG_STATE.viewPanY = H / 2 - cy * vz;
    }
  },

  save() {
    try {
      const json = JSON.stringify(this.collect(), null, 1);
      if (json === this._last) return false;
      // → co_prefs-store.md#save
      localStorage.setItem(KEY_TMP, json);
      localStorage.setItem(KEY, json);
      this._last = json;
      return true;
    } catch (_) { return false; }
  },

  load() {
    const tryOne = (key) => {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const prefs = JSON.parse(raw);
        if (!this._integrityOk(prefs)) return null;
        return { prefs, raw };
      } catch (_) { return null; }
    };
    let src = 'main', got = tryOne(KEY);
    if (!got) { src = 'temp'; got = tryOne(KEY_TMP); }
    if (!got) return { ok: false, source: null, fixed: 0, count: 0 };
    const ok = this.apply(got.prefs);
    this._last = got.raw;
    return {
      ok, source: src,
      fixed: this._fixed || 0,
      count: Object.keys(got.prefs.overrides || {}).length,
    };
  },

  export() {
    const json = localStorage.getItem(KEY) || JSON.stringify(this.collect(), null, 1);
    const blob = new Blob([json], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gg-user-prefs.json';
    a.click();
    URL.revokeObjectURL(a.href);
  },

  import(jsonText) {
    try {
      const prefs = JSON.parse(jsonText);
      const ok = this.apply(prefs);
      if (ok) this.save();
      return ok;
    } catch (_) { return false; }
  },

  clear() {
    try { localStorage.removeItem(KEY); localStorage.removeItem(KEY_TMP); this._last = ''; } catch (_) {}
  },

  knobs() {
    const out = {};
    for (const [k, o] of Object.entries(ManualOverrides)) {
      if (o && typeof o === 'object' && o.isManual && _isWritableOverride(o)) {
        out[k] = { value: o.value, origin: o._origin || 'user' };
      }
    }
    console.log(`[GGPrefs] ${Object.keys(out).length} manual knobs live:`, out);
    return out;
  },

  clearKnobs() {
    let n = 0;
    ManualOverrides._suppressUndo = true;
    try {
      for (const [k, o] of Object.entries(ManualOverrides)) {
        if (o && typeof o === 'object' && o.isManual && _isWritableOverride(o)) {
          try { ManualOverrides.reset(k); n++; } catch (_) {}
        }
      }
    } finally {
      ManualOverrides._suppressUndo = false;
      ManualOverrides.clearUndo?.();
    }
    this.save();
    this._toast(`${n} KNOBS → AUTO · RELOAD FOR A CLEAN BOOT`, true);
    console.log(`[GGPrefs] clearKnobs: ${n} manual knobs reset to AUTO and saved. Reload to measure the code-default boot.`);
    return n;
  },

  _toast(text, ok) {
    try {
      const el = document.createElement('div');
      el.style.cssText =
        'position:fixed;left:16px;top:150px;z-index:70;pointer-events:none;' +
        'font:10px "Space Mono",monospace;letter-spacing:.08em;white-space:pre;' +
        `color:${ok ? 'rgba(80,255,140,0.95)' : 'rgba(255,120,80,0.95)'};` +
        'text-shadow:0 0 6px currentColor;transition:opacity .3s;';
      document.body.appendChild(el);
      const CH = 'アイウエオ01<>*+#$%&';
      let frame = 0;
      const iv = setInterval(() => {
        frame++;
        const solved = Math.floor((frame / 14) * text.length);
        let out = '';
        for (let i = 0; i < text.length; i++) {
          out += i < solved ? text[i] : CH[(Math.random() * CH.length) | 0];
        }
        el.textContent = out;
        if (solved >= text.length) {
          clearInterval(iv);
          el.textContent = text;
          setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 350); }, 1200);
        }
      }, 40);
    } catch (_) {}
  },

  resetToBase() {
    this.clear();
    GovernorProfiles.resetAll();
    GovernorProfiles.applyProfile('BALANCE');
    this._revision = 0;
    this._toast('RESET TO BASE — FACTORY DEFAULTS', true);
  },

  init() {
    const st = this.load();
    if (st.ok) {
      const fx = st.fixed ? ` · ${st.fixed} FIXED` : '';
      const src = st.source === 'temp' ? ' [TEMP RECOVERY]' : '';
      this._toast(`LAST SESSION PREFERENCES LOADED ✓ ${st.count} VARS OK${fx}${src}`, true);
    } else {
      // → co_prefs-store.md#init
      GovernorProfiles.applyProfile('BALANCE');
      this._toast('NO SAVED PREFERENCES — BASE PROFILE APPLIED', false);
    }
    if (this._timer) clearInterval(this._timer);
    this._timer = setInterval(() => this.save(), SAVE_MS);
    window.addEventListener('pagehide',    () => this.save());
    window.addEventListener('beforeunload', () => this.save());
    window.GGPrefs = this;
  },
};
