// → ai_touch.md#file
// @role: THE touch VERB — capture, probe, report. Wraps TouchRoutes and TouchProbe for the console; owns no clustering or jitter math of its own

import { TouchRoutes } from './touch/tc_routes.js';
import { TouchProbe }  from './touch/tc_probe.js';

/* → ai_touch.md#why
 * THREE COMMANDS, ONE EACH FOR RECORD / RE-TEST / READ. `touch capture 8`
 * opens an 8-second window on the real canvas element and records real
 * pointerdown events — nothing synthetic yet. `touch probe` divides what was
 * recorded into regions and re-taps each one at jittered timing. `touch
 * report` prints the last verdict without re-running anything, because a
 * person re-reading a result a minute later should not have to sit through
 * another capture window to see it again.
 *
 * THIS FILE OWNS NO MATH. Clustering is tc_routes.js, jitter and
 * classification are tc_probe.js, both proven headlessly in
 * scripts/check-touch-probe.mjs. What lives here is the console's OWN
 * job — words, formatting, and where the synthetic tap actually goes on a
 * live canvas, which a Node gate has no DOM to provide.
 */

let _lastRun = null;

const VERDICT_MARK = { Yes: '\u2713', No: '\u2717', Maybe: '~', Skip: '\u00b7' };

export const touch = {

  /* → ai_touch.md#dispatch
   * ONE cmd_touch, ROUTED ON a[0] — MATCHING cmd_bytes, NOT THREE HANDLERS.
   * A first version wrote cmd_touchCapture / cmd_touchProbe / cmd_touchReport
   * as three separate command bodies. check-the-check.mjs caught it: the verb
   * table declares ONE name, 'touch', and the console's own convention (see
   * ai_bytes.js's cmd_bytes routing 'base'/'map'/'read') is one cmd_<verb>
   * entry point that parses its own subcommand. Three bodies for one verb name
   * is two producers of "what touch can do" — the VERBS table says one thing,
   * the handlers say three, and only a gate that runs both sides together
   * would ever notice they disagree (ru_08). */
  cmd_touch(a) {
    const sub = (a[0] || '').toLowerCase();
    if (sub === 'capture') return this._touchCapture(a.slice(1));
    if (sub === 'probe')   return this._touchProbe();
    if (sub === 'report')  return this._touchReport();
    return this._say('touch capture [secs=8] | touch probe | touch report', 'bad');
  },

  /* → ai_touch.md#capture
   * THE CANVAS, LOOKED UP HERE AND NOT IMPORTED. `this._canvas` is whatever
   * the console shell already holds a reference to — the same surface every
   * other verb draws to — so a capture records touches on the real render
   * target rather than a detached element nothing ever sees. */
  _touchCapture(a) {
    const el = this._canvas || (typeof document !== 'undefined' ? document.querySelector('canvas') : null);
    if (!el) return this._say('touch capture: no canvas found to listen on', 'bad');

    const secs = Math.max(1, Math.min(30, Number(a[0]) || 8));
    TouchRoutes.start(el);
    this._say(`\u2192 recording real touches for ${secs}s. Use the app normally \u2014 do not aim at anything.`, 'good');

    return new Promise((resolve) => {
      setTimeout(() => {
        const n = TouchRoutes.stop();
        this._say(`\u25cf capture closed \u2014 ${n} point(s) recorded. Run \`touch probe\` next.`,
          n > 0 ? 'good' : 'bad');
        resolve();
      }, secs * 1000);
    });
  },

  async _touchProbe() {
    const { regions } = TouchRoutes.regions();
    if (!regions.length) {
      return this._say('touch probe: nothing to test \u2014 run `touch capture` first, and touch at least three separated spots', 'bad');
    }

    const el = this._canvas || (typeof document !== 'undefined' ? document.querySelector('canvas') : null);
    const tap = async (x, y) => {
      if (!el) return false;
      // → ai_touch.md#dispatch
      // A DISPATCHED EVENT, NOT A CLAIM OF SUCCESS. This fires the same
      // 'pointerdown' the real door listens for and reports true only if
      // nothing threw — it cannot know whether anything downstream actually
      // reacted the way a real touch would. That gap is exactly why eye exists
      // on this template (tp_input.md, tp_render.md#eye-never-zero).
      try {
        el.dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true }));
        return true;
      } catch (_) { return false; }
    };

    this._say('\u2192 re-testing recorded regions at randomized timing\u2026', 'good');
    _lastRun = await TouchProbe.run(tap);
    return this._touchReport();
  },

  _touchReport() {
    if (!_lastRun) return this._say('touch report: nothing run yet \u2014 `touch capture` then `touch probe`', 'bad');
    const s = TouchProbe.summarize(_lastRun);

    const L = [
      `${s.regions} region(s) from ${s.totalPoints} recorded point(s)` +
        (s.droppedPoints ? ` \u2014 ${s.droppedPoints} stray point(s) below the minimum, not tested` : ''),
      '',
      `Yes ${s.Yes}   No ${s.No}   Maybe ${s.Maybe}   Skip ${s.Skip}`,
      '',
    ];
    for (const r of _lastRun.results) {
      L.push(`  ${VERDICT_MARK[r.verdict]} ${r.verdict.padEnd(5)} (${Math.round(r.cx)},${Math.round(r.cy)})  ` +
             `${r.hits}/${r.tries} hit \u00b7 n=${r.n} real touches there`);
    }
    L.push('', 'This is the MATH only \u2014 whether a tap FELT right is an eye question.',
      'tp-touch-coverage names what to look for.');

    return this._report('TOUCH COVERAGE', L.join('\n'));
  },
};

export default touch;
