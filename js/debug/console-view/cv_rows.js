// → cv_rows.md#file
// @role: building rows and painting them — 193 lines, the largest part of the view
import { Governor, ManualOverrides, resolveVariable } from '../../core/co_governor.js';
import { KnobInfo } from '../de_knob-info.js';
import { KnobManual } from '../de_knob-manual.js';
import { Memos } from '../de_memos.js';
import { ConsolePages } from '../maps/ma_console-pages.js';

export const rows = {
  _buildRows() {
    // → cv_rows.md#buildrows
    if (this._listEl) this._listEl.innerHTML = '';
    this._rows = [];

    const panels = this._router._config?.panels || [];
    const seen = new Set();
    const items = [];                          // → cv_rows.md#items
    for (const p of panels) {
      for (const line of (p.lines || []).filter(l => (l.type === 'buttons' || l.type === 'toggle') && l.variable)) {
        if (seen.has(line.variable)) continue;
        seen.add(line.variable);
        items.push({ line, title: (p.title || p.id || '').toUpperCase(), page: p.page || 'config' });
      }
    }

    const SKIP = 'FRAME SKIPPING';
    const isSkip = (v) => /frameskip|skipbase/i.test(v);
    const groups = new Map();
    for (const it of items) {
      const key = isSkip(it.line.variable) ? SKIP : it.title;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(it);
    }
    const names = [...groups.keys()].filter(n => n !== SKIP).sort((a, b) => a.localeCompare(b));
    if (groups.has(SKIP)) names.unshift(SKIP);

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('gg-console-collapse') || '{}'); } catch (_) {}

    this._groups = [];
    for (const name of names) {
      const groupPage = name === SKIP ? 'rendering' : (groups.get(name)[0]?.page || 'config');
      if (ConsolePages.on && !ConsolePages.allMode && groupPage !== ConsolePages.pageId) continue;

      const its = groups.get(name)
        .sort((a, b) => (a.line.text || a.line.variable).localeCompare(b.line.text || b.line.variable));

      const open = saved[name] === 1;           // → cv_rows.md#open
      const g = document.createElement('div');
      g.className = 'grp' + (open ? ' open' : '');
      g.innerHTML = '<span class="caret">&#9656;</span><span class="t">' + name + '</span><span class="badge"></span>';
      const body = document.createElement('div');
      body.className = 'grp-body' + (open ? '' : ' collapsed');

      const grp = { name, el: g, body, badge: g.querySelector('.badge'), recs: [] };

      for (const { line } of its) {
        const variable = resolveVariable(line.variable);
        if (!variable) continue;

        const gov = new Governor(variable, line.governor || {});
        const isToggle = line.type === 'toggle';    // → cv_rows.md#istoggle
        const el = document.createElement('div');
        el.className = 'row' + (isToggle ? ' toggle' : '');
        el.innerHTML = isToggle
          ? '<span class="lab">' + (line.text || line.variable) + '</span>' +
            '<span class="val bulb"></span>'
          : '<span class="lab">' + (line.text || line.variable) + '</span>' +
            '<span class="val"></span>' +
            '<span class="btns"><b data-d="1">+</b><b data-d="0" class="eq">=</b><b data-d="-1">&#8722;</b></span>' +
            '<span class="bar"><i></i></span>';
        const rec = { key: line.variable, gov, variable, isToggle,
          descText: line.desc || '',
          onValue: line.onValue ?? 1, offValue: line.offValue ?? 0,
          manualKey: variable.manualKey || null,
          el, valEl: el.querySelector('.val'), barEl: el.querySelector('.bar i') || null,
          step: (line.governor && line.governor.step) || 1 };
        if (isToggle) {
          el.querySelector('.val').addEventListener('click', () => this._flipToggle(rec));
          el.querySelector('.lab').addEventListener('click', () => this._toggleDesc(rec));
        } else {
          el.querySelectorAll('.btns b').forEach(b =>
            b.addEventListener('click', () => this._tune(rec, +b.dataset.d)));
          el.querySelector('.lab').addEventListener('click', () => this._toggleSlider(rec));
          el.querySelector('.val').addEventListener('click', () => this._toggleSlider(rec));
        }
        body.appendChild(el);
        this._rows.push(rec);
        grp.recs.push(rec);
        this._paintRow(rec);
      }

      if (!grp.recs.length) continue;

      g.addEventListener('click', () => {
        const nowOpen = !body.classList.toggle('collapsed');
        g.classList.toggle('open', nowOpen);
        saved[name] = nowOpen ? 1 : 0;
        try { localStorage.setItem('gg-console-collapse', JSON.stringify(saved)); } catch (_) {}
        if (nowOpen) for (const r of grp.recs) this._paintRow(r);    // → cv_rows.md#r
      });

      Memos.attach(g, body, name);

      this._listEl.appendChild(g);
      this._listEl.appendChild(body);
      this._paintBadge(grp);
      this._groups.push(grp);
    }
  },

  // → cv_rows.md#rows

  _paintBadge(grp) {
    const manual = grp.recs.some(r => r.manualKey && ManualOverrides.isManual(r.manualKey));
    grp.badge.textContent = manual ? 'MANUAL' : 'AUTOMATED';
    grp.badge.classList.toggle('man', manual);
  },

  _paintRow(rec) {
    if (rec.isToggle) {
      const on = (rec.variable.get() === true || Number(rec.variable.get()) >= 0.5);
      rec.valEl.textContent = on ? '●' : '○';
      rec.valEl.classList.toggle('on', on);
      rec.el.classList.toggle('auto', !this._isManual(rec));
      return;
    }
    const auto = !this._isManual(rec);
    rec.el.classList.toggle('auto', auto);
    rec.valEl.textContent = this._fmt(rec);
    const r = Math.max(0, Math.min(1, rec.gov.pressure || 0));
    rec.barEl.style.width = (r * 100).toFixed(1) + '%';
    rec.el.classList.toggle('warm', !auto && r >= 0.75 && r < 0.98);
    rec.el.classList.toggle('hot',  !auto && r >= 0.98);
  },

  _fillDesc(el, rec) {
    el.innerHTML = '';
    const man  = KnobManual.get(rec.key);
    const what = rec.descText || (man && man.what) || KnobInfo.get(rec.key);

    const h = document.createElement('div'); h.className = 'kh';
    if (what) { h.textContent = what; }
    else { h.classList.add('kdim');
      h.textContent = '(no description yet — add a // comment in co_governor.js, a "desc" on the row, or an entry in de_knob-manual.js)'; }
    el.appendChild(h);

    if (man) {
      if (man.power) { const p = document.createElement('div'); p.className = 'kp';
        p.textContent = '⚡ ' + man.power; el.appendChild(p); }
      for (const [lab, txt] of [['LOW', man.low], ['HIGH', man.high], ['AUTO', man.auto]]) {
        if (!txt) continue;
        const t = document.createElement('div'); t.className = 'kt';
        const b = document.createElement('b'); b.textContent = lab; t.appendChild(b);
        t.appendChild(document.createTextNode(' ' + txt));
        el.appendChild(t);
      }
    }
    return !!(what || man);
  },

  _toggleDesc(rec) {
    if (rec.descEl) {
      const hidden = rec.descEl.style.display === 'none';
      rec.descEl.style.display = hidden ? 'block' : 'none';
      return;
    }
    const el = document.createElement('div');
    el.className = 'cdesc solo';
    if (!this._fillDesc(el, rec)) el.classList.add('none');
    rec.el.after(el);
    rec.descEl = el;
  },

  _flipToggle(rec) {
    const cur = rec.variable.get();
    const on  = (cur === true || Number(cur) >= 0.5);
    rec.variable.set(on ? rec.offValue : rec.onValue);    // → cv_rows.md#fliptoggle
    this._paintRow(rec);
    this._captureBaseline();
  },

  _isManual(rec) {
    return rec.manualKey ? ManualOverrides.isManual(rec.manualKey) : true;
  },

  _fmt(rec) {
    if (!this._isManual(rec)) return 'AUTO';
    const v = rec.gov.value;
    if (!Number.isFinite(v)) return '—';
    const dp = (rec.step < 1) ? (String(rec.step).split('.')[1] || '').length : 0;
    return dp ? v.toFixed(dp) : String(Math.round(v));
  },
};
