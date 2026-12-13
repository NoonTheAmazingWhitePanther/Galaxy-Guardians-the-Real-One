// → by_codec.md#file
// @role: THE BYTE CODEC — a whole session's state as one short string that survives a copy-paste box.
// Part of bytes

import { ManualOverrides } from '../../../core/co_governor.js';
import { KnobList } from '../../../ui/maps/ma_knob-list.js';

// → by_codec.md#why
// THE PROBLEM THIS SOLVES. A device run produced a result and the report that
// reached the other end was the word "fine". The full report is hundreds of
// lines, it does not survive a phone clipboard, and pasting it costs tokens
// nobody wants to spend. So the result becomes a string short enough to type by
// hand if it came to that.
//
// EVERY FIELD IS A MEASUREMENT OR A TIMESTAMP. Nothing here is prose, because
// prose is the thing that failed.

const RDX = 36;
const b36 = (n) => Math.round(n).toString(RDX);
const p36 = (s) => parseInt(s, RDX);

// → by_codec.md#fingerprint
// AN INDEX IS AN ADDRESS, ru_11, AND THIS IS WHERE IT BITES HARDEST.
//
// Encoding a knob by its position in the catalogue is small and fast and wrong.
// Add one knob anywhere but the end and every position after it shifts by one.
// Every string emitted before that day then decodes to the WRONG KNOBS — not to
// an error, to plausible numbers attached to the wrong names, which is the worst
// failure a measurement record can have.
//
// So every string carries a fingerprint of the catalogue that produced it: the
// count, and a hash over the ordered key names. A decoder whose catalogue
// disagrees REFUSES rather than guessing. A refusal costs a re-run. A silent
// mis-decode costs the trust in every number in the archive.
export function knobFingerprint() {
  let cat = [];
  try { cat = KnobList.list() || []; } catch (_) { return { n: 0, fp: '0000' }; }
  let h = 2166136261 >>> 0;
  for (const k of cat) {
    for (let i = 0; i < k.key.length; i++) {
      h ^= k.key.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    h ^= 0x2c; h = Math.imul(h, 16777619) >>> 0;
  }
  return { n: cat.length, fp: (h >>> 0).toString(RDX).slice(-4).padStart(4, '0') };
}

// → by_codec.md#encode-knobs
// K1 — WHAT IS SET RIGHT NOW.
//
//   K1.<n>.<fp>.<i>=<v>,<i>=<v>,….<sum>
//
// SPARSE ON PURPOSE. Only knobs where isManual is true are carried, because a
// knob at its default is not a decision anybody made and 182 defaults would bury
// the six that were. An empty payload is a real and useful answer: it says the
// machine is at code defaults, which is precisely what `hello knobs` exists to
// establish before any other number is believed.
export function encodeKnobs() {
  const { n, fp } = knobFingerprint();
  let cat = [];
  try { cat = KnobList.list() || []; } catch (_) {}
  const parts = [];
  for (let i = 0; i < cat.length; i++) {
    const key = cat[i].key;
    let man = false, val = null;
    // → by_codec.md#base
    // BASE, NOT GAINED. get() now multiplies by any master standing over this
    // knob (gv_gain.md). Encoding the gained number would put a value nobody
    // ever set into K1, and decoding it on a build whose masters sit elsewhere
    // restores it as if it were a hand-set knob — a plausible wrong number on
    // the right knob, which is the one failure this codec's fingerprint
    // refusal was written to make impossible.
    try { man = ManualOverrides.isManual(key); val = ManualOverrides.base(key, null); } catch (_) {}
    if (!man || !Number.isFinite(val)) continue;
    // Four decimals then integer, so a float survives a radix-36 round trip
    // without carrying an exponent. Values outside +/-2^31 are not knobs.
    parts.push(`${b36(i)}=${b36(val * 10000)}`);
  }
  const body = parts.join(',');
  return `K1.${b36(n)}.${fp}.${body}.${checksum(body)}`;
}

export function decodeKnobs(str) {
  const m = /^K1\.([0-9a-z]+)\.([0-9a-z]{4})\.(.*)\.([0-9a-z]+)$/.exec(String(str).trim());
  if (!m) return { error: 'not a K1 string' };
  const [, nR, fp, body, sum] = m;
  if (checksum(body) !== sum) return { error: 'checksum failed — the string was truncated or edited in transit' };

  const mine = knobFingerprint();
  const n = p36(nR);
  // THE REFUSAL. Named loudly, with both numbers, because the person reading it
  // needs to know their archive is not corrupt — it is from a different build.
  if (n !== mine.n || fp !== mine.fp) {
    return {
      error: `knob table mismatch: string was made with ${n} knobs (fp ${fp}), this build has ${mine.n} (fp ${mine.fp}). ` +
             `Indices would decode to the wrong knobs. Re-run on this build.`,
      foreign: true, theirs: { n, fp }, mine,
    };
  }

  let cat = [];
  try { cat = KnobList.list() || []; } catch (_) {}
  const out = [];
  for (const p of body ? body.split(',') : []) {
    const [iR, vR] = p.split('=');
    const i = p36(iR);
    if (!cat[i]) return { error: `index ${i} is past the end of the knob table` };
    out.push({ key: cat[i].key, value: p36(vR) / 10000 });
  }
  return { knobs: out, n, fp };
}

// → by_codec.md#encode-tests
// T1 — WHEN EACH TEST LAST RAN, AND WHETHER IT RAN AT ALL.
//
//   T1.<name>:<minutesAgo>:<flag>,….<sum>
//
// flag: 0 never · 1 clean · 2 held short · 3 failed
//
// NEVER-RUN IS A VALUE, NOT AN ABSENCE. A test omitted because it never ran
// reads identically to a test nobody thought to list. `hello knobs` sat at the
// top of the device list for nine artifacts and its absence was invisible every
// single time. 0 makes it loud.
export function encodeTests(ledger) {
  const now = Date.now();
  const parts = [];
  for (const [name, rec] of Object.entries(ledger || {})) {
    const mins = rec?.at ? Math.max(0, Math.round((now - rec.at) / 60000)) : 0;
    const flag = rec?.at ? (rec.flag ?? 1) : 0;
    parts.push(`${name}:${b36(mins)}:${flag}`);
  }
  const body = parts.join(',');
  return `T1.${body}.${checksum(body)}`;
}

export function decodeTests(str) {
  const m = /^T1\.(.*)\.([0-9a-z]+)$/.exec(String(str).trim());
  if (!m) return { error: 'not a T1 string' };
  if (checksum(m[1]) !== m[2]) return { error: 'checksum failed' };
  const FLAG = ['NEVER RUN', 'clean', 'held short', 'FAILED'];
  return {
    tests: (m[1] ? m[1].split(',') : []).map(p => {
      const [name, minsR, f] = p.split(':');
      return { name, minutesAgo: p36(minsR), flag: FLAG[+f] ?? '?', ran: +f !== 0 };
    }),
  };
}

// → by_codec.md#encode-delta
// D1 — WHAT MOVED SINCE THE LAST STRING.
//
//   D1.<fp>.<i>+<delta>,<i>-<delta>,….<sum>
//
// The delta is the finding. A full state answers "where are we"; a delta answers
// "what did that change", and the second question is the one a session actually
// asks. Carries the same fingerprint and the same refusal.
export function encodeDelta(prevStr) {
  const prev = decodeKnobs(prevStr);
  if (prev.error) return `D1.ERR.${prev.error}`;
  const nowStr = encodeKnobs();
  const now = decodeKnobs(nowStr);
  const pm = new Map(prev.knobs.map(k => [k.key, k.value]));
  const nm = new Map(now.knobs.map(k => [k.key, k.value]));
  let cat = []; try { cat = KnobList.list() || []; } catch (_) {}
  const idx = new Map(cat.map((k, i) => [k.key, i]));

  const parts = [];
  for (const key of new Set([...pm.keys(), ...nm.keys()])) {
    const a = pm.get(key), b = nm.get(key);
    if (a === b) continue;
    // A knob RELEASED to default is not a change to zero — it is a different
    // kind of event and it gets its own mark, or a reset reads as a value.
    if (b === undefined) { parts.push(`${b36(idx.get(key))}~`); continue; }
    if (a === undefined) { parts.push(`${b36(idx.get(key))}!${b36(b * 10000)}`); continue; }
    const d = b - a;
    parts.push(`${b36(idx.get(key))}${d >= 0 ? '+' : '-'}${b36(Math.abs(d) * 10000)}`);
  }
  const body = parts.join(',');
  return `D1.${knobFingerprint().fp}.${body}.${checksum(body)}`;
}

// → by_codec.md#checksum
// FOUR CHARACTERS. Not security — transit. A phone clipboard, a chat box and a
// line-wrapping terminal all truncate, and a truncated K1 string decodes into
// fewer knobs without complaining. This makes that loud.
function checksum(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return (h >>> 0).toString(RDX).slice(-4).padStart(4, '0');
}

export { checksum };
