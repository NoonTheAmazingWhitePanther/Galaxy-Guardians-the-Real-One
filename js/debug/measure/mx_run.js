// → mx_run.md#file
// @role: THE LONG RUN — arm, then silence. It samples cheap scalars once a
// second, holds everything in memory, and speaks exactly once, at the end. The
// answers are held to the end because emitting them during the window is how
// the window got contaminated the last time

import { History } from '../history/hi_store.js';
import { Board } from './mx_board.js';
import { bake } from './mx_bake.js';
import { blankRecord } from './mx_maps.js';
import { Pages } from './mx_pages.js';

// → mx_run.md#tick
// ONE SAMPLE PER SECOND. The counters being read are already maintained by the
// engine for its own reasons, so the read is a property access and an add. It
// is not free — nothing is — but it is small, fixed, and declared, which is
// the most an instrument inside its own experiment can honestly claim.
export const SAMPLE_MS = 1000;

// → mx_run.md#welford
// RUNNING MEAN AND SPREAD, NOT A KEPT ARRAY. An hour at one sample a second is
// 3600 rows per key; holding them costs memory that the run would then be
// measuring. Welford gives mean and variance in constant space and never needs
// a second pass over data it did not keep.
function _acc() { return { n: 0, mean: 0, m2: 0, min: Infinity, max: -Infinity }; }
function _push(a, x) {
  if (!Number.isFinite(x)) return;
  a.n++;
  const d = x - a.mean;
  a.mean += d / a.n;
  a.m2 += d * (x - a.mean);
  if (x < a.min) a.min = x;
  if (x > a.max) a.max = x;
}
const _sd = (a) => (a.n > 1 ? Math.sqrt(a.m2 / (a.n - 1)) : NaN);

// → mx_run.md#sample
// WHAT GETS READ. Every read is optional-chained and every miss is a silent
// skip rather than a zero, because a zero would average in and pull the mean
// toward a number nothing ever measured.
function _sample() {
  const out = {};
  try {
    const RP = window.RenderPulse || window.__GG?.RenderPulse;
    if (RP) {
      if (Number.isFinite(RP.interval)) out.intervalMs = RP.interval;
      if (Number.isFinite(RP.beatsMissed) && Number.isFinite(RP.interval)) {
        out.frameMs = RP.beatsMissed * RP.interval;
      }
    }
  } catch (_) {}
  try {
    const S = window.Sim;
    if (S) {
      if (Number.isFinite(S.stepCostMs)) out.stepMs = S.stepCostMs;
      if (Number.isFinite(S.stepsRan))   out.steps  = S.stepsRan;
    }
  } catch (_) {}
  try {
    const V = window._VsyncProbe?.debugInfo || window.__GG?.VsyncProbe?.debugInfo;
    if (V) {
      if (Number.isFinite(V.drewMs))  out.drewMs  = V.drewMs;
      if (Number.isFinite(V.residMs)) out.residMs = V.residMs;
    }
  } catch (_) {}
  return out;
}

export const Run = {
  _live: null,

  get running() { return !!this._live; },

  // → mx_run.md#arm
  // ARM WRITES THE INSTRUCTIONS AND THE SELECTIONS BEFORE THE FIRST SAMPLE.
  // After this point nothing is appended to either map. A run that could grow
  // a new instruction halfway through would be a run whose stated purpose was
  // written with knowledge of its own result.
  arm(opts = {}) {
    if (this._live) return { ok: false, why: 'a run is already armed' };

    const minutes = Math.max(1, Math.min(240, +opts.minutes || 60));
    const rec = blankRecord({
      instructions: opts.instructions || [`hold ${minutes} minutes, silent, emit once`],
      strings: {
        presenter: opts.presenter || _presenter(),
        transport: opts.transport || _transport(),
        template:  opts.template  || opts.title || 'hour',
        title:     opts.title     || '',
        world:     opts.world     || '',
      },
      selections: {
        targetHz: Number.isFinite(+opts.targetHz) ? +opts.targetHz : null,
        probe:    opts.probe   || 'off',
        console:  opts.console || 'off',
        headline: opts.headline || 'frameMs',
        minutes,
      },
      manuals: opts.manuals || {},
      numbers: {
        panelHz: Number.isFinite(+opts.panelHz) ? +opts.panelHz : _panelHz(),
        ...(Number.isFinite(+opts.floor) ? { floor: +opts.floor } : {}),
      },
    });

    this._live = {
      rec,
      accs: {},
      started: Date.now(),
      ends: Date.now() + minutes * 60e3,
      samples: 0,
      timer: null,
      baked: bake(rec),
    };

    Board.show(true);
    this._paint(true);
    this._live.timer = setInterval(() => this._tick(), SAMPLE_MS);
    return { ok: true, minutes, ends: new Date(this._live.ends).toISOString() };
  },

  // → mx_run.md#tick-fn
  _tick() {
    const L = this._live;
    if (!L) return;
    const s = _sample();
    for (const [k, v] of Object.entries(s)) {
      (L.accs[k] || (L.accs[k] = _acc()), _push(L.accs[k], v));
    }
    L.samples++;
    this._paint(false);
    if (Date.now() >= L.ends) this.close('elapsed');
  },

  // → mx_run.md#paint
  // THE BOARD SHOWS THE WORK, NOT THE ANSWER. Progress and elapsed only. No
  // running mean reaches this surface, because a number on screen invites a
  // decision, and a decision taken mid-window ends the window.
  _paint(force) {
    const L = this._live;
    if (!L) return;
    const total = L.ends - L.started;
    const done = Math.min(1, (Date.now() - L.started) / total);
    const left = Math.max(0, Math.round((L.ends - Date.now()) / 1000));
    Board.set({
      title:    L.baked.title,
      subtitle: L.baked.subtitle,
      desc:     L.rec.instructions[0] || '',
      progress: done,
      foot:     `${L.samples} samples \u00b7 ${Math.floor(left / 60)}m ${left % 60}s left`,
    }, force);
  },

  // → mx_run.md#close
  // CLOSE IS THE ONLY PLACE THAT SPEAKS. It folds the accumulators into the
  // results map, banks the row in History so the NEXT run has something to be
  // better or worse than, writes the pages, and returns the bake.
  close(why = 'manual') {
    const L = this._live;
    if (!L) return { ok: false, why: 'nothing armed' };
    clearInterval(L.timer);
    this._live = null;

    const rec = L.rec;
    const key = rec.selections.headline;
    for (const [k, a] of Object.entries(L.accs)) {
      if (!a.n) continue;
      rec.numbers[k] = +a.mean.toFixed(4);
      rec.results[`${k}_sd`]  = +(_sd(a) || 0).toFixed(4);
      rec.results[`${k}_min`] = +a.min.toFixed(4);
      rec.results[`${k}_max`] = +a.max.toFixed(4);
    }
    rec.results.samples = L.samples;
    rec.results.seconds = Math.round((Date.now() - L.started) / 1000);
    rec.results.endedBy = why;
    const hk = L.accs[key];
    if (hk && hk.n > 1) rec.results.spread = +_sd(hk).toFixed(4);

    // → mx_run.md#bank
    // THE HISTORY ROW IS WRITTEN BEFORE THE PAGES. The delta on this record
    // must not see this record, so the bake runs first and the bank second.
    const b = bake(rec);
    let banked = null;
    try {
      banked = History.add({
        template: rec.strings.template,
        title:    b.title,
        section:  'measure',
        seconds:  rec.results.seconds,
        shell:    rec.strings.presenter,
        world:    Number.isFinite(rec.numbers.world) ? rec.numbers.world : null,
        floor:    Number.isFinite(rec.numbers.floor) ? rec.numbers.floor : null,
        metrics:  { ...rec.numbers, ...rec.results },
        note:     b.desc,
      });
    } catch (_) {}

    const w = Pages.write(rec);
    Board.set({
      title: b.title, subtitle: b.subtitle, desc: b.desc, progress: 1,
      foot: w.ok ? `${b.verdict} \u00b7 ${w.pages} pages \u00b7 ${w.runId}` : `NOT WRITTEN \u2014 ${w.why}`,
    }, true);

    return { ok: true, bake: b, write: w, banked, rec };
  },

  abort() {
    if (!this._live) return false;
    clearInterval(this._live.timer);
    this._live = null;
    Board.show(false);
    return true;
  },

  // → mx_run.md#status
  status() {
    const L = this._live;
    if (!L) return { running: false };
    return {
      running: true,
      title: L.baked.title,
      samples: L.samples,
      secondsLeft: Math.max(0, Math.round((L.ends - Date.now()) / 1000)),
      keys: Object.keys(L.accs),
    };
  },
};

// → mx_run.md#presenter
// THE PRESENTER IS INFERRED AND SAID TO BE INFERRED. WebView and Chrome on the
// same glass present at different rates, so a wrong guess here silently makes
// two incomparable runs look comparable — the string carries a '?' when the
// agent did not actually say.
function _presenter() {
  if (typeof navigator === 'undefined') return 'node';
  const ua = navigator.userAgent || '';
  if (/ wv\)/.test(ua) || /; wv[;)]/.test(ua)) return 'webview';
  if (/Firefox\/|FxiOS/.test(ua)) return 'gecko';
  if (/SamsungBrowser/.test(ua)) return 'samsung';
  if (/Chrome\/\d+/.test(ua)) return 'chrome';
  return 'unknown?';
}

function _transport() {
  try {
    const h = location.hostname;
    if (h === 'localhost' || h === '127.0.0.1') return `localhost:${location.port || '80'}`;
    return `${location.protocol.replace(':', '')}-${h}`;
  } catch (_) { return 'none'; }
}

function _panelHz() {
  try {
    const v = window._VsyncProbe?.debugInfo?.panelHz;
    return Number.isFinite(v) ? v : null;
  } catch (_) { return null; }
}

if (typeof window !== 'undefined') window._MxRun = Run;

export default Run;
