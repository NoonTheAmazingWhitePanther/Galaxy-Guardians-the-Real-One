// → ai_history.md#file
// @role: THE HISTORY BUTTON — every run kept, sorted five ways, filtered by facets the bank itself reports so a dropdown can never offer a value with nothing behind it. THE COLUMN THAT MATTERS refuses to answer most often: WORKED and BROKE need twice the noise floor, everything else is UNKNOWN

import { History, RETENTION } from '../history/hi_store.js';
import { HS_PANEL } from './history/hs_panel.js';
import { TodoBank, CATEGORIES } from '../history/hi_todo.js';
import { VERSION, VersionInfo } from '../../core/co_version.js';
import { MsProbe } from '../../core/co_ms-probe.js';
import { state } from '../../core/co_state.js';
import { Pages } from '../measure/mx_pages.js';
import { TEMPLATE } from '../maps/ma_ai-templates.js';

const _f = (v, p = 2) => (Number.isFinite(v) ? v.toFixed(p) : '\u2014');

export const history = {

  ...HS_PANEL,

  // → ai_history.md#history
  cmd_history(a, line) {
    const arg = (a?.[0] || '').toLowerCase();
    if (arg === 'todo') return this._hiTodo(a, line);
    if (arg === 'panel')  return this._hsSheet();
    if (arg === 'stats')  return this._hiStats();
    if (arg === 'export') return this._hiExport();
    if (arg === 'clear')  return this._hiClear(a?.[1]);
    if (['date', 'size', 'version', 'duration', 'better'].includes(arg)) return this._hiList(arg);
    if (arg) return this._hiTemplate(arg);
    return this._hiList('date');
  },

  _hiMetrics() {
    const m = {};
    const get = (label) => { try { return MsProbe.stats(label)?.avg; } catch (_) { return undefined; } };
    const frame = get('frame.js'), draw = get('render.drawAll');
    if (Number.isFinite(frame)) m.frameMs = +frame.toFixed(3);
    if (Number.isFinite(draw))  m.drawMs  = +draw.toFixed(3);
    if (Number.isFinite(frame) && frame > 0) m.fps = +(1000 / frame).toFixed(1);
    const g = get('physics.tick.gravity');
    if (Number.isFinite(g)) m.gravityMs = +g.toFixed(3);
    return m;
  },

  _hiRecord(t, seconds, bytes) {
    const r = History.add({
      template: t.id, title: t.title, section: t.section,
      seconds, bytes,
      bodies: state?.bodies?.length ?? 0,
      shell: this._shellName?.() ?? '?',
      world: (typeof window !== 'undefined' && window.Sim?.renderScale) ?? null,
      floor: this._floorFresh?.() ?? (typeof this._lastFloor === 'number' ? this._lastFloor : undefined),
      metrics: this._hiMetrics(),
      eye: t.eye || [],
    });
    if (!r.ok) { this._say(`history NOT saved: ${r.why}`, 'bad'); return null; }

    /* → ai_history.md#mark
     * THE ONE PLACE A RUN IS RECORDED, SO THE ONE PLACE THE LEDGER IS MARKED.
     *
     * `_bytesMark` had ZERO callers. The T1 ledger reported NEVER RUN forever —
     * including after a run — which is worse than reporting nothing, because
     * NEVER RUN is a claim and it was false. It is called here rather than in
     * `_tplRun` because a run that failed to save is not a run that happened,
     * and marking before the save would have made the ledger disagree with the
     * history it is supposed to summarise. */
    this._bytesMark?.(t.id, 1);
    const d = History.delta(r.row);
    this._say(`\u25cf ${t.title} \u00b7 ${VERSION} \u00b7 ${seconds}s \u00b7 ${d.verdict} \u2014 ${d.text}`,
              d.verdict === 'WORKED' ? 'good' : d.verdict === 'BROKE' ? 'bad' : undefined);
    this._paintHistory?.();
    // → ai_history.md#split
    // SAME OPTIONAL-CHAIN HOOK SHAPE AS _paintHistory AND _bytesMark, TWO
    // LINES UP. A run is complete and saved at exactly this point and nowhere
    // earlier — the split panel's live feed reports what actually happened,
    // not what a queue merely attempted.
    this._splitFeed?.(t, seconds, bytes, d.verdict);
    return r.row;
  },

  /* → ai_history.md#row
   * THE DELTA IS COMPUTED HERE AND STORED NOWHERE.
   *
   * The obvious build writes msDelta onto the row at record time. N.2 forbids
   * it and the reason is not tidiness: a delta is a relationship between two
   * runs, so it changes when an EARLIER run is added, deleted or reclassified.
   * A stored delta is right on the day it is written and wrong from then on,
   * silently, because nothing recomputes it.
   *
   * So the column shows the number `History.delta` already computes at render.
   * Nothing new is persisted and the export stays at 366 bytes a row. */
  _hiRow(r) {
    const d = r.stub ? { verdict: 'STUB', text: r.where } : History.delta(r);
    // `d.d`, and it is checked rather than guessed. A first version read `d.ms`
    // — a field that does not exist — which prints an em dash on every row
    // forever and looks exactly like a history with no comparable runs in it.
    const dv = Number.isFinite(d.d) ? d.d : null;
    const ms = dv === null ? '     \u2014'
             : `${dv > 0 ? '+' : ''}${dv.toFixed(2)}`.padStart(6);
    return `${r.date} ${r.hour}  ${r.version}  ${String(r.seconds).padStart(4)}s  ` +
           `${_f(r.metrics?.frameMs)}ms ${ms}  ${d.verdict.padEnd(7)} ${r.title}`;
  },

  _hiList(mode) {
    const rows = History.sorted(mode).slice(0, 20);
    if (!rows.length) {
      return this._say('history is empty \u2014 run a template and it writes itself in');
    }
    const L = [
      `sort: ${mode}   (date | size | version | duration | better)`,
      `now:  ${VERSION}`,
      '',
      'DATE       HOUR   VERSION            TIME   FRAME    \u0394ms  VERDICT  TEST',
      ...rows.map(r => '  ' + this._hiRow(r)),
      '',
      'WORKED / BROKE are only printed when the change exceeds 2x the noise',
      'floor stored with that run. Everything else is UNKNOWN \u2014 which means',
      'unresolvable, NOT "the same".',
    ];
    const due = History.backupDue();
    if (due) L.push('', `\u26a0 BACKUP DUE \u2014 ${due.days} days, ${due.rows} rows, and this ` +
                        `bank is the ONLY copy. \`history export\` then \u2192 CLAUDE.`);
    this._report(`HISTORY \u2014 ${History.stats.live} live`, L.join('\n'));
  },

  _hiTemplate(id) {
    const rows = History.sorted('date', { template: id });
    if (!rows.length) return this._say(`no history for "${id}"`, 'bad');
    const L = ['VERSION            DATE       HOUR   FRAME    \u0394 vs previous', ''];
    for (const r of [...rows].reverse()) {
      const d = r.stub ? { verdict: 'STUB', text: '' } : History.delta(r);
      L.push(`${r.version.padEnd(18)} ${r.date} ${r.hour}  ` +
             `${_f(r.metrics?.frameMs).padStart(7)}  ${d.verdict.padEnd(8)} ${d.text}`);
    }
    /* → ai_history.md#manual
     * THE MANUAL, ON THE DETAIL VIEW AND NOT THE LIST. A path is forty
     * characters and the list is already at the width a phone can show; a
     * column that has to be truncated to fit is a column that cannot be read.
     * Here there is one row of it and it is worth the space.
     *
     * Read from the BOOK, not from the history row. A stored path would be a
     * copy that goes stale the moment a template moves file, and the row would
     * then point confidently at nothing. */
    const man = TEMPLATE?.[id]?.manual;
    if (man) L.push('', `written down in   ${man}`);

    const eye = rows[0]?.eye || [];
    if (eye.length) {
      L.push('', 'OPEN QUESTIONS carried by the latest run \u2014 no command decided these:');
      eye.forEach((e, i) => L.push(`  ${i + 1}. ${e}`));
    }
    this._report(`HISTORY \u2014 ${rows[0].title}`, L.join('\n'));
  },

  _hiStats() {
    const s = History.stats;
    const due = History.backupDue();
    this._report('HISTORY BANK', [
      `current version   ${VERSION}`,
      `runs recorded     ${s.total}  (${s.live} full, ${s.stubs} reduced past the window)`,
      `versions seen     ${s.versions}`,
      `templates seen    ${s.templates}`,
      `device time spent ${s.minutes} min`,
      `bank size         ${s.kb} kB in localStorage`,
      `retention         dev ${RETENTION.dev}d \u00b7 user ${RETENTION.user}d ` +
        `(raisable to ${RETENTION.userMax}d)`,
      '',
      'Past the window an entry is REDUCED, not deleted: when, which template,',
      'which version survive; the numbers go. A gap in the record stays visible.',
      '',
      due ? `\u26a0 BACKUP DUE \u2014 ${due.days} days. localStorage is the only copy and a`
          : '\u2713 backup not yet due.',
      due ? '  cleared browser takes all of it. `history export`, then \u2192 CLAUDE.' : '',
    ].filter(Boolean).join('\n'));
  },

  /* → ai_history.md#export
   * THREE THINGS THIS USED TO DO, AND WHY NONE OF THEM WERE FREE.
   *
   *   1  IT PRETTY-PRINTED. `JSON.stringify(..., null, 1)` costs 84 bytes a
   *      row for indentation nobody reads off a clipboard. At a hundred runs
   *      that is 8.4 kB — one entire page of the export spent on whitespace.
   *
   *   2  IT REPEATED eye[] ON EVERY ROW. The eye questions belong to the
   *      TEMPLATE, not to the run: ten runs of tp-sun carried ten identical
   *      copies of the same three sentences, 219 of each row's 582 bytes.
   *      ru_08 — one producer per value. They are hoisted to a template map
   *      and the rows reference it by id, so nothing is lost and the export
   *      is still readable by something that has never seen this build.
   *
   *   3  IT ARMED ONE BLOB, WHATEVER THE SIZE. carry has split payloads into
   *      parts of <=max since it was written; history never called it. At 15
   *      rows the export was already past the page cap and nobody noticed,
   *      because a truncated paste looks exactly like a short paste.
   *
   * Row cost falls 582 -> 363 bytes. A hundred runs go from nine pages to five.
   */
  _hiExport() {
    const rows = History.all();
    if (!rows.length) return this._say('nothing to export', 'bad');

    const eyes = {};
    const lean = rows.map((r) => {
      const { eye, ...rest } = r;
      if (Array.isArray(eye) && eye.length && r.template && !eyes[r.template]) eyes[r.template] = eye;
      return rest;
    });

    const text = JSON.stringify({
      version: VERSION, exported: new Date().toISOString(),
      // NAMED SO A READER KNOWS WHERE THE QUESTIONS WENT. An export whose rows
      // suddenly lack a field they used to carry reads as data loss unless the
      // file says otherwise.
      note: 'eye[] is per TEMPLATE, not per row — look it up in eye by row.template',
      eye: eyes, rows: lean,
    });

    const cap = Pages.cap;
    const payload = {
      name: `gg-history-${new Date().toISOString().slice(0, 10)}.json`,
      text, why: `${rows.length} runs`,
    };

    // OVER THE CAP GOES THROUGH THE SPLITTER, NOT THROUGH THE BUTTON. A single
    // armed blob larger than a clipboard is an export that silently arrives
    // short.
    if (text.length > cap && typeof this._carryPanel === 'function') {
      const n = this._carryPanel(payload, cap);
      History.backupDone();
      return this._say(
        `HISTORY \u00b7 ${rows.length} runs \u00b7 ${text.length.toLocaleString()} chars ` +
        `\u2192 ${n} part(s) of \u2264${cap}. Tap COPY 1/${n}, paste, repeat.`, 'good');
    }

    this._arm('history', payload);
    History.backupDone();
    this._say(`\u2192 CLAUDE armed \u00b7 ${rows.length} runs \u00b7 ` +
              `${(text.length / 1024).toFixed(1)}kB \u00b7 tap the button to send`, 'good');
  },

  _hiClear(confirm) {
    if (confirm !== 'yes') {
      return this._say('this deletes every recorded run permanently. ' +
                       '`history export` first, then `history clear yes`.', 'bad');
    }
    History.clear();
    this._paintHistory?.();
    this._say('history cleared', 'good');
  },

  cmd_version() {
    const V = VersionInfo;
    this._report('VERSION', [
      `  ${V.string}`, '',
      `name    ${V.name}`,
      `major   ${V.major}      moves only when Noon says so`,
      `serial  ${String(V.serial).padStart(3, '0')}    +1 on every zip, mechanically`,
      `stamped ${V.date}`,
      `ordinal ${V.ordinal}   sorts and subtracts`,
      '',
      'A reading without a version cannot be compared to anything. That is why',
      'this exists and why the history bank stores it on every row.',
    ].join('\n'));
  },

  _hiTodo(a, line) {
    const sub = (a?.[1] || '').toLowerCase();

    if (sub === 'add') {
      // → ai_history.md#hitodo
      const m = String(line || '').match(/^\s*history\s+todo\s+add\s+(\S+)\s+([\s\S]+)$/i);
      if (!m) return this._say('history todo add <category> <text>  \u00b7 categories: ' +
                               CATEGORIES.join(' '), 'bad');
      const r = TodoBank.add(m[2], m[1].toLowerCase());
      if (!r) return this._say('not saved \u2014 localStorage full or blocked', 'bad');
      this._say(`+ [${r.category}] ${r.text}  \u00b7 ${r.version} \u00b7 id ${r.id.slice(0, 6)}`, 'good');
      return;
    }
    if (sub === 'drop') { TodoBank.remove(a[2]); return this._say('dropped'); }
    if (sub && sub !== 'open') {
      const r = TodoBank.toggle(sub);
      if (!r) return this._say(`no todo matching "${sub}"`, 'bad');
      return this._say(`${r.done ? '\u2713' : '\u25cb'} ${r.text}` +
                       (r.done ? `  \u00b7 closed at ${r.doneVersion}` : ''),
                       r.done ? 'good' : undefined);
    }

    const showDone = sub !== 'open';
    const groups = TodoBank.byVersion(showDone);
    const vers = Object.keys(groups).sort().reverse();
    if (!vers.length) {
      return this._say('todo bank is empty \u2014 `history todo add <category> <text>`');
    }
    const s = TodoBank.stats;
    const L = [];
    for (const v of vers) {
      L.push(`\u2500\u2500 written at ${v} \u2500\u2500`);
      for (const r of groups[v]) {
        L.push(`  ${r.done ? '\u2713' : '\u25cb'} [${r.category.padEnd(8)}] ${r.text}` +
               `   (${r.id.slice(0, 6)}${r.done ? ` \u2713 ${r.doneVersion}` : ''})`);
      }
      L.push('');
    }
    L.push(`${s.open} open \u00b7 ${s.done} done \u00b7 across ${s.versions} version(s)`);
    if (s.carry) {
      L.push('', `\u26a0 CARRY: ${s.carry} open item(s) were written BEFORE this build` +
                 (s.oldest ? `, the oldest at ${s.oldest}.` : '.'));
      L.push('  A growing carry is the number that says a backlog is not being');
      L.push('  worked \u2014 and it is invisible without the version stamp. W.3 sat');
      L.push('  open for four sessions after GG434 had already answered it.');
    }
    this._report('TODO BANK \u2014 by version written', L.join('\n'));
  },

  _shellName() {
    const ua = navigator.userAgent || '';
    if (/\bwv\b/.test(ua)) return 'Android WebView';
    if (/Firefox\/(\d+)/.test(ua)) return 'Firefox ' + RegExp.$1;
    if (/Chrome\/(\d+)/.test(ua)) return 'Chrome ' + RegExp.$1;
    return 'unknown';
  },

  _hiPanel() { this._hsSheet(); },

  _paintHistory() {
    const b = this._histBtn;
    if (!b) return;
    const s = History.stats;
    const due = History.backupDue();
    b.textContent = due ? `HISTORY \u26a0` : (s.total ? `HISTORY \u00b7 ${s.total}` : 'HISTORY');
    b.style.color = due ? '#04202c' : 'rgba(190,215,240,0.9)';
    b.style.background = due ? '#ffb4a8' : 'rgba(127,216,255,0.10)';
    b.style.borderColor = due ? '#ffb4a8' : 'rgba(127,216,255,0.28)';
    b.title = due ? `${s.total} runs \u00b7 BACKUP DUE` : `${s.total} runs recorded`;
  },
};

export default history;
