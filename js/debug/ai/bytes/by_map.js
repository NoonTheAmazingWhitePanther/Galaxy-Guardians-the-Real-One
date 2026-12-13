// → by_map.md#file
// @role: THE BYTE MAP — the legend a K1 or D1 string needs to be read by anything that is not this build. Emitted once per fingerprint, owned by Noon, and self-measuring so its cost is a device figure and never desk arithmetic

import { KnobList } from '../../../ui/maps/ma_knob-list.js';
import { knobFingerprint, checksum } from './by_codec.js';
import { VERSION, VERSION_ORDINAL } from '../../../core/co_version.js';
import { Pages } from '../../measure/mx_pages.js';

// → by_map.md#why
// WHAT THIS FIXES. by_codec encodes a knob by its POSITION in the catalogue.
// That is small, and it is unreadable anywhere else. `K1.4f.a3c1.2=1388.9b2e`
// carries a real measurement and there is no way on earth to know that index 2
// is physicsTimeScale unless you are holding this exact build.
//
// So every export that carries an index-coded string is, off-device, a number
// with no name on it. The map is the missing half. Emit it once, keep it, and
// every K1 and D1 ever made under that fingerprint becomes readable — including
// the ones already in the archive.
//
// ONE MAP PER FINGERPRINT, NOT ONE PER EXPORT. The fingerprint already exists
// and already refuses foreign strings (by_codec). Reusing it here means the map
// is emitted when the catalogue CHANGES and at no other time, which is the only
// cadence that keeps it under a clipboard.

// → by_map.md#no-defaults
// THE HOLE, NAMED RATHER THAN FILLED. A sparse K1 carries only manual knobs, so
// the obvious next move is to put every knob's DEFAULT in the map and let a
// reader reconstruct the rest. There is no such number.
//
// ManualOverrides.get(key, autoValue) returns the AUTO value when a knob is not
// manual, and the auto value is whatever the governor computed at that instant.
// It is not a constant, it is not stored, and it changes across the run. A map
// column labelled "default" would therefore be a plausible number that was never
// true — the exact failure by_codec's fingerprint refusal exists to prevent.
//
// So the map carries RANGE, STEP and MODE instead. Those say what a value MEANS
// and who was allowed to set it. What the 153 unset knobs were doing during the
// run is not recoverable from a K1 string, and the map says so out loud.

const HEAD = 'BYTEMAP1';

const _spec = (s) => {
  if (!s || typeof s !== 'object') return '\u2014';
  const { mode, min, max, step, steps } = s;
  if (Array.isArray(steps) && steps.length) return `${mode || 'add'}[${steps.join(' ')}]`;
  if (Number.isFinite(min) && Number.isFinite(max)) {
    return `${mode || '?'} ${min}..${max}${Number.isFinite(step) ? '/' + step : ''}`;
  }
  return mode || '\u2014';
};

// A tab is the separator because a knob NAME contains spaces and a panel title
// contains spaces, and a space-separated map is a map that mis-parses on the
// third row. Tabs survive a clipboard; they do not survive a re-wrap, which is
// what the checksum is for.
const TAB = '\t';

export const byteMap = {

  // → by_map.md#build
  _mapBuild() {
    const cat = (() => { try { return KnobList.list() || []; } catch (_) { return []; } })();
    const { n, fp } = knobFingerprint();

    if (!cat.length) {
      return { error:
        'the knob catalogue is EMPTY. KnobList harvests from the panel JSON at ' +
        'boot, so this is a map built before the panels loaded, or off a shell ' +
        'that could not fetch them. A map of zero knobs would decode every ' +
        'string as a mismatch. Load the panels and run it again.' };
    }

    const rows = cat.map((k, i) =>
      [i, k.key, k.name || k.key, k.panel || '\u2014', _spec(k.spec)].join(TAB));

    const body = rows.join('\n');
    const sum = checksum(body);

    // → by_map.md#preamble
    // THE PREAMBLE IS PROSE ON PURPOSE, AND IT IS THE ONLY PROSE HERE. Everything
    // by_codec emits is deliberately not prose, because prose is what failed. But
    // this artifact is read by something that is NOT this build and has no other
    // way to learn the grammar. Four lines of instruction is cheaper than a
    // reader guessing the column order.
    const pre = [
      `${HEAD}${TAB}${VERSION}${TAB}${VERSION_ORDINAL}${TAB}n=${n}${TAB}fp=${fp}${TAB}${new Date().toISOString()}`,
      `# The legend for K1 and D1 strings carrying fingerprint ${fp}.`,
      `# K1 and D1 encode a knob by INDEX. Column 1 below is that index.`,
      `# Columns, tab separated: index  key  name  panel  range`,
      `# Values in K1/D1 are radix-36 integers = the real value x 10000.`,
      `# K1 is SPARSE: only knobs set BY HAND appear. An absent knob was under`,
      `#   governor control and its value is NOT recoverable from the string —`,
      `#   it was computed per frame and never stored. Do not infer a default.`,
      `# A string whose fp is not ${fp} must be REFUSED, not decoded.`,
      `# sum=${sum}`,
      '',
    ].join('\n');

    const text = pre + body + '\n';
    return { text, n, fp, sum, rows: rows.length, bytes: text.length };
  },

  // → by_map.md#cmd
  //   bytes map          print it, and report its own cost against the page cap
  //   bytes map own      arm it for → CLAUDE, which is how Noon comes to own it
  _mapCmd(sub) {
    const m = this._mapBuild();
    if (m.error) return this._say(`BYTE MAP not built \u2014 ${m.error}`, 'bad');

    // → by_map.md#self-measure
    // IT MEASURES ITSELF. The size of this map depends on how many knobs the
    // panels declare and how long their names are, and neither of those is
    // knowable from a desk. So the artifact reports its own byte count and its
    // own page count, on the device, every time it is built. Nothing here is
    // estimated.
    const cap = Pages.cap;
    const pages = Math.ceil(m.bytes / cap);

    if (sub === 'own') {
      this._arm('bytemap', {
        name: `gg-bytemap-${m.fp}.txt`,
        text: m.text,
        why: `${m.rows} knobs \u00b7 fp ${m.fp}`,
      });
      return this._say(
        `\u2192 CLAUDE armed \u00b7 BYTE MAP fp ${m.fp} \u00b7 ${m.rows} knobs \u00b7 ` +
        `${(m.bytes / 1024).toFixed(1)}kB \u00b7 ${pages} page(s) at cap ${cap}\n` +
        `  Keep this file. Every K1 and D1 with fp ${m.fp} is readable while you hold it.`,
        'good');
    }

    const L = [
      `fingerprint  ${m.fp}      ${m.n} knobs`,
      `size         ${m.bytes} B  \u00b7  ${pages} page(s) at cap ${cap}`,
      `checksum     ${m.sum}`,
      '',
      'This is the legend, not a measurement. It says what index 7 IS. Without',
      'it, every K1 and D1 this build ever emitted is a number with no name on',
      'it, anywhere that is not this device.',
      '',
      `\`bytes map own\` arms it for \u2192 CLAUDE. Emit it ONCE per fingerprint:`,
      `it changes when the knob table changes, and by_codec already refuses a`,
      `string whose fingerprint does not match, so a stale map cannot mis-read`,
      `a new string \u2014 it declines to read it at all.`,
      '',
      m.text,
    ];
    return this._report(`BYTE MAP \u00b7 fp ${m.fp}`, L.join('\n'));
  },
};

export default byteMap;
