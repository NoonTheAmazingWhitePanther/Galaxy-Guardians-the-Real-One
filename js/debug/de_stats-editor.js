// → de_stats-editor.md#file
// @role: the reading built by dropdown — HTML and not canvas on purpose, because Android already ships a full-screen wheel picker with momentum and correct touch targets for the price of one tag

import { StatsLab } from './de_stats-lab.js';
import { StatCharts } from './de_stat-charts.js';

const OPS = [
  ['value',   'A on its own'],
  ['ratio',   'A per B'],
  ['per',     'A per N of B'],
  ['delta',   'A minus B'],
  ['product', 'A times B'],
  ['percent', 'A as % of B'],
];
const UNITS = [1, 10, 30, 100];
const REDUCERS = ['avg', 'last', 'min', 'max', 'crowd', 'sum'];

const CSS = {
  wrap: 'position:fixed;inset:0;z-index:2147483647;background:rgba(6,10,18,0.97);' +
        'display:flex;flex-direction:column;padding:10px;box-sizing:border-box;' +
        'font:13px system-ui,-apple-system,sans-serif;color:#c6d6f0;overflow:auto;',
  row:  'display:flex;gap:8px;align-items:center;margin-bottom:8px;',
  lbl:  'flex:0 0 84px;color:#7f93b5;font-size:11px;text-transform:uppercase;letter-spacing:0.04em;',
  sel:  'flex:1 1 auto;min-width:0;background:#0d1522;color:#dbe7fa;border:1px solid rgba(130,210,255,0.35);' +
        'border-radius:6px;padding:9px 8px;font-size:13px;',
  btn:  'border:1px solid rgba(255,255,255,0.25);color:#eaf2ff;border-radius:6px;' +
        'padding:9px 12px;font-size:12px;font-weight:600;',
};

function _el(tag, css, text) {
  const e = document.createElement(tag);
  if (css) e.style.cssText = css;
  if (text != null) e.textContent = text;
  return e;
}

function _select(opts, current, onChange) {
  const s = _el('select', CSS.sel);
  for (const o of opts) {
    const op = document.createElement('option');
    op.value = o.value;
    op.textContent = o.label;
    if (o.value === current) op.selected = true;
    s.appendChild(op);
  }
  s.onchange = () => onChange(s.value);
  return s;
}

// → de_stats-editor.md#sourceselect
function _sourceSelect(current, allowNone, onChange) {
  const menu = StatsLab.sourceMenu();
  const s = _el('select', CSS.sel);
  const key = (p) => p ? `${p.kind}:${p.src}` : '';
  const add = (parent, kind, src, label) => {
    const op = document.createElement('option');
    op.value = `${kind}:${src}`;
    op.textContent = label;
    if (op.value === key(current)) op.selected = true;
    parent.appendChild(op);
  };
  if (allowNone) {
    const op = document.createElement('option');
    op.value = ''; op.textContent = '— none —';
    if (!current) op.selected = true;
    s.appendChild(op);
  }
  const gE = document.createElement('optgroup'); gE.label = 'ENGINE';
  for (const e of menu.engine) add(gE, 'engine', e.src, e.label);
  s.appendChild(gE);
  const gP = document.createElement('optgroup'); gP.label = 'PROBES (ms)';
  for (const p of menu.probe) add(gP, 'probe', p.src, p.label);
  s.appendChild(gP);
  s.onchange = () => {
    if (!s.value) return onChange(null);
    const [kind, ...rest] = s.value.split(':');
    const src = rest.join(':');
    onChange(kind === 'probe' ? { kind, src, reducer: current?.reducer || 'avg' } : { kind, src });
  };
  return s;
}

export const StatsEditor = {
  // → de_stats-editor.md#statseditor
  targetRow() {
    try {
      const sel = window._DebugRouter?.selectedPanels?.() || [];
      const g = sel.find(p => p.isGraph);
      if (g) {
        const r = StatsLab.rows().find(x => x.id === g.rowId);
        if (r) return r;
      }
    } catch (_) {}
    const rows = StatsLab.rows();
    return rows.length ? rows[rows.length - 1] : null;
  },

  close() {
    try { document.getElementById('gg-stats-editor')?.remove(); } catch (_) {}
  },

  open(rowId) {
    if (typeof document === 'undefined') return;
    try {
      this.close();
      let row = rowId ? StatsLab.rows().find(r => r.id === rowId) : this.targetRow();
      if (!row) {
        const newId = StatsLab.addRow({ name: 'READING' });
        row = StatsLab.rows().find(r => r.id === newId);
      }
      if (!row) return;

      const wrap = _el('div', CSS.wrap);
      wrap.id = 'gg-stats-editor';

      // → de_stats-editor.md#open
      const head = _el('div', CSS.row);
      const title = _el('div', 'flex:1;font-weight:700;color:#82d2ff;', 'READING EDITOR');
      const bClose = _el('button', CSS.btn + 'background:rgba(255,120,120,0.18);', 'CLOSE');
      bClose.onclick = () => this.close();
      head.append(title, bClose);
      wrap.appendChild(head);

      const body = _el('div', '');
      wrap.appendChild(body);

      const preview = _el('div',
        'margin:10px 0;padding:10px;border:1px solid rgba(130,210,255,0.3);border-radius:8px;' +
        'background:#080d16;color:#9fd2ff;font:12px ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;');
      const canvas = _el('canvas',
        'width:100%;height:120px;border:1px solid rgba(130,210,255,0.25);border-radius:8px;background:#070c14;');

      const redraw = () => {
        let eq = '', v = {};
        try { eq = StatsLab.describe(row); } catch (_) {}
        try { v = StatsLab.read(row.id) || {}; } catch (_) {}
        const val = Number.isFinite(v.value) ? (Math.abs(v.value) >= 100 ? Math.round(v.value) : +v.value.toFixed(2)) : '—';
        preview.textContent = `${eq}\n= ${val}${v.group ? `   [${v.group}]` : ''}`;
        try {
          const dpr = window.devicePixelRatio || 1;
          const w = canvas.clientWidth || 300, h = canvas.clientHeight || 120;
          canvas.width = w * dpr; canvas.height = h * dpr;
          const ctx = canvas.getContext('2d');
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);
          // → de_stats-editor.md#redraw
          StatCharts.draw(row.chartType || 'line', ctx, 6, 6, w - 12, h - 12, v, {});
        } catch (_) {}
      };

      const write = (patch) => { StatsLab.updateRow(row.id, patch); Object.assign(row, patch); rebuild(); };

      const line = (label, control) => {
        const r = _el('div', CSS.row);
        r.append(_el('div', CSS.lbl, label), control);
        body.appendChild(r);
      };

      const rebuild = () => {
        body.innerHTML = '';

        // → de_stats-editor.md#rebuild
        const rows = StatsLab.rows();
        line('Reading', _select(
          rows.map(r => ({ value: r.id, label: r.name || r.id })),
          row.id,
          (id) => { this.open(id); }
        ));

        const nameIn = _el('input', CSS.sel);
        nameIn.value = row.name || '';
        nameIn.onchange = () => write({ name: nameIn.value || 'READING' });
        line('Name', nameIn);

        line('Source A', _sourceSelect(row.a, false, (p) => write({ a: p })));
        if (row.a?.kind === 'probe') {
          line('A reads', _select(REDUCERS.map(x => ({ value: x, label: x })), row.a.reducer || 'avg',
            (v) => write({ a: { ...row.a, reducer: v } })));
        }

        line('Operation', _select(OPS.map(([v, l]) => ({ value: v, label: l })), row.op || 'value',
          (v) => write({ op: v })));

        if ((row.op || 'value') !== 'value') {
          line('Source B', _sourceSelect(row.b, true, (p) => write({ b: p })));
          if (row.b?.kind === 'probe') {
            line('B reads', _select(REDUCERS.map(x => ({ value: x, label: x })), row.b.reducer || 'avg',
              (v) => write({ b: { ...row.b, reducer: v } })));
          }
        }
        if ((row.op || 'value') === 'per') {
          line('Per N', _select(UNITS.map(u => ({ value: String(u), label: `per ${u}` })), String(row.unit ?? 1),
            (v) => write({ unit: +v })));
        }

        line('Group by', _sourceSelect(row.group, true, (p) => write({ group: p })));
        line('Chart', _select(StatCharts.types.map(t => ({ value: t, label: t })), row.chartType || 'line',
          (v) => write({ chartType: v })));

        body.append(preview, canvas);

        const acts = _el('div', CSS.row + 'margin-top:10px;');
        const bAdd = _el('button', CSS.btn + 'background:rgba(130,255,160,0.18);', '+ NEW READING');
        bAdd.onclick = () => { const id = StatsLab.addRow({ name: 'READING' }); if (id) this.open(id); };
        const bDrop = _el('button', CSS.btn + 'background:rgba(255,120,120,0.18);', 'DELETE');
        bDrop.onclick = () => { StatsLab.removeRow(row.id); this.close(); };
        acts.append(bAdd, bDrop);
        body.appendChild(acts);

        redraw();
      };

      rebuild();
      document.body.appendChild(wrap);
      const tick = setInterval(() => {
        if (!document.getElementById('gg-stats-editor')) return clearInterval(tick);
        redraw();
      }, 500);
    } catch (err) { console.error('[StatsEditor] open failed:', err); }
  },

  _t: 0, get trigger() { return this._t; }, set trigger(v) { if (v) { this._t = 0; this.open(); } },
};

if (typeof window !== 'undefined') window.StatsEditor = StatsEditor;

export default StatsEditor;
