// → ai_split.md#file
// @role: THE split VERB — toggles the two-pane transcript, and is the one console method _hiRecord calls after every completed run

import { SplitView } from './split/sp_view.js';
import { tracked } from './ai_bytes.js';

/* → ai_split.md#why
 * A CONSOLE PART, NOT A STANDALONE SINGLETON LIKE LegendView. The feed pane
 * needs `this._bytesLedger()` and `this._log`, which only exist on the
 * assembled console object — so, unlike Legend, this file is spread into
 * AiConsole by the barrel and reads `this` rather than taking every dependency
 * as an explicit argument.
 */
export const split = {
  cmd_split() {
    if (!this._log) return this._say('split: open the shell first', 'bad');
    const on = SplitView.toggle(this._log);
    this._splitPaint();
    return this._say(on
      ? '\u2192 split \u2014 left keeps running, right fills with byte progress as each test finishes'
      : '\u2192 split off \u2014 back to one pane', 'good');
  },

  /* → ai_split.md#feed
   * CALLED FROM _hiRecord, THE ONE PLACE A RUN IS KNOWN TO HAVE COMPLETED AND
   * SAVED (ai_history.md#mark). Optional-chained there exactly like
   * `_paintHistory?.()` and `_bytesMark?.()` already are — a session that
   * never opens split pays nothing, because SplitView.feed no-ops on an
   * unmounted pane. */
  _splitFeed(t, seconds, bytes, verdict) {
    if (!SplitView.isOn) return;
    SplitView.feed(t, seconds, bytes, verdict);
    this._splitPaint();
  },

  _splitPaint() {
    if (!SplitView.isOn) return;
    try { SplitView.setProgress(tracked(), this._bytesLedger()); } catch (_) {}
  },
};

export default split;
