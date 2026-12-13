// → sp_view.md#file
// @role: THE SPLIT VIEW — wraps the existing transcript log in a row container so a second, live-feed pane can appear beside it. Starts as one full pane; nothing changes until toggled

import { feedRow, progressLine } from './sp_feed.js';

/* → sp_view.md#why
 * "START IT AS A FULL ONE" MEANS THE WRAP MUST BE INVISIBLE UNTIL TOGGLED.
 *
 * `_log` is the SAME element it always was — this does not replace it,
 * subclass it, or change what writes to it. It is moved inside a new row
 * container that, with the side pane hidden, lays out identically to `_log`
 * sitting directly in `root`: one flex child, full width, full height. The
 * split only becomes visible the moment `toggle()` is called, which is the
 * "start full, split only if the testing runs long" behaviour asked for.
 *
 * THE FEED IS A SEPARATE ELEMENT, NEVER _log ITSELF. `_log.textContent = ''`
 * on CLS, and every existing verb that writes through `_say`, all keep working
 * unmodified — the feed pane has no reader anywhere else in the console and
 * cannot be accidentally cleared by a tool built before it existed.
 */

export const SplitView = {
  _wrap: null, _side: null, _feedBody: null, _feedHead: null, _on: false,

  get isOn() { return this._on; },

  /* → sp_view.md#mount
   * CALLED ONCE, LAZILY, THE FIRST TIME split IS INVOKED — not at shell build
   * time. A shell that never opens this feature pays nothing for it beyond the
   * one property check. `logEl` is re-parented, not cloned: every existing
   * reference to it (`this._log` throughout the console) keeps pointing at the
   * live element. */
  mount(logEl) {
    if (this._wrap) return;
    const parent = logEl.parentNode;

    const wrap = document.createElement('div');
    wrap.className = 'gg-win__logs';
    parent.insertBefore(wrap, logEl);
    wrap.appendChild(logEl);

    const side = document.createElement('div');
    side.className = 'gg-win__logside';
    side.style.display = 'none';

    const head = document.createElement('div');
    head.className = 'gg-win__logside-head';
    side.appendChild(head);

    const body = document.createElement('div');
    body.className = 'gg-win__logside-body';
    side.appendChild(body);

    wrap.appendChild(side);

    this._wrap = wrap; this._side = side; this._feedHead = head; this._feedBody = body;
  },

  toggle(logEl) {
    this.mount(logEl);
    this._on = !this._on;
    this._side.style.display = this._on ? 'flex' : 'none';
    this._wrap.classList.toggle('gg-win__logs--split', this._on);
    return this._on;
  },

  /* → sp_view.md#feed
   * APPENDED, NOT REBUILT. A full re-render per completed test would scale
   * with the queue length squared over a long run — cheap for the four or
   * five templates a normal session queues, and the kind of cost that would
   * only be found on the device, the exact class of bug ru_01 exists to keep
   * off this hot path. One row in, no re-walk of what is already there. */
  feed(t, seconds, bytes, verdict) {
    if (!this._feedBody) return;
    const row = document.createElement('div');
    row.className = 'gg-win__logside-row';
    row.textContent = feedRow(t, seconds, bytes, verdict);
    this._feedBody.appendChild(row);
    this._feedBody.scrollTop = this._feedBody.scrollHeight;
  },

  setProgress(trackedIds, ledger) {
    if (!this._feedHead) return;
    this._feedHead.textContent = progressLine(trackedIds, ledger);
  },

  clear() {
    if (this._feedBody) this._feedBody.innerHTML = '';
  },
};

export default SplitView;
