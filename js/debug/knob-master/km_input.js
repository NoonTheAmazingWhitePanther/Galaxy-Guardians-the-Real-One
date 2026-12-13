// → km_input.md#file
// @role: GESTURE RECOGNITION for the master page — tap, long press, drag. Decides WHICH gesture, never what it means

/* → km_input.md#why
 * Four gestures share one finger and they must be mutually exclusive, or a
 * scroll ends in a selection and a long press ends in a value change. The
 * ordering below is the whole file:
 *
 *   1  down            record origin and time. Commit to nothing.
 *   2  moved > SLOP    it is a DRAG. Cancel the long-press timer. A drag can
 *                      never become a tap, no matter where it ends.
 *   3  held > LONG_MS  it is a LONG PRESS. Fires WHILE THE FINGER IS DOWN,
 *                      and the release that follows is swallowed.
 *   4  up, no drag,
 *      no long press   it is a TAP. Hand it to the selection model, which
 *                      owns the double-tap question. This file does not.
 *
 * ═══ WHY LONG PRESS FIRES ON THE CLOCK, NOT ON RELEASE ════════════════════
 *
 * A long press that fires on release cannot tell the person it has happened
 * until it is too late to not do it. Firing at LONG_MS with the finger still
 * down means the description appears under the thumb and lifting is how you
 * dismiss it. That is the only version that a person can abort.
 *
 * ═══ SLOP IS GENEROUS ON PURPOSE ══════════════════════════════════════════
 *
 * 10px, not 3. A thumb resting on a phone drifts several pixels without any
 * intent to move, and a slop tight enough for a mouse turns every deliberate
 * tap on a POCO into a one-pixel drag that selects nothing and reports
 * nothing. Erring toward TAP is safe here only because the double-tap guard
 * in km_select.js catches the accident. The two defaults were chosen together
 * and must not be tuned apart.
 */

const SLOP    = 10;
const LONG_MS = 420;

let _down   = null;    // { key, x, y, t, dragged, longFired }
let _timer  = null;
let _handlers = {};

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function clearTimer() {
  if (_timer !== null) { clearTimeout(_timer); _timer = null; }
}

export const KnobInput = {
  /**
   * onTap(key)            a clean tap. Selection model decides the rest.
   * onLong(key, x, y)     fired with the finger still down.
   * onDrag(key, dx, dy)   continuous while dragging past slop.
   * onDragEnd(key)        release after a drag.
   */
  bind(handlers) { _handlers = handlers || {}; },

  down(key, x, y) {
    clearTimer();
    _down = { key, x, y, t: now(), dragged: false, longFired: false };
    _timer = setTimeout(() => {
      if (!_down || _down.dragged) return;
      _down.longFired = true;
      _handlers.onLong?.(_down.key, _down.x, _down.y);
    }, LONG_MS);
  },

  move(x, y) {
    if (!_down) return false;
    const dx = x - _down.x, dy = y - _down.y;
    if (!_down.dragged && Math.hypot(dx, dy) > SLOP) {
      _down.dragged = true;
      clearTimer();                    // a drag can never become a long press
    }
    if (_down.dragged && !_down.longFired) {
      _handlers.onDrag?.(_down.key, dx, dy);
      return true;
    }
    return false;
  },

  up() {
    clearTimer();
    if (!_down) return null;
    const d = _down;
    _down = null;
    if (d.longFired) return 'long';    // the release that ends a long press is not a tap
    if (d.dragged)   { _handlers.onDragEnd?.(d.key); return 'drag'; }
    _handlers.onTap?.(d.key);
    return 'tap';
  },

  /** Window blur, page close, anything that steals the finger mid-gesture. */
  cancel() { clearTimer(); _down = null; },

  get active()  { return !!_down; },
  get dragging(){ return !!_down && _down.dragged; },
  get key()     { return _down ? _down.key : null; },
};

export default KnobInput;
