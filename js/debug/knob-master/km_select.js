// → km_select.md#file
// @role: THE SELECTION MODEL — one list, four gestures, and a thumb guard. Owns no drawing and no hit testing

/* → km_select.md#why
 * THE THUMB GUARD IS THE POINT OF THIS FILE. On a POCO, a knob row is a few
 * millimetres tall and a thumb is not. A single tap that selects means a
 * scroll that starts slightly wrong changes a live engine value, and the
 * person finds out by watching the simulation change, not by seeing a
 * selection. `requireDouble` makes selection cost a deliberate second tap.
 *
 * IT IS A TOGGLE AND NOT A CONSTANT because a mouse does not have this
 * problem and paying two clicks at a desk is a tax on the accurate. The
 * default is ON: the cost of a wrong tap is a changed engine, the cost of an
 * extra tap is an extra tap.
 *
 * ═══ THE FOUR GESTURES ════════════════════════════════════════════════════
 *
 *   plain          replace the selection with this one
 *   SHIFT          add this one to the selection
 *   CTRL+SHIFT     remove this one from the selection
 *   CTRL alone     reserved, does nothing. NOT an alias for SHIFT.
 *
 * Ctrl alone is deliberately inert. On most surfaces ctrl-click means toggle,
 * and a toggle is the one gesture where a mis-read modifier does the exact
 * opposite of what was meant with no way to tell from the result. Add and
 * remove are separate keys here so neither can be the other's failure.
 *
 * ═══ REAL AND VIRTUAL MODIFIERS ═══════════════════════════════════════════
 *
 * A phone has no shift key, so the page draws two sticky modifier buttons and
 * they feed the SAME two flags a hardware keydown feeds. ONE PRODUCER PER
 * FLAG (ru_08) — `shift` is true if either source says so, and neither source
 * can read the other's state. A virtual key that tracked the real one would
 * drift the first time the window lost focus mid-hold.
 *
 * A hardware keyup does NOT clear a virtual sticky. They are different
 * intents: a held key ends when released, a sticky ends when tapped again.
 */

const _sel = new Set();
let _order = [];                     // selection order, for the tuning layer
let _requireDouble = true;
let _lastKey = null;
let _lastTapMs = 0;
const DOUBLE_MS = 320;               // wider than a desktop default: thumbs are slow

const _real    = { shift: false, ctrl: false };
const _virtual = { shift: false, ctrl: false };

const listeners = new Set();
const emit = () => { for (const fn of listeners) { try { fn(); } catch (_) {} } };

export const KnobSelect = {
  /* ── modifier state, two sources, one answer ───────────────────────────── */
  get shift() { return _real.shift || _virtual.shift; },
  get ctrl()  { return _real.ctrl  || _virtual.ctrl;  },

  /** Hardware. Called from the real keydown/keyup path. */
  setReal(which, down) {
    if (which !== 'shift' && which !== 'ctrl') return;
    _real[which] = !!down;
    emit();
  },

  /** Virtual sticky. Tapping toggles; a hardware keyup never clears it. */
  toggleVirtual(which) {
    if (which !== 'shift' && which !== 'ctrl') return;
    _virtual[which] = !_virtual[which];
    emit();
  },

  virtualOn(which) { return !!_virtual[which]; },

  clearVirtual() { _virtual.shift = _virtual.ctrl = false; emit(); },

  /* ── the double-tap guard ──────────────────────────────────────────────── */
  get requireDouble() { return _requireDouble; },
  setRequireDouble(on) { _requireDouble = !!on; _lastKey = null; emit(); },

  /* ── the one entry point ───────────────────────────────────────────────── */
  /**
   * A tap landed on `key`. Returns what happened, so the caller can decide
   * whether to repaint and whether it was a no-op worth ignoring:
   *   'armed'    first tap of a required double — nothing selected yet
   *   'set' | 'added' | 'removed' | 'none'
   */
  tap(key, nowMs = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
    const modified = this.shift || this.ctrl;

    /* → km_select.md#guard
     * A MODIFIED TAP SKIPS THE GUARD. Holding shift is already the deliberate
     * act the second tap exists to demand, and requiring both turns
     * multi-select into four taps per row. */
    if (_requireDouble && !modified) {
      const isSecond = _lastKey === key && (nowMs - _lastTapMs) <= DOUBLE_MS;
      _lastKey = key; _lastTapMs = nowMs;
      if (!isSecond) { emit(); return 'armed'; }
    }
    _lastKey = null;

    if (this.ctrl && this.shift) {
      if (!_sel.has(key)) { emit(); return 'none'; }
      _sel.delete(key);
      _order = _order.filter(k => k !== key);
      emit(); return 'removed';
    }
    if (this.shift) {
      if (_sel.has(key)) { emit(); return 'none'; }
      _sel.add(key); _order.push(key);
      emit(); return 'added';
    }
    if (this.ctrl) { emit(); return 'none'; }        // reserved, inert on purpose

    _sel.clear(); _sel.add(key);
    _order = [key];
    emit(); return 'set';
  },

  /** True while a row is waiting for its second tap — the page draws this. */
  armed(key) { return _requireDouble && _lastKey === key; },

  /* ── the list ──────────────────────────────────────────────────────────── */
  has(key)  { return _sel.has(key); },
  list()    { return _order.slice(); },
  get size(){ return _sel.size; },
  clear()   { _sel.clear(); _order = []; _lastKey = null; emit(); },

  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

export default KnobSelect;
