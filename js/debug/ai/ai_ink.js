// → ai_ink.md#file
// @role: THE INK VERB — the palette door, reachable from a thumb. de_ink.js has held setAccent since it was written and nothing called it, which is a door with no handle
import { accent, accentRgb, setAccent, resetAccent, inkInfo } from '../de_ink.js';
import { _f } from './ai_util.js';

// A DOOR NOBODY CAN OPEN IS NOT A DOOR. The mirror shipped with setAccent and
// no caller. That is the same shape as queOpsPostLane and ai_mask's ADAPT/M1/RED:
// a capability reachable only from code, so a recipe could not drive it and a
// thumb could not either. One verb closes both at once, because the console IS
// the recipe language.
//
// WHY THIS IS NOT A KNOB. A knob is a number on a ladder with a governor that
// may steer it. A palette is three numbers a person chooses and nothing
// automatic should ever touch — there is no AUTO for "what colour do you like".
// Putting it in the knob table would give the auto-tuner a lever on your eyes.

// NAMED, BECAUSE TYPING NINE DIGITS ON A PHONE IS THE REASON THIS GOES UNUSED.
// These are starting points to look at, not a claimed palette. The POCO has to
// vote on every one of them and has voted on none.
const SWATCH = {
  base:   '127, 216, 255',   // the sheet's accent — what --win-accent-rgb says
  ice:    '150, 235, 255',
  steel:  ' 96, 170, 214',
  violet: '178, 150, 255',
  mint:   '120, 230, 190',
  amber:  '255, 196, 110',
  rose:   '255, 150, 175',
  ash:    '176, 190, 205',
};

export const ink = {
  cmd_ink(a) {
    const sub = String(a[0] || '').toLowerCase();
    const info = inkInfo();

    if (!sub) {
      const rows = [
        `accent   rgb(${info.accent})${info.isDefault ? '  (the sheet\u2019s own)' : '  \u2014 CHANGED'}`,
        `base     rgb(${info.base})   \u2014 --win-accent-rgb in 01b_window.css`,
        `sample   ${accent(0.9)}`,
        `cached   ${info.cached} alpha(s) built`,
        `stored   ${info.isDefault ? 'nothing \u2014 the key is absent' : info.key}`,
      ];
      this._say(rows.join('\n'));
      this._say(`swatches: ${Object.keys(SWATCH).join(' ')}`, 'dim');
      this._say('ink <name> \u00b7 ink <r> <g> <b> \u00b7 ink reset', 'dim');
      return;
    }

    if (sub === 'reset') {
      resetAccent();
      return this._say(`accent back to the sheet: rgb(${accentRgb()})`, 'good');
    }

    if (sub === 'list') {
      for (const [name, triple] of Object.entries(SWATCH)) {
        this._say(`${name.padEnd(8)} rgb(${triple})`);
      }
      return;
    }

    // THREE NUMBERS OR A NAME. Both land on the same setter, so there is no
    // second path a swatch could take that a typed triple could not.
    let triple = SWATCH[sub];
    if (!triple && a.length >= 3) triple = `${a[0]}, ${a[1]}, ${a[2]}`;

    if (!triple) {
      return this._say(`unknown swatch '${sub}'. Try: ${Object.keys(SWATCH).join(' ')} \u2014 or three numbers.`, 'bad');
    }

    const was = accentRgb();
    if (!setAccent(triple)) {
      return this._say(`refused '${triple}' \u2014 three channels, each 0..255. Nothing changed.`, 'bad');
    }

    // WHAT CHANGED, IN THE UNIT THAT MATTERS. Saying "ok" would leave the
    // reader to trust that twenty files moved. The distance is printed because
    // three units on two channels is exactly the drift this whole system was
    // built to end, and it is invisible without a number.
    const [r0, g0, b0] = was.split(',').map(Number);
    const [r1, g1, b1] = accentRgb().split(',').map(Number);
    const dist = Math.sqrt((r1 - r0) ** 2 + (g1 - g0) ** 2 + (b1 - b0) ** 2);
    this._say(`accent rgb(${was}) \u2192 rgb(${accentRgb()})  \u0394${_f(dist, 1)}`, 'good');
    this._say('every canvas surface repaints on its next frame. Nothing reloads.', 'dim');
    if (!inkInfo().isDefault) this._say('saved \u2014 survives a reload. `ink reset` puts it back.', 'dim');
  },
};

export default ink;
