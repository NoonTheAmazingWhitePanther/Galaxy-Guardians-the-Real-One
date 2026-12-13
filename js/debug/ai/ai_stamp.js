// → ai_stamp.md#file
// @role: what leaves the device — stamps, the bench calendar, intent. A part of AiConsole, assembled by the barrel
import { MsProbe } from '../../core/co_ms-probe.js';
import { state } from '../../core/co_state.js';
import { Plan } from '../de_ai-plan.js';
import { BenchSchedule } from '../de_bench-schedule.js';
import { _f, _pad } from './ai_util.js';

export const stamp = {
  cmd_stamp(a) {
    const mode = String(a[0] || '').toLowerCase();
    let rows = [], gap = { total: 0, unanchored: 0, labels: [] };
    try { rows = MsProbe.exportAnchored({ load: state?.bodies?.length ?? 0, holdSec: this._held?.sec || 0 }) || []; } catch (e) { rows = []; }
    try { gap = MsProbe.unanchoredCount() || gap; } catch (e) {}

    // → ai_stamp.md#cmd-stamp
    const held = this._held;
    if (held) {
      rows = rows.map(r => {
        const m = held.means[r.label], c = held.calls[r.label] || 0;
        if (m === undefined) {
          return { ...r, idle: null, work: null, bench: null, n: 0, calls: 0,
                   holdSec: +held.sec.toFixed(2), holdCalls: 0,
                   quantized: false, thin: true };
        }
        const lo = held.mins[r.label], hi = held.maxs[r.label];
        const quantized = held.quantum > 0 && m < held.quantum;
        return {
          ...r,
          idle:  lo === undefined ? null : +lo.toFixed(3),
          work:  +m.toFixed(3),
          bench: hi === undefined ? null : +hi.toFixed(3),
          n: c, calls: c,
          holdSec: +held.sec.toFixed(2), holdCalls: c,
          quantumMs: +held.quantum.toFixed(4), quantized,
          spread: held.spreads ? +(held.spreads[r.label] || 0).toFixed(3) : null,
          verdict: held.verdicts ? (held.verdicts[r.label] || null) : null,
          repeats: held.repeats || null, subSec: held.subSec || null,
          thin: c < 60 || quantized
                || (held.verdicts && held.verdicts[r.label]
                    && held.verdicts[r.label] !== 'STEADY'),
        };
      });
    }

    const good  = rows.filter(r => !r.thin);
    const thin  = rows.filter(r => r.thin);
    const quant = rows.filter(r => r.quantized);
    const addrs = new Set(rows.map(r => r.anchor));

    if (mode === 'json') {
      this._report('MS EXPORT \u2014 save as brain/ms/ms_export.json',
        rows.length ? JSON.stringify(rows) : '[]');
      return;
    }

    const fmt = v => (v === null || v === undefined) ? '-' : _f(v, 3);

    let body = '';
    body += '  source         ' + (held ? ('held mean over ' + _f(held.sec, 1) + 's') : 'LAST WINDOW ONLY (run: avg 5)') + '\n';
    body += '  probes live    ' + gap.total + '\n';
    body += '  anchored       ' + rows.length + '  \u2192 ' + addrs.size + ' address(es)\n';
    body += '  STAMPABLE      ' + good.length + '\n';
    body += '  refused thin   ' + (thin.length - quant.length) + '\n';
    body += '  refused quant  ' + quant.length + '   (mean below the clock quantum)\n';
    body += '  no address     ' + gap.unanchored + '\n\n';

    body += '  ' + _pad('label', 34) + _pad('idle', 9) + _pad('work', 9)
                 + _pad('bench', 9) + _pad('n', 6) + 'anchor\n';
    for (const r of [...good, ...thin]) {
      body += (r.thin ? '  ~ ' : '  \u00b7 ')
            + _pad(r.label, 32) + _pad(fmt(r.idle), 9) + _pad(fmt(r.work), 9)
            + _pad(fmt(r.bench), 9) + _pad(String(r.n), 6) + r.anchor + '\n';
    }
    if (addrs.size < rows.length) {
      body += '\n  \u2139 ' + rows.length + ' labels share ' + addrs.size + ' address(es).\n';
      body += '    gen-stamp.mjs groups by anchor and stamps the heaviest --top N\n';
      body += '    per address (default 1), noting "+N more in brain/ms". So this\n';
      body += '    writes ' + addrs.size + ' comment(s) and loses nothing \u2014 but a shared\n';
      body += '    anchor means the source line cannot tell you WHICH label it is.\n';
    }
    if (thin.length) {
      body += '\n  ~ = THIN, the stamper will refuse it. Run it longer, or provoke it.\n';
    }
    if (gap.unanchored) {
      body += '\n  NO ADDRESS (' + gap.unanchored + ') \u2014 add rows to MsProbe.ANCHOR:\n    '
            + gap.labels.join('\n    ') + '\n';
    }
    this._report('MS STAMP \u2014 ' + good.length + ' stampable of ' + gap.total + ' probes', body);
  },

  // → ai_stamp.md#stamp

  cmd_bench(a) {
    const sub = String(a[0] || '').toLowerCase();

    if (sub === 'cycle') {
      if (a[1] === undefined) return this._say(`cycle is ${BenchSchedule.cycleDays} day(s)`);
      const n = BenchSchedule.setCycle(a[1]);
      return this._say(`cycle \u2192 ${n} day(s)`, 'good');
    }

    if (sub === 'clear') {
      BenchSchedule.clear(a[1]);
      return this._say(a[1] ? `cleared ${a[1]}` : 'cleared all three', 'good');
    }

    if (sub === 'export') {
      return this._report('MS BATTERY \u2014 export', BenchSchedule.exportBlock());
    }

    if (sub === 'mark') {
      const id = String(a[1] || '');
      let reached = null, stampable = null, refused = null, noAddress = null;
      try { const c = window.Sim?.bodyCount; if (typeof c === 'function') reached = c(); } catch (e) {}
      try {
        const rows = MsProbe.exportAnchored({ load: state?.bodies?.length ?? 0, holdSec: this._held?.sec || 0 }) || [];
        stampable = rows.filter(r => !r.thin).length;
        refused   = rows.filter(r => r.thin).length;
        noAddress = (MsProbe.unanchoredCount() || {}).unanchored ?? null;
      } catch (e) {}
      const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
      const device = (ua.match(/\(([^)]*)\)/) || [, 'unknown'])[1].slice(0, 60);
      const row = BenchSchedule.mark(id, { reached, device, stampable, refused, noAddress });
      if (!row) return this._say(`no such test: ${id || '(none)'}. One of: ms-0 ms-85 ms-140`, 'bad');
      const short = row.reached !== null && row.reached < row.asked;
      this._say(`\u2713 ${id} marked \u00b7 reached ${row.reached ?? '?'} of ${row.asked}`
              + ` \u00b7 stampable ${row.stampable ?? '?'} refused ${row.refused ?? '?'}`,
              short ? 'bad' : 'good');
      if (short) this._say(`  reached < asked \u2014 this row measures a lighter engine than its name.`, 'bad');
      return;
    }

    this._report('MS BATTERY \u2014 ' + BenchSchedule.dueLine(), BenchSchedule.ledgerText());
  },

  cmd_intent(a) {
    const what = String(a[0] || '').toLowerCase();
    if (what !== 'empty') {
      return this._say('intent empty \u2014 the only one so far. Declares that zero bodies is the experiment.', 'bad');
    }
    const why = 'zero bodies IS the experiment (intent empty)';
    let ok = false;
    try { ok = Plan.assume(['bodies', 'gravity'], why); } catch (e) {}
    if (!ok) return this._say('no plan running \u2014 intent only means something inside a list', 'bad');
    this._say('\u26a0 ASSUMED: bodies, gravity \u2014 ' + why, 'warn');
    this._say('  Readings after this line rest on an assumption, not a check.', 'warn');
  },

};
