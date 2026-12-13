// → ai_clip.md#file
// @role: the `clip` verb — D.3. Measures what a copy survives, in AUTO or ASSISTED, and writes the answer into the page cap. A part of AiConsole, assembled by the barrel

import { ClipProbe } from '../checks/ck_clip-probe.js';
// → ai_clip.md#cap
// `Pages`, NOT a store I invented. The first version of this line imported
// `MeasureStore`, which mx_pages.js has never exported — the module throws at
// PARSE time, so the AI console barrel never assembles and the whole app dies at
// boot with a SyntaxError. Found on the device, on the first run, by Noon.
//
// WHY NO GATE CAUGHT IT: check-clip-probe imports ck_clip-probe.js (which is
// pure) and reads ai_clip.js AS TEXT. Text cannot fail an import. Every gate was
// green on a file that could not be loaded. ru_06 exactly — the check shared the
// blind spot, because it never executed the thing it was checking.
//
// Pages.cap is a live getter reading localStorage on every access, and
// Pages.setCap is the one writer. Two producers for the cap would have been
// ru_08 as well.
import { Pages, clampCap, CAP_MIN, CAP_MAX } from '../measure/mx_pages.js';
import { _pad } from './ai_util.js';

let _pending = null;   // an assisted run waiting for the paste

export const clip = {

  cmd_clip(a = []) {
    const sub = String(a[0] || '').toLowerCase();
    if (sub === 'caps')   return this._clipCaps();
    if (sub === 'assist') return this._clipAssist();
    if (sub === 'apply')  return this._clipApply(a[1]);
    if (sub === 'set')    return this._clipSet(a[1]);
    return this._clipAuto();
  },

  _clipCaps() {
    const c = ClipProbe.clipCaps();
    const L = [
      `  writeText   ${c.write  ? 'yes' : 'NO'}`,
      `  readText    ${c.read   ? 'yes' : 'NO'}   \u2190 AUTO needs this`,
      `  execCommand ${c.exec   ? 'yes' : 'NO'}`,
      `  secure ctx  ${c.secure ? 'yes' : 'NO'}`,
      '',
      `  MODE: ${c.mode.toUpperCase()}`,
      '',
      '  ' + ClipProbe.BLINDSPOT,
    ];
    this._report('CLIP CAPS', L.join('\n'));
  },

  // → ai_clip.md#auto
  async _clipAuto() {
    const c = ClipProbe.clipCaps();
    if (c.mode !== 'auto') {
      this._say('readText() is not available here \u2014 AUTO cannot run.', 'bad');
      this._say('`clip assist` measures the WHOLE chain instead, and is the better number.', 'good');
      return;
    }
    this._say('CLIP AUTO \u2014 walking the ladder, ~10s. Do not touch the clipboard.', 'good');

    const send    = (t) => navigator.clipboard.writeText(t);
    const receive = ()  => navigator.clipboard.readText();

    const r = await ClipProbe.runLadder(send, receive, (row) => {
      this._say(`  ${_pad(String(row.size), 7)}${row.clean === ClipProbe.RUNS ? 'clean' : `CUT at ${row.cuts[0] ?? '?'}`}${row.stable ? '' : '  UNSTABLE'}`);
    });
    this._clipReport(r);
  },

  // → ai_clip.md#assist
  // ONE PASTE, AND IT MEASURES THE ONE THING AUTO CANNOT SEE. The payload is put
  // on the clipboard at the largest rung; the user pastes it into the REAL
  // destination and then back here. Where it broke is read off the markers, so a
  // single paste locates the cut exactly rather than bracketing it.
  async _clipAssist() {
    const size = ClipProbe.LADDER[ClipProbe.LADDER.length - 1];
    const sent = ClipProbe.makePayload(size);
    _pending = sent;
    try { await navigator.clipboard.writeText(sent); }
    catch (_) {
      this._say('could not put the payload on the clipboard \u2014 copy the block below by hand', 'bad');
      this._report('CLIP PAYLOAD', sent);
    }
    const L = [
      `  ${size} characters are on the clipboard, marked every ${ClipProbe.BLOCK}.`,
      '',
      '  1. Paste it into the place you actually send pages to.',
      '  2. Select ALL of what landed there and copy it back.',
      '  3. Run:  clip apply',
      '',
      '  This measures the WHOLE chain \u2014 textarea, WebView, Android IPC, AND the',
      '  destination app. AUTO cannot see that last one, which is the most likely',
      '  place a page is being cut.',
    ];
    this._report('CLIP ASSIST \u2014 one paste', L.join('\n'));
  },

  async _clipApply(arg) {
    if (!_pending) return this._say('run `clip assist` first \u2014 there is no payload to compare against', 'bad');
    let got = arg;
    if (got == null) {
      try { got = await navigator.clipboard.readText(); }
      catch (_) { return this._say('cannot read the clipboard \u2014 paste the text as: clip apply <text>', 'bad'); }
    }
    const r = ClipProbe.readPayload(_pending, String(got));
    if (!r.ok) return this._say(r.why, 'bad');
    if (r.exact) {
      this._say(`\u2713 all ${r.sent} characters survived the whole chain. The 8000 cap is far too low.`, 'good');
      return;
    }
    const L = [
      `  sent      ${r.sent}`,
      `  came back ${r.got}`,
      `  CUT AT    ${r.cut}    \u2190 exact, from the markers`,
      r.altered ? '  ALTERED \u2014 a marker moved. Something REWROTE the text, which no' : '',
      r.altered ? '            length cap does. Whitespace collapsing is the usual cause.' : '',
      '',
      `  suggested cap  ${Math.floor(r.cut * 0.9 / ClipProbe.BLOCK) * ClipProbe.BLOCK}   (90% \u2014 headers and timestamps need room)`,
      '',
      '  MEASURED THROUGH THE REAL DESTINATION. This number is worth more than',
      '  anything AUTO produces.',
    ].filter(Boolean);
    this._report('CLIP ASSIST \u2014 result', L.join('\n'));
  },

  // → ai_clip.md#set
  // WRITING THE MEASURED CAP, THROUGH THE ONE WRITER. Clamped by mx_pages' own
  // bounds rather than by a second copy of them here (ru_08). If a measured
  // boundary lands outside CAP_MIN..CAP_MAX that is a finding worth seeing, not
  // a number to quietly squash.
  _clipSet(v) {
    const n = parseInt(v, 10);
    if (!Number.isFinite(n)) return this._say(`page cap is ${Pages.cap} \u2014 use: clip set <n>`, 'bad');
    if (n < CAP_MIN || n > CAP_MAX) {
      this._say(`${n} is outside CAP_MIN..CAP_MAX (${CAP_MIN}\u2013${CAP_MAX}).`, 'bad');
      this._say(`It will be clamped to ${clampCap(n)}. If the measurement really was ${n}, the BOUNDS are wrong, not the measurement.`, 'bad');
    }
    const r = Pages.setCap(n);
    return this._say(r.ok ? `page cap \u2192 ${r.cap} \u00b7 ${r.appliesTo}` : r.why, r.ok ? 'good' : 'bad');
  },

  _clipReport(r) {
    const L = [];
    L.push(`  MODE ${r.mode.toUpperCase()}`);
    L.push('');
    for (const row of r.rows) {
      L.push(`  ${_pad(String(row.size), 8)}${row.clean}/${ClipProbe.RUNS} clean${row.cuts.length ? `   cut ${[...new Set(row.cuts)].join(', ')}` : ''}${row.stable ? '' : '   UNSTABLE'}`);
    }
    L.push('');
    if (r.unstable) {
      L.push('  UNSTABLE \u2014 three runs at one size did not agree.');
      L.push('  This is not a cap. A limit that moves is pressure, memory or focus');
      L.push('  dependent, and one number would be a lie about a moving thing.');
      L.push('  NOT applied. Run it again when the device is idle.');
    } else if (r.exact) {
      L.push(`  LAST CLEAN   ${r.lastClean}`);
      L.push(`  FIRST CUT    ${r.firstCut}`);
      L.push(`  BOUNDARY     ${r.exact}   (bisected to \u00b1${ClipProbe.BLOCK})`);
      L.push('');
      L.push(`  SUGGESTED CAP  ${r.suggest}     \u2014 apply with:  clip set ${r.suggest}`);
      // A SURVIVOR OF THE FIX ABOVE. The import was corrected to `Pages`; this
      // read was not, and it sits on the ONE branch that runs when clip auto
      // succeeds. So the verb found the boundary and then threw a
      // ReferenceError before printing it \u2014 the failure looked like a crash in
      // the probe rather than a typo in the report.
      L.push(`  currently      ${Pages.cap}`);
    } else {
      L.push(`  Nothing was cut up to ${ClipProbe.LADDER[ClipProbe.LADDER.length - 1]}.`);
      L.push('  The clipboard is not the limiter. If pages are still being cut,');
      L.push('  it is the destination app \u2014 which AUTO cannot see. Run `clip assist`.');
    }
    L.push('');
    L.push('  ' + r.blindspot);
    this._report('CLIP \u2014 what a copy survives', L.join('\n'));
  },
};

export default clip;
