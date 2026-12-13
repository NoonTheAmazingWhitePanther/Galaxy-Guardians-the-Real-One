// → de_knob-master.md#file
// @role: THE BARREL for js/debug/knob-master/. Opens the page, wires the gestures, owns the two toggle buttons

import { KnobCatalog } from './knob-master/km_catalog.js';
import { KnobSelect }  from './knob-master/km_select.js';
import { KnobProbe }   from './knob-master/km_probe.js';
import { KnobPins }    from './knob-master/km_pin.js';
import { KnobInput }   from './knob-master/km_input.js';
import { KnobPage }    from './knob-master/km_page.js';
import { KnobMasters } from './knob-master/km_master.js';

/* → de_knob-master.md#file
 * THIS BARREL DOES NOT MERGE, SO IT MUST NOT CHECK FOR DUPLICATES.
 *
 * A first version copied co_ms-probe.js's duplicate-member throw into this
 * file. That throw is correct there because that barrel assembles its parts
 * onto ONE object, where two parts claiming `list` means one silently wins by
 * import order. Here the parts stay separate — KnobCatalog.list() and
 * KnobSelect.list() are different calls on different objects and were always
 * meant to be — so the check compared names that never share a namespace and
 * threw at boot on a collision that does not exist.
 *
 * It fired the first time the droplist was imported, and check-widget-ids
 * caught it: "duplicate member list: CATALOG and SELECT". The gate was right,
 * the throw was wrong, and the lesson is the one this repo already has a rule
 * for — a check copied from a file with a different shape inherits an answer
 * to a question nobody asked here (ru_06).
 */

let _open = false;
let _keyHandler = null;

/* → de_knob-master.md#keys
 * REAL KEYS AND VIRTUAL STICKIES FEED THE SAME TWO FLAGS AND NEITHER READS THE
 * OTHER (km_select.md#why). Bound only while the page is open: a global
 * keydown that outlives its page is how a shift held for something else ends
 * up adding to a selection nobody is looking at.
 *
 * The blur handler is not optional. A window that loses focus mid-hold never
 * delivers the keyup, so shift stays true forever and the next plain tap adds
 * instead of replacing — with no visible cause and no way to clear it.
 */
function bindKeys() {
  _keyHandler = (e) => {
    const down = e.type === 'keydown';
    if (e.key === 'Shift')   KnobSelect.setReal('shift', down);
    if (e.key === 'Control') KnobSelect.setReal('ctrl',  down);
    if (down && e.key === 'Escape') { KnobSelect.clear(); KnobPage.hideDesc(); }
  };
  window.addEventListener('keydown', _keyHandler);
  window.addEventListener('keyup', _keyHandler);
  window.addEventListener('blur', onBlur);
}

function onBlur() {
  KnobSelect.setReal('shift', false);
  KnobSelect.setReal('ctrl', false);
  KnobInput.cancel();
  KnobPage.hideDesc();
}

function unbindKeys() {
  if (_keyHandler) {
    window.removeEventListener('keydown', _keyHandler);
    window.removeEventListener('keyup', _keyHandler);
  }
  window.removeEventListener('blur', onBlur);
  _keyHandler = null;
}

const KnobMaster = {
  get open() { return _open; },

  async show() {
    await KnobCatalog.build();
    KnobPins.load((k) => !!KnobCatalog.get(k));
    KnobInput.bind({
      onTap:  (key) => { if (key) KnobSelect.tap(key); },
      onLong: (key, x, y) => { if (key) KnobPage.showDesc(key, x, y); },
    });
    bindKeys();
    _open = true;
    return {
      knobs:   KnobCatalog.count,
      orphans: KnobCatalog.orphans,
      pins:    KnobPins.count,
      dropped: KnobPins.dropped,
    };
  },

  hide() {
    unbindKeys();
    KnobInput.cancel();
    KnobPage.hideDesc();
    _open = false;
  },

  /* ── the two toggles the page draws as buttons ─────────────────────────── */

  /** The thumb guard. On by default; a desk may turn it off. */
  toggleDoubleClick() {
    KnobSelect.setRequireDouble(!KnobSelect.requireDouble);
    return KnobSelect.requireDouble;
  },

  /** Virtual sticky modifiers, for a device with no keyboard. */
  toggleShift() { KnobSelect.toggleVirtual('shift'); return KnobSelect.virtualOn('shift'); },
  toggleCtrl()  { KnobSelect.toggleVirtual('ctrl');  return KnobSelect.virtualOn('ctrl');  },

  /** Pin everything selected, in selection order. Returns how many were new. */
  pinSelection() { return KnobPins.pinAll(KnobSelect.list()); },

  /* → de_knob-master.md#report
   * What a session should be able to ask without opening anything. `orphans`
   * is the number that matters: knobs that are live and that no panel in the
   * engine surfaces. */
  report() {
    return {
      knobs:   KnobCatalog.count,
      orphans: KnobCatalog.orphans,
      masters: KnobMasters.report(),
      probes:  KnobProbe.count,
      pins:    KnobPins.count,
      dropped: KnobPins.dropped,
      selected: KnobSelect.size,
      requireDouble: KnobSelect.requireDouble,
    };
  },
};

export { KnobCatalog, KnobSelect, KnobProbe, KnobPins, KnobInput, KnobPage, KnobMasters };
export { KnobMaster };
export default KnobMaster;
