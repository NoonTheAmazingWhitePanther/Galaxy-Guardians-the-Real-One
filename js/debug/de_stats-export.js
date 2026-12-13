// → de_stats-export.md#file
// @role: the statistics leave the tab — TSV, because nobody diffs JSON on a phone. It pastes into a sheet as real columns, so the comparison happens where comparison tools already live

import { StatsLab } from './de_stats-lab.js';
import { MsProbe } from '../core/co_ms-probe.js';

const TAB = '\t';

function _row(cells) {
  // → de_stats-export.md#row
  return cells.map(c => String(c ?? '').replace(/[\t\r\n]+/g, ' ')).join(TAB);
}

export const StatsExport = {
  // → de_stats-export.md#statsexport
  device() {
    if (typeof window === 'undefined') return {};
    return {
      w: window.innerWidth, h: window.innerHeight,
      dpr: +(window.devicePixelRatio || 1).toFixed(2),
      cores: navigator.hardwareConcurrency || 0,
      mem: navigator.deviceMemory || '',
      ua: (navigator.userAgent || '').slice(0, 120),
    };
  },

  run() {
    const g = (path, dflt = '') => { try { return path() ?? dflt; } catch (_) { return dflt; } };
    return {
      when: new Date().toISOString(),
      uptimeS: +(performance.now() / 1000).toFixed(1),
      fps: g(() => Math.round(window.FpsCounter?.fps ?? window.RenderPulse?.debugInfo?.fps ?? 0)),
      planets: g(() => window.Sim?.planets?.length ?? 0),
      renderScale: g(() => window._ManualOverrides?.get('renderScale', 0)),
      probeOn: g(() => (window._ManualOverrides?.get('msProbeOn', 1) | 0)),
    };
  },

  readingsTsv() {
    const out = [_row(['READINGS', 'equation', 'value', 'unit', 'group', 'chart'])];
    let rows = [];
    try { rows = StatsLab.rows() || []; } catch (_) {}
    for (const r of rows) {
      let read = {};
      try { read = StatsLab.read(r.id) || {}; } catch (_) {}
      let eq = '';
      try { eq = StatsLab.describe(r) || ''; } catch (_) {}
      out.push(_row([r.name, eq, read.value ?? '', r.unit ?? '', read.group ?? '', r.chartType ?? '']));
    }
    if (rows.length === 0) out.push(_row(['(no readings defined)']));
    return out.join('\n');
  },

  probesTsv() {
    const out = [_row(['PROBES', 'last', 'avg', 'min', 'max', 'calls', 'n', 'crowd', 'packs'])];
    let map = {};
    try { map = MsProbe.allAsMap() || {}; } catch (_) {}
    const labels = Object.keys(map).sort((a, b) => (map[b]?.avg || 0) - (map[a]?.avg || 0));
    for (const l of labels) {
      const s = map[l] || {};
      out.push(_row([
        l, s.last, s.avg, s.min, s.max, s.calls, s.n,
        Number.isFinite(s.crowd) ? s.crowd.toFixed(3) : '',
        (s.packs || []).join(' '),
      ]));
    }
    if (labels.length === 0) out.push(_row(['(no probes — msProbeOn is 0?)']));
    return out.join('\n');
  },

  stampTsv() {
    const d = this.device(), r = this.run();
    const keys = [...Object.keys(r), ...Object.keys(d)];
    const vals = [...Object.values(r), ...Object.values(d)];
    return [_row(['STAMP', ...keys]), _row(['run', ...vals])].join('\n');
  },

  text() {
    return [
      this.stampTsv(), '',
      this.readingsTsv(), '',
      this.probesTsv(), '',
    ].join('\n');
  },

  copy() {
    const txt = this.text();
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(txt)
          .then(() => { try { window.UpdateFeed?.push(`STATS EXPORT — ${txt.length} chars copied`); } catch (_) {} })
          .catch(() => this.sheet());
        return;
      }
    } catch (_) {}
    this.sheet();    // → de_stats-export.md#copy
  },

  download() {
    const txt = this.text();
    try {
      const ua = navigator.userAgent || '';
      if (/\bwv\b/.test(ua)) {    // → de_stats-export.md#download
        try { window.UpdateFeed?.push('WEBVIEW — no download manager · opening sheet'); } catch (_) {}
        this.sheet();
        return;
      }
      const blob = new Blob([txt], { type: 'text/tab-separated-values' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gg-stats-${Date.now()}.tsv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      try { window.UpdateFeed?.push(`STATS EXPORT — ${txt.length} chars downloaded`); } catch (_) {}
    } catch (err) {
      console.error('[StatsExport] download failed:', err);
      this.sheet();
    }
  },

  sheet() {
    if (typeof document === 'undefined') return;
    try {
      document.getElementById('gg-stats-sheet')?.remove();
      const txt = this.text();
      const wrap = document.createElement('div');
      wrap.id = 'gg-stats-sheet';
      wrap.style.cssText =
        'position:fixed;inset:0;z-index:2147483647;background:rgba(6,10,18,0.97);' +
        'display:flex;flex-direction:column;padding:10px;box-sizing:border-box;' +
        'font:12px system-ui,-apple-system,sans-serif;color:#c6d6f0;';

      const bar = document.createElement('div');
      bar.style.cssText = 'display:flex;gap:8px;align-items:center;margin-bottom:8px;flex:0 0 auto;';
      const title = document.createElement('div');
      title.textContent = `STATS EXPORT · TSV · ${txt.length} chars`;
      title.style.cssText = 'flex:1;font-weight:700;color:#82d2ff;';

      const mk = (label, bg) => {
        const b = document.createElement('button');
        b.textContent = label;
        b.style.cssText =
          `background:${bg};border:1px solid rgba(255,255,255,0.25);color:#eaf2ff;` +
          'border-radius:6px;padding:8px 12px;font-size:12px;font-weight:600;';
        return b;
      };
      const bSel   = mk('SELECT ALL', 'rgba(130,210,255,0.18)');
      const bShare = mk('SHARE', 'rgba(130,255,160,0.18)');
      const bClose = mk('CLOSE', 'rgba(255,120,120,0.18)');

      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.readOnly = true;
      ta.style.cssText =
        'flex:1 1 auto;width:100%;box-sizing:border-box;background:#080d16;color:#b9ccea;' +
        'border:1px solid rgba(130,210,255,0.35);border-radius:8px;padding:8px;' +
        'font:11px ui-monospace,Menlo,Consolas,monospace;white-space:pre;overflow:auto;';

      bSel.onclick = () => { ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length); };
      bShare.onclick = () => {
        if (navigator.share) navigator.share({ title: 'gg-stats.tsv', text: txt }).catch(() => {});
        else { ta.focus(); ta.select(); }
      };
      bClose.onclick = () => wrap.remove();

      bar.append(title, bSel, bShare, bClose);
      wrap.append(bar, ta);
      document.body.appendChild(wrap);
      setTimeout(() => { ta.focus(); ta.select(); }, 60);
    } catch (err) { console.error('[StatsExport] sheet failed:', err); }
  },

  _t: 0,  get trigger()         { return this._t; },  set trigger(v)         { if (v) { this._t = 0; this.copy(); } },
  _d: 0,  get triggerDownload() { return this._d; },  set triggerDownload(v) { if (v) { this._d = 0; this.download(); } },
  _s: 0,  get triggerSheet()    { return this._s; },  set triggerSheet(v)    { if (v) { this._s = 0; this.sheet(); } },
};

if (typeof window !== 'undefined') window.StatsExport = StatsExport;

export default StatsExport;
