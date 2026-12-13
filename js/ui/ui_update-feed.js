// → ui_update-feed.md#file
// @role: THE UPDATE STACK on the left edge — a new line slides in at the top, every standing line drops one and dims as it descends. Not one message at a time

import { ManualOverrides } from '../core/co_governor.js';

// → ui_update-feed.md#levels
const LEVELS = {
  system: { c: 'rgba(130,210,255,0.95)', s: 'rgba(130,210,255,0.6)', hold: 1 },
  user:   { c: 'rgba(80,255,140,0.95)',  s: 'rgba(80,255,140,0.6)',  hold: 1 },
  error:  { c: 'rgba(255,90,90,0.98)',   s: 'rgba(255,90,90,0.7)',   hold: 3 },
  warn:   { c: 'rgba(255,210,80,0.98)',  s: 'rgba(255,210,80,0.6)',  hold: 2 },
};

// → ui_update-feed.md#d-stack-max
const D_STACK_MAX = 6;
const D_FONT_PX   = 10;
const D_SLIDE_MS  = 220;     // → ui_update-feed.md#d-slide-ms
const D_HOLD_MS   = 2600;    // → ui_update-feed.md#d-hold-ms
const D_FADE_MS   = 700;     // → ui_update-feed.md#d-fade-ms
const LINE_RATIO  = 1.6;     // → ui_update-feed.md#line-ratio
const MAX_W       = 0.6;     // → ui_update-feed.md#max-w

const K = {
  get stackMax() { return Math.max(1, Math.min(20, Math.round(ManualOverrides.get('updStackMax', D_STACK_MAX)))); },
  get fontPx()   { return Math.max(8, Math.min(18, Math.round(ManualOverrides.get('updFontPx', D_FONT_PX)))); },
  get slideMs()  { return Math.max(60, Math.min(600, Math.round(ManualOverrides.get('updSlideMs', D_SLIDE_MS)))); },
  get holdMs()   { return Math.max(400, Math.min(8000, Math.round(ManualOverrides.get('updHoldMs', D_HOLD_MS)))); },
  get fadeMs()   { return Math.max(100, Math.min(2000, Math.round(ManualOverrides.get('updFadeMs', D_FADE_MS)))); },
};

function _oneLine(x) {
  let t;
  if (x == null) t = String(x);
  else if (typeof x === 'string') t = x;
  else if (x instanceof Error) t = `${x.name}: ${x.message}`;
  else if (typeof x === 'object') { try { t = JSON.stringify(x); } catch (_) { t = String(x); } }
  else t = String(x);
  return t.replace(/\s+/g, ' ').trim();    // → ui_update-feed.md#oneline
}

export const UpdateFeed = {
  _el: null,
  _lines: [],         // → ui_update-feed.md#updatefeed
  _count: 0,
  _history: [],
  _HISTORY_MAX: 40,

  get lineH() { return Math.round(K.fontPx * LINE_RATIO); },

  get rows() {
    const top = this._topPx();
    const room = Math.max(1, window.innerHeight - top - 24);
    return Math.max(1, Math.min(K.stackMax, Math.floor(room / this.lineH)));
  },

  _consoleMode() {
    const R = window._DebugRouter;
    return !!(R?.masterEnabled && R?._consoleMode);
  },

  _topPx() {
    let safe = 16, pad = 44;
    try {
      const cs = getComputedStyle(document.documentElement);
      safe = parseFloat(cs.getPropertyValue('--safe')) || safe;
      pad  = parseFloat(cs.getPropertyValue('--pad-size')) || pad;
    } catch (_) {}
    return Math.round(safe + pad * 2 + 10);
  },

  _ensure() {
    if (this._el) return;
    const el = document.createElement('div');
    el.id = 'gg-update-stack';
    document.body.appendChild(el);
    this._el = el;
    window.addEventListener('resize', () => this._restyle());
  },

  _restyle() {
    if (!this._el) return;
    this._el.style.cssText =
      'position:fixed;z-index:70;pointer-events:none;' +
      `left:var(--safe,16px);top:${this._topPx()}px;` +
      `width:${Math.round(window.innerWidth * MAX_W)}px;`;
    for (let i = 0; i < this._lines.length; i++) this._place(this._lines[i], i);
  },

  _place(rec, i) {
    const rows = this.rows;
    rec.el.style.transition =
      `transform ${K.slideMs}ms cubic-bezier(.2,.9,.25,1), opacity ${K.slideMs}ms ease-out`;
    rec.el.style.transform = `translate(0px, ${i * this.lineH}px)`;
    // → ui_update-feed.md#place
    const depth = rows > 1 ? i / (rows - 1) : 0;
    rec.el.style.opacity = String(Math.max(0.18, 1 - depth * 0.72));
  },

  _retire(rec) {
    if (!rec || rec.dead) return;
    rec.dead = true;
    if (rec.timer) { clearTimeout(rec.timer); rec.timer = null; }
    const idx = this._lines.indexOf(rec);
    if (idx >= 0) this._lines.splice(idx, 1);
    const restRow = this._lines.length + 1;
    rec.el.style.transition = `opacity ${K.fadeMs}ms ease-in, transform ${K.fadeMs}ms ease-in`;
    rec.el.style.opacity = '0';
    // → ui_update-feed.md#retire
    rec.el.style.transform = `translate(-14px, ${restRow * this.lineH}px)`;
    setTimeout(() => { try { rec.el.remove(); } catch (_) {} }, K.fadeMs + 60);
  },

  push(...parts) { this._push('system', parts); },

  system(...parts) { this._push('system', parts); },
  user(...parts)   { this._push('user',   parts); },
  error(...parts)  { this._push('error',  parts); },
  warn(...parts)   { this._push('warn',   parts); },

  _push(level, parts) {
    const msg = parts.map(_oneLine).join(' ');
    if (!msg) return;
    const L = LEVELS[level] || LEVELS.system;
    this._history.unshift({ msg, level: LEVELS[level] ? level : 'system' });
    if (this._history.length > this._HISTORY_MAX) this._history.length = this._HISTORY_MAX;
    this._ensure();
    this._restyle();

    const cons = this._consoleMode();
    const lh = this.lineH;
    const el = document.createElement('div');
    el.textContent = msg;
    el.style.cssText =
      'position:absolute;left:0;top:0;white-space:nowrap;overflow:hidden;' +
      'text-overflow:ellipsis;max-width:100%;will-change:transform,opacity;' +
      `height:${lh}px;line-height:${lh}px;` +
      `font:${K.fontPx}px "Space Mono",monospace;letter-spacing:.06em;` +
      // → ui_update-feed.md#push
      `color:${L.c};text-shadow:0 0 6px ${cons ? 'currentColor' : L.s};` +
      'opacity:0;transform:translate(-28px,0px);transition:none;';
    this._el.appendChild(el);

    const rec = { el, timer: null, dead: false, level };
    this._lines.unshift(rec);
    this._count++;

    requestAnimationFrame(() => {
      for (let i = 0; i < this._lines.length; i++) this._place(this._lines[i], i);
    });

    const rows = this.rows;
    while (this._lines.length > rows) this._retire(this._lines[this._lines.length - 1]);

    rec.timer = setTimeout(() => this._retire(rec), K.holdMs * L.hold + K.slideMs);
  },

  get count() { return this._count; },

  history(n = this._HISTORY_MAX) { return this._history.slice(0, n); },
  levelColor(level) { return (LEVELS[level] || LEVELS.system).c; },

  clear() {
    for (const rec of [...this._lines]) this._retire(rec);
  },

  get debugInfo() {
    return {
      pushed:   this._count,
      standing: this._lines.length,
      rows:     this.rows,
      lineH:    this.lineH,
      fontPx:   K.fontPx,
      slideMs:  K.slideMs,
      holdMs:   K.holdMs,
      fadeMs:   K.fadeMs,
      topPx:    this._topPx(),
      mode:     this._consoleMode() ? 'console' : 'normal',
    };
  },
};

if (typeof window !== 'undefined') window.UpdateFeed = UpdateFeed;

export default UpdateFeed;
