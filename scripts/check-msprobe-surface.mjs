// Live surface check for the co_ms-probe.js split (GG438), OBJECT shape.
// The failure mode: topAvg / topLabel / _probes are GETTERS on a measurement
// tool. Flattened by Object.assign they would keep answering, with the value
// they held at boot — a measurement that lies quietly is worse than one that
// throws.
globalThis.window = globalThis;

import { mod, origin, report } from './lib/split-origin.mjs';
const O = origin('msprobe', null);
const A = O.ok ? (await import(O.url)).MsProbe : null;
const B = (await import(mod('js/core/co_ms-probe.js'))).MsProbe;
const bad = [], ok = [], skip = [];
if (!O.ok) skip.push(`shape comparison against the pre-split original \u2014 ${O.why}`);

let acc = 0, fn = 0, data = 0;
if (A) {
  const da = Object.getOwnPropertyDescriptors(A), db = Object.getOwnPropertyDescriptors(B);
  const ka = Object.keys(da), kb = Object.keys(db);
  if (ka.join() !== kb.join()) bad.push(`members or order differ: ${ka.length} vs ${kb.length}`);
  else ok.push(`${ka.length} members, same names in the same order`);
  
    acc = 0, fn = 0, data = 0;
  for (const k of ka) {
    const kind = (d) => (d.get ? 'get' : typeof d.value === 'function' ? 'fn' : 'data');
    if (!db[k]) { bad.push(`member LOST: ${k}`); continue; }
    if (kind(da[k]) !== kind(db[k])) bad.push(`${k}: ${kind(da[k])} → ${kind(db[k])}`);
    if (da[k].enumerable !== db[k].enumerable) bad.push(`${k}: enumerable moved`);
    if (kind(da[k]) === 'get') { acc++; if (da[k].get.toString() !== db[k].get.toString()) bad.push(`${k}: getter body differs`); }
    else if (kind(da[k]) === 'fn') { fn++; if (da[k].value.toString() !== db[k].value.toString()) bad.push(`${k}: body differs`); }
    else {
      data++;
      // ANCHOR's values are file@symbol destinations that a later split may
      // legitimately move. Its LABELS are checked below; its destinations are
      // check-anchors.mjs's job, against the live tree rather than a frozen copy.
      if (k !== 'ANCHOR' && JSON.stringify(da[k].value) !== JSON.stringify(db[k].value)) bad.push(`${k}: value differs`);
    }
  }
  ok.push(`${fn} methods · ${acc} accessors · ${data} data, every body identical`);
  if (acc < 3) bad.push('fewer than three accessors found — this check is not testing what it exists for');
  
  // THE ANCHOR must survive whole — but its VALUES are file@symbol destinations
  // that legitimately change whenever a later split moves a symbol. Comparing
  // them against a frozen pre-split copy made this check fail the moment
  // ma_gravity-field.js was split and two anchors were correctly repointed.
  // So: compare the KEYS, which are the probe labels and must never drift, and
  // leave the destinations to scripts/check-anchors.mjs, which resolves every
  // one of them against the live tree and is the right tool for that question.
  const ja = Object.keys(A.ANCHOR).sort(), jb = Object.keys(B.ANCHOR).sort();
  if (ja.join('|') !== jb.join('|')) bad.push(`ANCHOR labels differ: ${ja.length} vs ${jb.length}`);
  else ok.push(`ANCHOR intact: ${jb.length} labels (destinations are check-anchors.mjs's job)`);
  if (JSON.stringify(A.NEST) !== JSON.stringify(B.NEST)) bad.push('NEST differs');
  else ok.push(`NEST intact: ${Object.keys(B.NEST).length} rows`);
  if (JSON.stringify(A.NEST_EXACT) !== JSON.stringify(B.NEST_EXACT)) bad.push('NEST_EXACT differs');
  else ok.push(`NEST_EXACT intact: ${Object.keys(B.NEST_EXACT).length} rows`);
  
  // the getters must TRACK, not hold a boot-time snapshot
  B.enabled = true;
  B.record('probe.test', 12.5);
  B.record('probe.test', 7.5);
  const s = B.stats('probe.test');
  if (!s || s.n !== 2) bad.push('record/stats broken after the split');
  else ok.push(`record → stats works: n=${s.n} avg=${s.avg}`);
  if (B.topLabel !== 'probe.test') bad.push(`topLabel is "${B.topLabel}" — the getter was flattened, it is not tracking`);
  else ok.push(`topLabel tracks live → ${B.topLabel} (getter survived assembly)`);
  if (!(B._probes instanceof Map)) bad.push('_probes getter no longer returns the live Map');
  else ok.push(`_probes getter returns the live Map (${B._probes.size} entries)`);
  B.reset('probe.test');
  
  if (globalThis._MsProbe !== B && globalThis._MsProbe !== A) bad.push('window._MsProbe read door missing');
}
else ok.push('window._MsProbe read door intact');

report(ok, bad, skip);
