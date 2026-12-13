// → gm_map.md#file
// @role: GuiModeMap — the live state and everything that applies a dress code to the page

import { Paster } from '../../../boot/bo_paster.js';
import { Benchmark } from '../../../debug/de_benchmark.js';
import { DebugRouter } from '../../../debug/de_router.js';
import { SelectionTool } from '../../../input/in_selection-tool.js';
import { PaintingState } from '../../../paint/pt_painting-state.js';
import { RIGHT_COLUMN, BENCH_CLUSTER, CORE_KEEP } from './gm_groups.js';
import { DESCRIPTIONS } from './gm_descriptions.js';
import { MODES } from './gm_modes.js';
import { KEYFRAMES_CSS } from './gm_keyframes.js';
export const MAP = {
  mode: 'STARTUP',
  infoOn: false,
  _ready: false,           // → gm_map.md#map
  _snap: new Map(),
  _signals: { panelEditing: false, panelConnections: false },
  _flashUntil: 0, _flashMode: null,
  _infoPanel: null, _infoBtn: null,
  _lastApplied: null,

  init() {
    if (typeof document === 'undefined') return;
    // → gm_map.md#init
    const st = document.createElement('style');
    st.id = 'gg-gui-mode-css';
    st.textContent = KEYFRAMES_CSS;
    document.head?.appendChild(st);
    this._makeInfoButton();
    this._makeInfoPanel();
    document.addEventListener('pointerdown', (e) => this._infoIntercept(e), true);
    this.apply(this.mode);
  },

  markReady() { this._ready = true; },

  signal(name, v) { if (name in this._signals) this._signals[name] = !!v; },
  flash(modeName, ms = 1500) {
    if (!MODES[modeName]) return;
    this._flashMode = modeName;
    this._flashUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + ms;
  },

  resolve() {
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (this._flashMode && now < this._flashUntil) return this._flashMode;
    this._flashMode = null;
    if (!this._ready) return 'STARTUP';
    try {
      if (Paster._armed && Paster._phase !== 'idle' && Paster._phase !== 'done') return 'LOADING';
    } catch (_) {}
    try { if (Benchmark.running) return 'BENCHMARK'; } catch (_) {}
    try {
      if (DebugRouter.masterEnabled) {
        if (DebugRouter._guiEditMode) return 'GUI_EDIT';
        if (DebugRouter._consoleMode) return 'CONSOLE';
        if (DebugRouter._statsMode)   return 'STATISTICS';
        if (this._signals.panelConnections) return 'PANEL_CONNECTIONS';
        if (this._signals.panelEditing)     return 'PANEL_EDITING';
        return 'PANEL';
      }
    } catch (_) {}
    try { if (PaintingState.enabled) return 'PAINTING'; } catch (_) {}
    try { if (SelectionTool.enabled) return 'SELECTION'; } catch (_) {}
    return 'NORMAL';
  },

  tick() {
    const m = this.resolve();
    if (m !== this._lastApplied) this.apply(m);
  },

  apply(modeName) {
    if (typeof document === 'undefined') return;
    const def = MODES[modeName] || MODES.NORMAL;
    this.mode = modeName;
    this._lastApplied = modeName;

    // → gm_map.md#apply
    for (const [id, snap] of this._snap) {
      const el = document.getElementById(id);
      if (!el) continue;
      el.style.cssText = snap.css;
      if (snap.text !== null) el.textContent = snap.text;
      if (snap.title !== null) el.title = snap.title;
      for (const a of (snap.addedAttrs || [])) el.removeAttribute(a);
    }

    for (const id of def.hide || []) {
      const el = document.getElementById(id);
      if (!el) continue;
      this._snapshot(id, el, false);
      el.style.display = 'none';
    }

    for (const [id, d] of Object.entries(def.el || {})) {
      const el = document.getElementById(id);
      if (!el) continue;
      const snap = this._snapshot(id, el, 'text' in d);
      if ('text' in d)  el.textContent = d.text;
      if ('size' in d)  el.style.fontSize = `${d.size}px`;
      if ('color' in d) el.style.color = d.color;
      if ('scale' in d) el.style.transform = `scale(${d.scale})`;
      if ('anim' in d)  el.style.animation = d.anim;
      if ('row' in d)   el.style.gridRow = String(d.row);
      if ('col' in d)   el.style.gridColumn = String(d.col);
      if ('title' in d) el.title = d.title;
      if (d.attrs) {
        snap.addedAttrs = snap.addedAttrs || [];
        for (const [k, v] of Object.entries(d.attrs)) {
          if (!el.hasAttribute(k)) snap.addedAttrs.push(k);
          el.setAttribute(k, v);
        }
      }
    }

    this._syncInfoBtn();
  },

  _snapshot(id, el, willTouchText) {
    let snap = this._snap.get(id);
    if (!snap) {
      snap = { css: el.style.cssText, text: null, title: el.title ?? null, addedAttrs: [] };
      this._snap.set(id, snap);
    }
    // → gm_map.md#snapshot
    if (willTouchText && snap.text === null) snap.text = el.textContent;
    return snap;
  },

  _makeInfoButton() {
    // → gm_map.md#makeinfobutton
    const real = document.getElementById('info-btn');
    if (real) { this._infoBtn = real; this._wireInfoButton(real); return; }
    const b = document.createElement('div');
    b.id = 'info-btn';
    b.textContent = '\u2139\ufe0f';
    b.title = 'Information Mode \u2014 tap anything and it explains itself';
    b.setAttribute('role', 'button');
    b.setAttribute('aria-label', 'Information Mode');
    b.style.cssText = [
      'position:fixed',
      'top:calc(var(--safe) + var(--pad-size) * 5 + 24px)',
      'right:var(--safe)',
      'z-index:56',
      'width:var(--pad-size)', 'height:var(--pad-size)',
      'background:var(--ui-bg)',
      'display:flex', 'align-items:center', 'justify-content:center',
      'border-radius:10px', 'user-select:none', 'cursor:pointer',
      'font-size:18px', 'touch-action:none',
    ].join(';');
    this._wireInfoButton(b);
    document.body.appendChild(b);
    this._infoBtn = b;
  },

  _wireInfoButton(b) {
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      this.infoOn = !this.infoOn;
      if (!this.infoOn) this._hideInfo();
      this._syncInfoBtn();
    }, { passive: false });
  },

  _syncInfoBtn() {
    const b = this._infoBtn;
    if (!b) return;
    b.classList?.toggle('active', this.infoOn);    // → gm_map.md#syncinfobtn
    b.style.animation = this.infoOn ? 'gg-glow 1.6s ease-in-out infinite' : '';
  },

  _makeInfoPanel() {
    const p = document.createElement('div');
    p.id = 'info-panel';
    p.style.cssText = [
      'position:fixed', 'left:50%', 'top:50%', 'transform:translate(-50%,-50%)',
      'max-width:min(320px, 82vw)', 'z-index:200',
      'background:rgba(10,14,22,0.94)', 'color:#dfe9f5',
      'border:1px solid rgba(127,216,255,0.35)', 'border-radius:12px',
      'padding:14px 16px', 'font:13px/1.45 system-ui, sans-serif',
      'box-shadow:0 6px 30px rgba(0,0,0,0.5)',
      'display:none', 'pointer-events:auto', 'user-select:none',
    ].join(';');
    p.addEventListener('pointerdown', (e) => { e.stopPropagation(); this._hideInfo(); }, { passive: true });
    document.body.appendChild(p);
    this._infoPanel = p;
  },

  _descFor(id) {
    const modeInfo = (MODES[this.mode] || {}).info;
    return (modeInfo && modeInfo[id]) || DESCRIPTIONS[id] || null;
  },

  _infoIntercept(e) {
    if (!this.infoOn) return;
    const t = e.target;
    if (!t || t === this._infoBtn || this._infoBtn?.contains(t)) return;  // → gm_map.md#infointercept
    if (t === this._infoPanel || this._infoPanel?.contains(t)) return;
    let node = t, hit = null;
    while (node && node !== document.body) {
      if (node.id && this._descFor(node.id)) { hit = node.id; break; }
      node = node.parentElement;
    }
    if (hit) {
      e.preventDefault(); e.stopPropagation();
      this._showInfo(hit);
    } else {
      this._hideInfo();
    }
  },

  _showInfo(id) {
    const d = this._descFor(id);
    const p = this._infoPanel;
    if (!d || !p) return;
    p.innerHTML = '';
    const h = document.createElement('div');
    h.style.cssText = 'font-weight:700;color:#7fd8ff;margin-bottom:6px;font-size:14px;letter-spacing:0.5px';
    h.textContent = d.name;
    const body = document.createElement('div');
    body.textContent = d.text;
    const foot = document.createElement('div');
    foot.style.cssText = 'margin-top:8px;opacity:0.55;font-size:11px';
    foot.textContent = `mode: ${MODES[this.mode]?.label || this.mode} \u00b7 tap anywhere to close`;
    p.append(h, body, foot);
    p.style.display = 'block';
  },

  _hideInfo() { if (this._infoPanel) this._infoPanel.style.display = 'none'; },

  get debugInfo() {
    return {
      mode: this.mode,
      infoMode: this.infoOn ? 'ON' : 'off',
      ready: this._ready,
      signals: JSON.stringify(this._signals),
      dressed: this._snap.size,
      modesKnown: Object.keys(MODES).length,
    };
  },
};
