// → mx_pages.md#file
// @role: THE PAGES — a finished run is written to the home cache as numbered
// pages, each one capped and each one carrying its own header so that a page
// copied out alone still says what it is, when it ran, and whether it beat the
// last one. A page that needs its neighbours to be readable is not a page

import { bake } from './mx_bake.js';
import { nonFinite, shapeOf } from './mx_maps.js';

const LS_INDEX = 'gg-mx-index';
const LS_PAGE  = 'gg-mx-page:';
const LS_CAP   = 'gg-mx-cap';

// → mx_pages.md#cap
// EIGHT THOUSAND WAS A GUESS AND IS NOW A KNOB. The number was never tested
// against a real clipboard, so instead of defending it, it moved onto a slider
// where the device can answer. The default stays the guess; the bounds are the
// range inside which a page is still a page — below CAP_MIN the header eats the
// body, above CAP_MAX every destination this project has met has truncated.
export const PAGE_CAP_DEFAULT = 8000;
export const CAP_MIN = 1000;
export const CAP_MAX = 20000;
export const CAP_STEP = 500;

// → mx_pages.md#cap-clamp
// THE CLAMP IS THE ONLY WRITER OF THE STORED CAP. A slider, a console verb and
// a restored preference all arrive here, so there is one place where an
// out-of-range number becomes an in-range one and one place to read to know
// what happens when it does.
export function clampCap(n) {
  // NOT-A-NUMBER AND A SMALL NUMBER ARE DIFFERENT ANSWERS. Rounding first and
  // testing the result meant every value under half a step collapsed to zero,
  // went falsy, and came back as the default instead of the floor — so the
  // slider at its minimum would have cut pages at 8000 while reading 1000.
  const raw = parseFloat(n);
  if (!Number.isFinite(raw)) return PAGE_CAP_DEFAULT;
  const v = Math.round(raw / CAP_STEP) * CAP_STEP;
  return Math.max(CAP_MIN, Math.min(CAP_MAX, v));
}

const _readIndex = () => {
  try { return JSON.parse(localStorage.getItem(LS_INDEX) || '[]') || []; }
  catch (_) { return []; }
};
const _writeIndex = (ix) => {
  try { localStorage.setItem(LS_INDEX, JSON.stringify(ix)); return true; }
  catch (_) { return false; }
};

// → mx_pages.md#header
// THE HEADER IS REPEATED ON EVERY PAGE ON PURPOSE. It costs a few hundred
// characters per page and it buys the only property that matters when the
// paste lands somewhere else: standalone meaning.
function _header(b, i, total, cap) {
  return [
    `${b.title}`,
    `${b.subtitle}`,
    `${b.desc}`,
    `${b.stamp}`,
    `${b.verdict} \u2014 ${b.deltaText || 'no comparison'}  [${b.key}, lower wins]`,
    `page ${i + 1}/${total} \u00b7 cut at ${cap}`,
    '\u2014'.repeat(40),
    '',
  ].join('\n');
}

// → mx_pages.md#split
// SPLIT ON LINES, NEVER MID-LINE. A record cut through the middle of a number
// produces two numbers that both look real. Any single line longer than the
// budget is hard-cut and marked, because silently dropping it would be worse.
function _split(body, budget) {
  const out = [];
  let buf = '';
  for (const raw of String(body).split('\n')) {
    let line = raw;
    while (line.length > budget) {
      if (buf) { out.push(buf); buf = ''; }
      out.push(line.slice(0, budget - 2) + ' \u21b5');
      line = line.slice(budget - 2);
    }
    if (buf.length + line.length + 1 > budget) { out.push(buf); buf = ''; }
    buf += (buf ? '\n' : '') + line;
  }
  if (buf) out.push(buf);
  return out.length ? out : [''];
}

// → mx_pages.md#body
// THE BODY IS THE SIX MAPS, PRINTED IN THEIR DECLARED ORDER. No prose, no
// re-explanation of what the bake already said above it.
function _body(rec) {
  const L = [];
  const put = (name, obj) => {
    const rows = Object.entries(obj || {});
    L.push(`[${name}] ${rows.length}`);
    if (!rows.length) { L.push('  (empty)'); L.push(''); return; }
    const w = Math.max(...rows.map(([k]) => k.length));
    for (const [k, v] of rows) L.push(`  ${k.padEnd(w)}  ${typeof v === 'object' ? JSON.stringify(v) : v}`);
    L.push('');
  };
  put('numbers', rec.numbers);
  put('strings', rec.strings);
  L.push(`[instructions] ${(rec.instructions || []).length}`);
  (rec.instructions || []).forEach((s, i) => L.push(`  ${String(i + 1).padStart(2)}. ${s}`));
  if (!(rec.instructions || []).length) L.push('  (empty)');
  L.push('');
  put('results', rec.results);
  put('selections', rec.selections);
  put('manuals', rec.manuals);
  return L.join('\n');
}

export const Pages = {

  // → mx_pages.md#live-cap
  // THE LIVE CAP. Read from the home cache on every access rather than cached
  // in a field, because the slider, a console verb and a restored profile can
  // all move it and a stale copy here would cut a page at a number nothing on
  // screen was showing.
  get cap() {
    let v = NaN;
    try { v = parseInt(localStorage.getItem(LS_CAP), 10); } catch (_) {}
    return Number.isFinite(v) ? clampCap(v) : PAGE_CAP_DEFAULT;
  },

  // → mx_pages.md#setcap
  // MOVING THE CAP DOES NOT RECUT WHAT IS ALREADY WRITTEN. Existing pages keep
  // the cap they were cut at and say so in their own header, so a run that
  // truncated on paste can still be told apart from one that did not. The new
  // number applies to the next write and the return value says which.
  setCap(n) {
    const cap = clampCap(n);
    try { localStorage.setItem(LS_CAP, String(cap)); } catch (_) { return { ok: false, cap, why: 'home cache refused the write' }; }
    return { ok: true, cap, appliesTo: 'the next run written \u2014 existing pages keep their own' };
  },

  // → mx_pages.md#write
  // WRITE REFUSES BEFORE IT TRUNCATES. A record of the wrong shape, or one
  // carrying a NaN in the map the delta reads, is rejected whole and named.
  // Half a record in the cache is worse than none, because it will be compared
  // against later and nothing on the page will say it was half.
  write(rec) {
    const shape = shapeOf(rec);
    if (!shape.ok) return { ok: false, why: `record missing maps: ${shape.miss.join(', ')}` };
    const bad = nonFinite(rec);
    if (bad.length) return { ok: false, why: `non-finite numbers: ${bad.join(', ')}` };

    const b = bake(rec);
    const body = _body(rec);
    const cap = this.cap;

    // The header is counted against the cap, not added on top of it, so a
    // page never exceeds the cap no matter how long the title ran. The probe
    // is measured at the widest page number this run will print, because
    // 'page 9/12' is wider than 'page 1/1' and the last page is the one that
    // would have overflowed.
    const probe = _header(b, 999, 999, cap).length + 8;
    const chunks = _split(body, Math.max(200, cap - probe));
    const total = chunks.length;
    const runId = `${rec.at.toString(36)}-${rec.ord}`;

    const written = [];
    for (let i = 0; i < total; i++) {
      const text = _header(b, i, total, cap) + chunks[i];
      try { localStorage.setItem(LS_PAGE + runId + ':' + i, text); written.push(i); }
      catch (_) {
        return { ok: false, why: `home cache full at page ${i + 1}/${total} \u2014 run 'mx prune'`, runId, written, cap };
      }
    }

    const ix = _readIndex();
    ix.unshift({
      runId, at: rec.at, ord: rec.ord, version: rec.version,
      title: b.title, subtitle: b.subtitle, desc: b.desc, stamp: b.stamp,
      verdict: b.verdict, delta: b.delta, key: b.key, pages: total, cap,
      chars: written.reduce((a, i2) => a + (localStorage.getItem(LS_PAGE + runId + ':' + i2) || '').length, 0),
    });
    _writeIndex(ix);
    return { ok: true, runId, pages: total, cap, bake: b };
  },

  // → mx_pages.md#index
  index() { return _readIndex(); },

  page(runId, i = 0) {
    try { return localStorage.getItem(LS_PAGE + runId + ':' + i); } catch (_) { return null; }
  },

  // → mx_pages.md#all
  // EVERY PAGE OF ONE RUN, JOINED. Offered for the case where the destination
  // has no length limit — and deliberately NOT the default, because the whole
  // reason for pages is that the default destination did.
  all(runId) {
    const e = _readIndex().find(r => r.runId === runId);
    if (!e) return null;
    const out = [];
    for (let i = 0; i < e.pages; i++) out.push(this.page(runId, i));
    return out.join('\n\n');
  },

  drop(runId) {
    const e = _readIndex().find(r => r.runId === runId);
    if (!e) return false;
    for (let i = 0; i < e.pages; i++) { try { localStorage.removeItem(LS_PAGE + runId + ':' + i); } catch (_) {} }
    _writeIndex(_readIndex().filter(r => r.runId !== runId));
    return true;
  },

  // → mx_pages.md#prune
  // KEEP THE NEWEST N RUNS. Dropped runs are gone from the cache, not
  // summarised into it — an archive is a file on disk, and pretending the
  // cache is one is how a measurement gets lost while looking present.
  prune(keep = 12) {
    const ix = _readIndex();
    const kill = ix.slice(keep);
    for (const r of kill) this.drop(r.runId);
    return { dropped: kill.length, kept: Math.min(keep, ix.length) };
  },

  get stats() {
    const ix = _readIndex();
    return {
      runs: ix.length,
      pages: ix.reduce((a, r) => a + (r.pages || 0), 0),
      kb: Math.round(ix.reduce((a, r) => a + (r.chars || 0), 0) / 1024),
      cap: this.cap,
      cutAt: [...new Set(ix.map(r => r.cap).filter(Boolean))].sort((a, b) => a - b),
    };
  },
};

if (typeof window !== 'undefined') window._MxPages = Pages;

export default Pages;
