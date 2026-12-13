// → gv_promote.md#file
// @role: promote() — a folder's constants become knob addresses without becoming second copies

import { ManualOverrides } from './gv_overrides.js';

// → gv_promote.md#promote
// THE WHOLE POINT, ru_08. A promoted constant is DECLARED once, in the folder's
// _constants.js. This does not copy it. It installs a knob entry whose DEFAULT
// is that declaration and whose current value starts equal to it, and hands
// back a live view. There is one number and one owner of it.
//
// dyn_ IS AN ADDRESS, ru_11. The key is `dyn_<NAME>` because that string goes
// into panel JSON, into ExportConfig payloads, into saved profiles and into
// localStorage. Tidying the prefix off later would orphan every one of them
// with no error and every gate green — the same shape as the six modules that
// were bound by panels and registered by nobody.
//
// COLLISION IS FATAL AND IMMEDIATE. Two folders promoting the same NAME is two
// producers claiming one address. It throws at boot rather than letting the
// second silently win, because a silent win is indistinguishable from working
// until a device shows a number nobody set.
const _origin = new Map();

export function promote(dir, mod, names) {
  const view = {};

  for (const name of names) {
    const key = `dyn_${name}`;

    if (_origin.has(key) && _origin.get(key) !== dir) {
      throw new Error(
        `[promote] ${key} claimed by both "${_origin.get(key)}" and "${dir}" — ` +
        `one producer per signature, ru_08`);
    }
    _origin.set(key, dir);

    const declared = mod[name];

    // NOT EVERY CONSTANT IS A KNOB. A knob is a scalar somebody can turn; an
    // array of presets or a shape literal is configuration, and giving it a
    // slider would be giving a slider to something no slider can express. It
    // still gets an address — it is readable and settable from the console —
    // it just never enters the knob table, so the panel surface stays honest.
    const tunable = ['number', 'boolean'].includes(typeof declared);

    if (tunable && !(key in ManualOverrides)) {
      ManualOverrides[key] = {
        isManual: false,
        value: typeof declared === 'boolean' ? (declared ? 1 : 0) : declared,
        _default: declared,
        _origin: dir,
      };
    }

    Object.defineProperty(view, name, {
      enumerable: true,
      // → gv_promote.md#read
      // Falls back to the declaration when the constant is not tunable, so a
      // read of dyn.PRESETS is the array and never undefined.
      get() {
        const e = ManualOverrides[key];
        return e && typeof e === 'object' ? e.value : declared;
      },
      set(v) {
        if (typeof ManualOverrides.set === 'function') ManualOverrides.set(key, v);
        else if (ManualOverrides[key]) ManualOverrides[key].value = v;
      },
    });
  }

  return view;
}

// → gv_promote.md#promoted
// What was promoted and from where. The audit the gate reads, and the answer to
// "who owns dyn_X" without grepping 78 folders.
export function promoted() {
  return [..._origin.entries()].map(([key, dir]) => ({ key, dir })).sort((a, b) => a.key.localeCompare(b.key));
}

export default promote;
