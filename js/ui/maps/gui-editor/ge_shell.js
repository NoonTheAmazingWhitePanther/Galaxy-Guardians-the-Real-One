// → ge_shell.md#file
// @role: the editor window — open/close, the page book, init. One page per mode the map dresses, swiped like the panel pages
import { GuiMaterializer } from '../ma_gui-materializer.js';
import { GuiMenubar } from '../ma_gui-menubar.js';
import { KnobList } from '../ma_knob-list.js';
import { PanelPort } from '../ma_panel-port.js';
// → ge_shell.md#shell
import { K_LAYOUTS, LS_KEY, PAGES, VIEW_MS_DEFAULT, VIEW_MS_MIN, VIEW_MS_MAX, _migrateToOrientedBooks, _orientOf } from './ge_util.js';

export const shell = {
  open: false,

  page: 0,

  layouts: {},

  ratioLock: true,

  _root: null, _title: null, _cellsHost: null, _drop: null,

  _cols: 7, _rows: 13, _cell: 44, _gap: 6, _safe: 16,

  _press: null,

  _sizing: null,

  _wh(o) { const W = Math.max(1, o?.w | 0 || 1); return { W, H: Math.max(1, (o?.h ?? W) | 0) }; },

  rateOf(o) { const t = +(o?.t ?? VIEW_MS_DEFAULT); return Math.max(VIEW_MS_MIN, Math.min(VIEW_MS_MAX, Number.isFinite(t) ? t : VIEW_MS_DEFAULT)); },

  init() {
    if (typeof document === 'undefined' || this._root) return;    // → ge_shell.md#init
    _migrateToOrientedBooks();
    this._orient = _orientOf();
    this._load();
    this._loadDebugPos();
    try { this.ratioLock = localStorage.getItem(LS_KEY + ':ratio') !== '0'; } catch (_) {}
    const root = document.createElement('div');
    root.id = 'gg-gui-editor';
    root.style.cssText = 'position:fixed;inset:0;z-index:90;display:none;background:rgba(4,7,12,0.55);touch-action:none;user-select:none;';
    const title = document.createElement('div');
    title.style.cssText = 'position:absolute;top:calc(var(--safe) + 31px);left:50%;transform:translateX(-50%);color:#7fd8ff;font:700 12px/1.2 system-ui;letter-spacing:1px;text-shadow:0 1px 6px #000;pointer-events:none;text-align:center;z-index:3;';
    const host = document.createElement('div');
    host.style.cssText = 'position:absolute;inset:0;z-index:1;';
    root.appendChild(host);
    root.appendChild(title);
    document.body.appendChild(root);
    const barWrap = document.createElement('div');
    barWrap.className = 'gg-tween';
    barWrap.style.cssText = 'position:absolute;left:0;right:0;bottom:var(--safe);display:flex;flex-direction:column;gap:6px;align-items:center;z-index:4;padding:0 10px;';
    this._barWrap = barWrap;
    const msg = document.createElement('div');
    msg.style.cssText = 'position:absolute;bottom:calc(var(--safe) + 44px);left:50%;transform:translateX(-50%);' +
      'font:600 10px system-ui;color:rgba(223,233,245,0.82);text-shadow:0 1px 4px #000;max-width:96vw;text-align:center;' +
      'pointer-events:none;z-index:3;';
    msg.textContent = 'Approving the layout saves it Forever \u2014 Export and Import are in the top bar';
    root.appendChild(msg);

    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;gap:8px;justify-content:center;align-items:stretch;width:100%;';
    const mkBar = (label, color, grow, fn) => {
      const b = document.createElement('div');
      b.textContent = label;
      b.style.cssText = `${grow ? 'flex:1;max-width:120px;' : 'width:44px;'}display:flex;align-items:center;justify-content:center;` +
        `padding:10px 0;border-radius:10px;background:rgba(10,14,22,0.95);border:1px solid ${color};` +
        'font:700 12px system-ui;letter-spacing:0.5px;color:#dfe9f5;box-shadow:0 2px 8px rgba(0,0,0,0.5);cursor:pointer;';
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); });
      b.addEventListener('pointerup', (e) => {
        e.stopPropagation();
        b.style.animation = 'gg-pulse 0.3s ease-in-out 1';
        setTimeout(() => { b.style.animation = ''; }, 320);
        fn();
      });
      bar.appendChild(b);
      return b;
    };
    mkBar('\u25c0', 'rgba(127,216,255,0.5)', false, () => this._flip(-1));
    mkBar('CANCEL', 'rgba(255,107,107,0.6)', true, () => this.revert());
    mkBar('APPROVE', 'rgba(127,255,170,0.6)', true, () => this.approve());
    const liveBtn = mkBar('\u2026', 'rgba(127,255,170,0.6)', false, () => {
      GuiMaterializer.setLive(!GuiMaterializer.live);
      paintLive();
    });
    liveBtn.style.width = '56px';
    const paintLive = () => {
      liveBtn.textContent = GuiMaterializer.live ? 'LIVE' : 'BASE';
      liveBtn.style.borderColor = GuiMaterializer.live ? 'rgba(127,255,170,0.8)' : 'rgba(255,255,255,0.35)';
      liveBtn.style.color = GuiMaterializer.live ? '#7fffaa' : 'rgba(255,255,255,0.7)';
    };
    setTimeout(paintLive, 0);
    mkBar('\u25b6', 'rgba(127,216,255,0.5)', false, () => this._flip(1));
    barWrap.appendChild(bar);
    root.appendChild(barWrap);

    this._root = root; this._title = title; this._cellsHost = host;

    GuiMenubar.mount(root, {
      save:          () => this.approve(),
      revert:        () => this.revert(),
      cleanPage:     () => this.cleanPage(),
      cleanAll:      () => this.cleanAll(),
      defaultsPage:  () => this.defaultsPage(),
      defaultsAll:   () => this.defaultsAll(),
      exportLayouts: () => this._export(),
      importLayouts: () => this._import(),
      dayNight:      () => {
        GuiMenubar.night = !GuiMenubar.night;
        root.style.background = GuiMenubar.night
          ? 'rgba(4,7,12,0.55)' : 'rgba(228,234,242,0.42)';
        GuiMenubar._say(`Editor backdrop: ${GuiMenubar.night ? 'night' : 'day'}`);
      },
    });

    GuiMaterializer.init();

    let sw = null;
    root.addEventListener('pointerdown', (e) => { if (e.target === root || e.target === host) sw = { x: e.clientX, t: Date.now() }; }, true);
    root.addEventListener('pointerup', (e) => {
      if (!sw) return;
      const dx = e.clientX - sw.x;
      if (Math.abs(dx) > 60 && Date.now() - sw.t < 600) { this._satsKeep = false; this._closeSats(); GuiMenubar.close(); this._flip(dx < 0 ? 1 : -1); }
      else if (e.target === root || e.target === host) {
        this._sealSizing();
        this._closeDrop();
        GuiMenubar.close();
        if (!this._satsKeep) this._closeSats();
      } else {
        this._closeDrop();
        if (!this._satsKeep) this._closeSats();
      }
      sw = null;
    }, true);
  },

  setOpen(on) {
    this.open = !!on;
    if (!this._root) return;
    this._root.style.display = this.open ? 'block' : 'none';
    if (this.open) { this._snap = JSON.stringify(this.layouts); this._render(); this._startKnobTick(); }
    else {
      this._satsKeep = false; this._sealSizing(); this._closeDrop(); this._closeSats();
      GuiMenubar.close(); this._stopKnobTick();
      // → ge_shell.md#setopen
      try { PanelPort.release(); } catch (_) {}
    }
  },

  // → ge_shell.md#gotopage
  // JUMP TO A PAGE BY ID, not by index. _flip counts, and a caller that counted
  // would break the moment a page is inserted above it — which is exactly what
  // adding the Piano page did to every index below it. Returns false rather
  // than landing somewhere arbitrary when the id is not a page.
  gotoPage(id) {
    const i = PAGES.findIndex(p => p.id === id);
    if (i < 0) return false;
    this._sealSizing(); this._closeDrop(); this._closeSats();
    this.page = i;
    if (this.open) this._render();
    return true;
  },

  _flip(d) {
    this._sealSizing(); this._closeDrop(); this._closeSats();
    this.page = (this.page + d + PAGES.length) % PAGES.length;
    this._render();
  },

  _orient: 'P',

  _load() { try { this.layouts = JSON.parse(localStorage.getItem(K_LAYOUTS(this._orient)) || '{}'); } catch (_) { this.layouts = {}; } },

  _save() { try { localStorage.setItem(K_LAYOUTS(this._orient), JSON.stringify(this.layouts)); } catch (_) {} },

  get debugInfo() {
    return {
      open: this.open,
      page: `${PAGES[this.page].title} (${this.page + 1}/${PAGES.length})`,
      widgetsOnPage: Object.keys(this._pageLayout()).length,
      pagesWithLayouts: Object.keys(this.layouts).length,
      // → ge_shell.md#switchms
      // THE PAGE SWITCH, WITH A NUMBER ON IT. It was the largest synchronous
      // block in the app that nothing measured; `gui` now says what it cost.
      // worst is kept beside last because a switch that is usually fine and
      // occasionally terrible is a different problem from one that is always
      // slow, and a single last-value hides which.
      switchMs: (() => {
        const M = (typeof window !== 'undefined') ? window._GuiMaterializer : null;
        if (!M || !Number.isFinite(M.lastRenderMs)) return 'not measured yet';
        return `last ${M.lastRenderMs.toFixed(2)}ms \u00b7 worst ${(M.worstRenderMs || 0).toFixed(2)}ms \u00b7 ${M.renderCount || 0} switches`;
      })(),
      sizing: this._sizing ? 'active' : 'sealed',
      satRing: this._sats ? `open on ${this._sats.key}` : 'closed',
      knobList: KnobList.debugInfo,
    };
  },
};
