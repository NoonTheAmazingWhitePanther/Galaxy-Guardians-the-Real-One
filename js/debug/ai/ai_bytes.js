// → ai_bytes.md#file
// @role: BYTES — the whole session as three short strings, small enough for a phone clipboard

import { encodeKnobs, decodeKnobs, encodeTests, decodeTests, encodeDelta, knobFingerprint } from './bytes/by_codec.js';
import { byteMap } from './bytes/by_map.js';
import { TEMPLATES } from '../maps/ma_ai-templates.js';

// ru_11: these key persisted data. Renaming either silently orphans a session's
// baseline and its whole test ledger, with no error and every gate green.
const LS_BASE   = 'gg-bytes-baseline';
const LS_LEDGER = 'gg-bytes-ledger';

// → ai_bytes.md#tracked
// THE TESTS THAT ARE ALWAYS OWED. Listed here so a test that has never run
// reports as NEVER RUN rather than as nothing at all. `hello knobs` was first on
// the device list for nine artifacts and its absence was invisible every time,
// because an absence looks exactly like a list nobody wrote.
/* → ai_bytes.md#tracked
 * TWO LISTS OF "WHAT TESTS EXIST", AND THEY DID NOT OVERLAP AT ALL.
 *
 * TRACKED held seven OP names. The template book held fifteen tp-* ids. Zero
 * names in common, no producer relating them, and `_bytesMark` — the only
 * writer of this ledger — HAD NO CALLERS. So every tracked thing reported
 * NEVER RUN forever, including after it ran, and the T1 string that exists to
 * say "this was checked" said nothing for either list.
 *
 * The two are not rivals. An OP is a verb the console runs; a tp-* is a test
 * with needs and eye questions. Both are things that can have been run, so the
 * ledger takes both — but the template half is DERIVED from the book rather
 * than copied, because a copied list is the second producer that made this
 * fault (ru_08). Add a template and it appears here; nothing to remember.
 *
 * The seven ops stay declared, because nothing generates them. */
const OPS = ['hello-knobs', 'grow-idle', 'grow-80p', 'grow-quality', 'prime', 'floor', 'clip'];
// → ai_bytes.md#export-tracked
// EXPORTED SO THE SPLIT PANEL REUSES IT RATHER THAN RE-DERIVING IT. A second
// copy of "which tests are tracked" — even a correct one on the day it is
// written — is the exact two-producer shape ru_08 exists to name (this file's
// own header tells that story about TRACKED itself).
export const tracked = () => {
  const ids = [];
  try { for (const t of (TEMPLATES || [])) if (t?.id) ids.push(t.id); } catch (_) {}
  return [...OPS, ...ids];
};

export const bytes = {

  ...byteMap,

  _bytesLedger() {
    try { return JSON.parse(localStorage.getItem(LS_LEDGER) || '{}'); } catch (_) { return {}; }
  },

  // → ai_bytes.md#mark
  // Called by a test when it finishes. flag: 1 clean, 2 held short, 3 failed.
  _bytesMark(name, flag = 1) {
    const l = this._bytesLedger();
    l[name] = { at: Date.now(), flag };
    try { localStorage.setItem(LS_LEDGER, JSON.stringify(l)); } catch (_) {}
  },

  // → ai_bytes.md#cmd-bytes
  //   bytes            the three strings, ready to copy
  //   bytes base       store the current state as the delta baseline
  //   bytes read <str> decode a string, here or from anywhere
  cmd_bytes(a) {
    const sub = (a[0] || '').toLowerCase();

    // → ai_bytes.md#map
    // THE LEGEND, AND THE ONLY PART OF AN EXPORT THAT IS NOT SELF-DESCRIBING.
    // T1 carries test names literally and a history row is JSON; both read fine
    // off-device. K1 and D1 carry INDICES and read as nothing at all.
    if (sub === 'map') return this._mapCmd((a[1] || '').toLowerCase());

    if (sub === 'read') {
      const s = a.slice(1).join(' ').trim();
      if (!s) return this._say('bytes read <string>', 'bad');
      return this._report('BYTES · READ', this._bytesRead(s));
    }

    if (sub === 'base') {
      const k = encodeKnobs();
      try { localStorage.setItem(LS_BASE, k); } catch (_) {}
      return this._say(`baseline stored — ${k.length} chars. \`bytes\` now reports a delta against it.`, 'good');
    }

    const K = encodeKnobs();
    const led = this._bytesLedger();
    for (const t of tracked()) if (!led[t]) led[t] = null;
    const T = encodeTests(led);

    let base = null;
    try { base = localStorage.getItem(LS_BASE); } catch (_) {}
    const D = base ? encodeDelta(base) : null;

    const fp = knobFingerprint();
    const never = tracked().filter(t => !led[t]);

    const L = [
      `knob table: ${fp.n} knobs, fingerprint ${fp.fp}`,
      '',
      'K1 — what is set right now',
      K,
      '',
      'T1 — when each test last ran',
      T,
      '',
    ];
    if (D) { L.push('D1 — what moved since the baseline', D, ''); }
    else   { L.push('D1 — no baseline stored. `bytes base` sets one.', ''); }

    if (never.length) {
      L.push(`${never.length} TRACKED TEST(S) HAVE NEVER RUN: ${never.join(', ')}`);
      L.push('That is carried as a 0 in T1, not as an omission — an omission would');
      L.push('read the same as a list nobody wrote.');
      L.push('');
    }
    L.push('Paste any of these back with `bytes read <string>`.');
    L.push('They carry a knob-table fingerprint: a string from a different build');
    L.push('is REFUSED, not decoded into plausible numbers on the wrong knobs.');
    L.push('');
    L.push(`K1 and D1 are INDEX-CODED and unreadable off this build. \`bytes map own\``);
    L.push(`emits the legend for fingerprint ${fp.fp} once. Hold it and the whole`);
    L.push('archive under that fingerprint stays readable.');
    return this._report('BYTES', L.join('\n'));
  },

  // → ai_bytes.md#read
  _bytesRead(s) {
    const head = s.slice(0, 2).toUpperCase();
    if (head === 'K1') {
      const r = decodeKnobs(s);
      if (r.error) return `CANNOT READ\n\n  ${r.error}`;
      if (!r.knobs.length) return `${r.n} knobs, fingerprint ${r.fp}.\n\nNOTHING IS SET. Every knob is at its code default —\nthe state a benchmark has to start from.`;
      return [`${r.knobs.length} knob(s) set, out of ${r.n}:`, '',
              ...r.knobs.map(k => '  ' + k.key.padEnd(28) + k.value)].join('\n');
    }
    if (head === 'T1') {
      const r = decodeTests(s);
      if (r.error) return `CANNOT READ\n\n  ${r.error}`;
      return r.tests.map(t => '  ' + t.name.padEnd(16) +
        (t.ran ? `${t.minutesAgo} min ago · ${t.flag}` : 'NEVER RUN')).join('\n');
    }
    if (head === 'D1') return 'D1 decoding needs the baseline it was made against. Read its K1 instead.';
    return 'unknown string — expected K1, T1 or D1';
  },
};
