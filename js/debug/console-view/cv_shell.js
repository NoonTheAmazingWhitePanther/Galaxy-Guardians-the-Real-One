// → cv_shell.md#file
// @role: the view itself — state, init, layout, scale. A DOM overlay on purpose: real backdrop-filter glass, a native input, native scroll
import { ConsolePages } from '../maps/ma_console-pages.js';
import { PAGES } from '../maps/ma_panel-pages.js';
import { CSS } from './cv_util.js';

export const shell = {
  _router: null,

  _root: null, _listEl: null, _master: null,

  _rows: [],             // → cv_shell.md#shell

  get _consoleMode() { return !!this._router?._consoleMode; },

  get _statsMode()   { return !!this._router?._statsMode; },

  get _guiEditMode() { return !!this._router?._guiEditMode; },

  _timer: null,

  _masterVal: 1.0, _masterStep: 0.05, _baseline: null,

  init(router) {
    if (this._root) return;
    this._router = router;

    const style = document.createElement('style');
    style.id = 'gg-console-css'; style.textContent = CSS;
    document.head.appendChild(style);

    // → cv_shell.md#init
    const root = document.createElement('div');
    root.id = 'gg-console';
    root.innerHTML =
      '<div class="firstline"><span class="caret">&#8250;</span>' +
      '<input type="text" spellcheck="false" autocomplete="off" ' +
      'placeholder="Welcome to the Spaceship my friend. Write something here to keep coherence."></div>' +
      '<div class="list"></div>' +
      '<div class="master"><div class="fill"></div>' +
      '<div class="mtxt"><div class="mlab">MASTER</div><div class="mval">1.00&#215;</div></div>' +
      '<div class="mbtns"><b data-d="1">+</b><b data-d="0" class="eq">=</b><b data-d="-1">&#8722;</b></div></div>';
    document.body.appendChild(root);
    this._root   = root;
    window._ConsoleView = this;
    this._listEl = root.querySelector('.list');

    const tabbar = document.createElement('div');
    tabbar.className = 'tabbar';
    const mkTab = (id, label) => {
      const b = document.createElement('b');
      b.className = 'ctab'; b.dataset.id = id; b.textContent = label;
      b.addEventListener('click', (e) => { e.stopPropagation(); ConsolePages.section(id); });
      return b;
    };
    for (const pg of PAGES) tabbar.appendChild(mkTab(pg.id, pg.title));
    tabbar.appendChild(mkTab('all', 'ALL'));
    root.insertBefore(tabbar, this._listEl);
    this._tabbar = tabbar;

    let _sx = 0, _sy = 0, _sid = null;
    root.addEventListener('pointerdown', (e) => { _sx = e.clientX; _sy = e.clientY; _sid = e.pointerId; });
    root.addEventListener('pointerup', (e) => {
      if (e.pointerId !== _sid) return;
      _sid = null;
      const dx = e.clientX - _sx, dy = e.clientY - _sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 2) {
        e.stopPropagation();
        ConsolePages.turn(dx < 0 ? 1 : -1);
      }
    });
    this._master = { el: root.querySelector('.master'),
                     val: root.querySelector('.mval'),
                     fill: root.querySelector('.fill') };

    root.addEventListener('pointerdown', (e) => {
      if (!window._InAims?.enabled) e.stopPropagation();
    }, { passive: true });

    window.addEventListener('resize', () => this._layout());

    root.querySelectorAll('.master .mbtns b').forEach(b =>
      b.addEventListener('click', () => this._masterStepBy(+b.dataset.d)));

    this._waitForConfig(() => {
      this._buildRows();
      this._updateTabs();
      this._captureBaseline();
      this._layout();
      this.sync();
    });
  },

  setScale(r) {
    this._scale = Math.max(1, Math.min(3, r || 1));
    if (this._root) this._root.style.zoom = this._scale;
    this._layout();
  },

  _layout() {
    const root = this._root;
    if (!root) return;
    const Z = this._scale || 1;

    const cs  = getComputedStyle(document.documentElement);
    const GAP = parseFloat(cs.getPropertyValue('--safe')) || 16;

    // → cv_shell.md#layout
    let topY = GAP + 44;
    let lowest = 0;
    const dbgBtnEl = document.getElementById('debug-btn');
    if (dbgBtnEl) {
      const r = dbgBtnEl.getBoundingClientRect();
      if (r.height > 0) lowest = r.bottom;
    }
    if (lowest > 0) topY = lowest + GAP;

    let bottomLimit = window.innerHeight - GAP;
    const ui = document.getElementById('ui');
    if (ui) {
      const r = ui.getBoundingClientRect();
      if (r.top > 0) bottomLimit = r.top - GAP;
    }

    const h = Math.max(140, bottomLimit - topY);
    root.style.top       = (topY / Z) + 'px';
    root.style.height    = (h / Z) + 'px';
    root.style.maxHeight = 'none';

    if (this._master && this._master.el) this._master.el.style.marginTop = GAP + 'px';
  },

  _waitForConfig(done) {
    const r = this._router;
    if (r && r._initialized && r._config?.panels) { done(); return; }
    let tries = 0;
    const iv = setInterval(() => {
      if ((r._initialized && r._config?.panels) || ++tries > 200) { clearInterval(iv); done(); }
    }, 50);
  },

};
