// → hi_store.md#file
// @role: THE HISTORY BANK — every test writes itself down, sorted five ways. A VERSION NUMBER was the missing piece: date, hour, name and id cannot tell two runs of the same template apart

import { VERSION, VERSION_ORDINAL } from '../../core/co_version.js';

const LS_KEY  = 'gg-test-history';
const LS_SEEN = 'gg-test-history-backup-seen';
const DAY = 86400e3;

// → hi_store.md#retention
export const RETENTION = { dev: 30, user: 7, userMax: 30 };

const _read = () => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') || []; }
  catch (_) { return []; }
};
const _write = (rows) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify(rows)); return true; }
  catch (e) { return false; }    // → hi_store.md#write
};

export const History = {

  // → hi_store.md#history
  add(entry) {
    const rows = _read();
    const now = new Date();
    const row = {
      id:       `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      at:       now.getTime(),
      date:     now.toISOString().slice(0, 10),
      hour:     now.toTimeString().slice(0, 5),
      version:  VERSION,
      ord:      VERSION_ORDINAL,
      template: entry.template || '(unknown)',
      title:    entry.title || entry.template || '(unknown)',
      section:  entry.section || '\u2014',
      seconds:  Math.round(entry.seconds || 0),
      bodies:   entry.bodies | 0,
      floor:    Number.isFinite(entry.floor) ? +entry.floor.toFixed(3) : null,
      // → hi_store.md#row
      shell:    entry.shell || '?',
      world:    Number.isFinite(entry.world) ? entry.world : null,
      metrics:  entry.metrics || {},
      bytes:    entry.bytes | 0,
      eye:      entry.eye || [],
      note:     entry.note || '',
    };
    rows.push(row);
    const kept = this.prune(rows);
    if (!_write(kept)) return { ok: false, row, why: 'localStorage full or blocked' };
    return { ok: true, row };
  },

  all() { return _read(); },

  prune(rows = _read(), days = RETENTION.dev) {
    const cut = Date.now() - days * DAY;
    return rows.map(r => (r.at >= cut || r.stub) ? r : {
      id: r.id, at: r.at, date: r.date, hour: r.hour, version: r.version,
      ord: r.ord, template: r.template, title: r.title, section: r.section,
      seconds: r.seconds, stub: true,
      where: r.where || 'exported? \u2014 no location recorded. See mn_history.md.',
    });
  },

  delta(row, key = 'frameMs') {
    const rows = _read()
      .filter(r => r.template === row.template && r.at < row.at && !r.stub)
      .sort((a, b) => b.at - a.at);
    const prev = rows[0];
    if (!prev) return { verdict: 'FIRST', text: 'no earlier run of this template' };
    const a = prev.metrics?.[key], b = row.metrics?.[key];
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return { verdict: 'UNKNOWN', text: `${key} missing on one side`, prev };
    }
    // → hi_store.md#delta
    if (prev.shell && row.shell && prev.shell !== row.shell) {
      return { verdict: 'UNKNOWN', prev,
               text: `previous run was in ${prev.shell}, this one in ${row.shell} ` +
                     `\u2014 different rasterizer, not comparable` };
    }
    if (Number.isFinite(prev.world) && Number.isFinite(row.world) && prev.world !== row.world) {
      return { verdict: 'UNKNOWN', prev,
               text: `render scale changed ${prev.world} \u2192 ${row.world} ` +
                     `\u2014 that is a ${((row.world / prev.world) ** 2).toFixed(1)}\u00d7 pixel ` +
                     `difference, not a regression` };
    }
    const d = b - a;
    const floor = Number.isFinite(row.floor) ? row.floor : prev.floor;
    if (!Number.isFinite(floor)) {
      return { verdict: 'UNKNOWN', prev, d,
               text: `${d > 0 ? '+' : ''}${d.toFixed(2)}ms, but NO FLOOR was stored \u2014 ` +
                     `an unmeasured ruler cannot certify a difference` };
    }
    const band = floor * 2;
    if (Math.abs(d) <= band) {
      return { verdict: 'UNKNOWN', prev, d,
               text: `${d > 0 ? '+' : ''}${d.toFixed(2)}ms is inside the floor ` +
                     `(\u00b1${band.toFixed(2)}ms) \u2014 NOT "the same", just unresolvable` };
    }
    return {
      verdict: d < 0 ? 'WORKED' : 'BROKE', prev, d,
      text: `${d > 0 ? '+' : ''}${d.toFixed(2)}ms vs ${prev.version} ` +
            `(floor \u00b1${band.toFixed(2)}ms)`,
    };
  },

  sorted(mode = 'date', filter = {}) {
    let rows = _read();
    if (filter.template) rows = rows.filter(r => r.template === filter.template);
    if (filter.section)  rows = rows.filter(r => r.section === filter.section);
    if (filter.date)     rows = rows.filter(r => r.date === filter.date);
    if (filter.version)  rows = rows.filter(r => r.version === filter.version);
    const by = {
      date:     (a, b) => b.at - a.at,
      size:     (a, b) => (b.bytes || 0) - (a.bytes || 0),
      version:  (a, b) => (b.ord - a.ord) || (b.at - a.at),
      duration: (a, b) => (b.seconds || 0) - (a.seconds || 0),
      // → hi_store.md#by
      better:   (a, b) => (a.template < b.template ? -1 : a.template > b.template ? 1
                          : (a.metrics?.frameMs ?? 1e9) - (b.metrics?.frameMs ?? 1e9)),
    };
    return rows.sort(by[mode] || by.date);
  },

  facets() {
    const rows = _read();
    const uniq = (f) => [...new Set(rows.map(f).filter(Boolean))].sort().reverse();
    return {
      dates: uniq(r => r.date), versions: uniq(r => r.version),
      templates: uniq(r => r.template), sections: uniq(r => r.section).reverse(),
    };
  },

  backupDue() {
    let seen = 0;
    try { seen = +localStorage.getItem(LS_SEEN) || 0; } catch (_) {}
    const rows = _read();
    if (!rows.length) return null;
    const oldest = Math.min(...rows.map(r => r.at));
    const since = Date.now() - (seen || oldest);
    if (since < 30 * DAY) return null;
    return { days: Math.floor(since / DAY), rows: rows.length };
  },
  backupDone() { try { localStorage.setItem(LS_SEEN, String(Date.now())); } catch (_) {} },

  clear() { try { localStorage.removeItem(LS_KEY); } catch (_) {} },

  get stats() {
    const rows = _read();
    const live = rows.filter(r => !r.stub);
    return {
      total: rows.length, live: live.length, stubs: rows.length - live.length,
      versions: new Set(rows.map(r => r.version)).size,
      templates: new Set(rows.map(r => r.template)).size,
      minutes: Math.round(live.reduce((a, r) => a + (r.seconds || 0), 0) / 60),
      kb: Math.round(JSON.stringify(rows).length / 1024),
    };
  },
};

if (typeof window !== 'undefined') window._History = History;

export default History;
