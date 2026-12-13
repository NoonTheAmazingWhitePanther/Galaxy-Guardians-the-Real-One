// → hs_panel.md#file
// @role: THE HISTORY PANEL — segmented, collapsible, sortable. A wall of rows failed because a reader cannot see where one test ends and the next begins

import { History } from '../../history/hi_store.js';
import { TodoBank } from '../../history/hi_todo.js';
import { VERSION } from '../../../core/co_version.js';

// THE C TABLE IS GONE. Six colours, five of them near-misses of tokens that
// already existed in css/base/01b_window.css — and one, #ffb4a8, that wave
// three had already ruled on. A private table is a second palette however
// short it is. The verdict now picks a MODIFIER, not a colour.
// NAMED, NEVER ASSEMBLED. check-window-css rejects a class built by
// interpolation and it is right to: a name that only exists at runtime cannot
// be checked against the sheet, and an undeclared class is an INVISIBLE
// element, not a visibly wrong one.
const VERDICT = {
  WORKED: { entry: 'gg-win__entry--worked', word: 'gg-win__verdict--worked' },
  BROKE:  { entry: 'gg-win__entry--broke',  word: 'gg-win__verdict--broke' },
};

const _f = (v, p = 2) => (Number.isFinite(v) ? v.toFixed(p) : '\u2014');
const _mins = (s) => (s >= 60 ? `${(s / 60).toFixed(1)}m` : `${s | 0}s`);

// → hs_panel.md#groupers
const GROUPERS = {
  date:     { label: 'DATE',     of: r => r.date || '\u2014' },
  section:  { label: 'SECTION',  of: r => r.section || '\u2014' },
  template: { label: 'TEMPLATE', of: r => r.title || r.template || '\u2014' },
  version:  { label: 'VERSION',  of: r => r.version || '\u2014' },
};

export const HS_PANEL = {

  _hsMode: 'date',
  _hsOpen: null,           // → hs_panel.md#hs-panel

  _historyTap() { this._hsSheet(); },

  _hsSheet() {
    const wrap = document.createElement('div');
    wrap.className = 'gg-win__scrim gg-win__scrim--dock';
    const card = document.createElement('div');
    card.className = 'gg-win gg-win--dock gg-win--dock--fill';

    // → hs_panel.md#hssheet
    const head = document.createElement('div');
    head.className = 'gg-win__bar gg-win__bar--still';
    const st = History.stats;
    head.textContent = `\uD83D\uDCDC HISTORY \u00b7 ${st.live} runs \u00b7 ${st.minutes} min \u00b7 ${VERSION}`;
    card.appendChild(head);

    const tabs = document.createElement('div');
    tabs.className = 'gg-win__chips';
    const body = document.createElement('div');
    body.className = 'gg-win__scroll';

    const mkTab = (key, label) => {
      const b = document.createElement('b');
      b.textContent = label;
      const on = () => this._hsMode === key;
      const paint = () => {
        b.className = on() ? 'gg-win__chip gg-win__chip--on' : 'gg-win__chip';
      };
      b.addEventListener('click', () => {
        this._hsMode = key; this._hsOpen = null;
        [...tabs.children].forEach(c => c._paint && c._paint());
        this._hsFill(body);
      });
      b._paint = paint; paint();
      return b;
    };
    for (const [k, g] of Object.entries(GROUPERS)) tabs.appendChild(mkTab(k, g.label));
    card.appendChild(tabs);

    this._hsFill(body);
    card.appendChild(body);

    const foot = document.createElement('div');
    foot.className = 'gg-win__foot';
    const note = document.createElement('div');
    note.className = 'gg-win__meta';
    const due = History.backupDue();
    const ts = TodoBank.stats;
    note.textContent = due
      ? `\u26a0 backup due \u2014 ${due.days}d`
      : `${ts.open} todo open${ts.carry ? ` \u00b7 ${ts.carry} carried` : ''}`;
    const mk = (label, primary, fn) => {
      const b = document.createElement('b');
      b.textContent = label;
      b.className = primary ? 'gg-win__btn gg-win__btn--primary' : 'gg-win__btn gg-win__btn--ghost';
      b.addEventListener('click', fn);
      return b;
    };
    foot.appendChild(note);
    foot.appendChild(mk('TODO', false, () => { wrap.remove(); this._hiTodo([], 'history todo'); }));
    foot.appendChild(mk('EXPORT', false, () => { wrap.remove(); this._hiExport(); }));
    foot.appendChild(mk('CLOSE', true, () => wrap.remove()));
    card.appendChild(foot);

    wrap.appendChild(card);
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  },

  _hsFill(body) {
    body.innerHTML = '';
    const g = GROUPERS[this._hsMode] || GROUPERS.date;
    const rows = History.sorted('date');
    if (!rows.length) {
      const e = document.createElement('div');
      e.className = 'gg-win__empty';
      e.textContent = 'No runs recorded yet. Tap MORE, pick a template, and it writes itself in.';
      body.appendChild(e);
      return;
    }

    const groups = new Map();
    for (const r of rows) {
      const k = g.of(r);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    if (!this._hsOpen) this._hsOpen = new Set([[...groups.keys()][0]]);

    let gi = 0;
    for (const [key, list] of groups) {
      gi++;
      const open = this._hsOpen.has(key);
      const secs = list.reduce((a, r) => a + (r.seconds || 0), 0);
      const best = list.reduce((a, r) => {
        const v = r.metrics?.frameMs;
        return Number.isFinite(v) && v < a ? v : a;
      }, Infinity);

      // → hs_panel.md#hsfill
      const h = document.createElement('div');
      h.className = 'gg-win__fold'
        + (gi === 1 ? ' gg-win__fold--first' : '')
        + (open ? ' gg-win__fold--open' : '');
      const caret = document.createElement('b');
      caret.textContent = open ? '\u25be' : '\u25b8';
      caret.className = 'gg-win__caret';
      const title = document.createElement('div');
      title.className = 'gg-win__foldtext';
      title.innerHTML =
        `<div class="gg-win__foldname">${key}</div>` +
        `<div class="gg-win__foldmeta">` +
        `${list.length} run${list.length > 1 ? 's' : ''} \u00b7 ${_mins(secs)}` +
        `${Number.isFinite(best) ? ` \u00b7 best ${_f(best)}ms` : ''}</div>`;
      h.appendChild(caret); h.appendChild(title);
      h.addEventListener('click', () => {
        if (this._hsOpen.has(key)) this._hsOpen.delete(key); else this._hsOpen.add(key);
        this._hsFill(body);
      });
      body.appendChild(h);
      if (!open) continue;

      list.forEach((r, i) => body.appendChild(this._hsRow(r, i + 1, list.length)));
    }
  },

  _hsRow(r, idx, total) {
    const d = r.stub ? { verdict: 'STUB', text: r.where || '' } : History.delta(r);
    // ONE DECISION, NOT TWO. The verdict picks a modifier once; the edge and
    // the word both take their colour from it, so they cannot disagree.
    const v = VERDICT[d.verdict] || null;
    const el = document.createElement('div');
    el.className = v ? `gg-win__entry ${v.entry}` : 'gg-win__entry';
    const m = r.metrics || {};
    el.innerHTML =
      `<div class="gg-win__entryhead">` +
        `<span class="gg-win__index">${idx}/${total}</span>` +
        `<span class="gg-win__entrytitle">${r.title || r.template}</span>` +
        `<span class="${v ? `gg-win__verdict ${v.word}` : 'gg-win__verdict'}">${d.verdict}</span>` +
      `</div>` +
      // → hs_panel.md#hsrow
      `<div class="gg-win__meta">` +
        `${r.date} ${r.hour} \u2192 +${_mins(r.seconds || 0)} \u00b7 ${r.version}` +
        `${r.shell ? ` \u00b7 ${r.shell}` : ''}${Number.isFinite(r.world) ? ` \u00b7 world ${r.world}` : ''}` +
      `</div>` +
      `<div class="gg-win__meta">` +
        `frame ${_f(m.frameMs)}ms \u00b7 draw ${_f(m.drawMs)}ms \u00b7 grav ${_f(m.gravityMs)}ms` +
        `${r.bodies ? ` \u00b7 ${r.bodies} bodies` : ''}` +
        `${Number.isFinite(r.floor) ? ` \u00b7 floor \u00b1${_f(r.floor)}` : ' \u00b7 NO FLOOR'}` +
      `</div>` +
      (d.text ? `<div class="${v ? `gg-win__meta gg-win__meta--verdict ${v.word}` : 'gg-win__meta gg-win__meta--verdict'}">${d.text}</div>` : '') +
      ((r.eye || []).length
        ? `<div class="gg-win__meta">` +
          `\uD83D\uDC41 ${r.eye.length} question(s) no command decided</div>` : '');
    return el;
  },
};

export default HS_PANEL;
