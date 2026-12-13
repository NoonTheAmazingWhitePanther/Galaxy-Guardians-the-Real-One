// → dl_keys.md#file
// @role: THE VIRTUAL KEYBOARD — ~90 keys, each its own placeable button, registered from the one table in in_virtual-keys so a key can never exist in the picker without existing in the wiring

import { InDroplist } from './dl_core.js';

// → dl_keys.md#section
InDroplist.section('KEYS');
import { VirtualKeyboard } from '../in_virtual-keyboard.js';
// → dl_keys.md#kid
for (const kid of VirtualKeyboard.ids()) {
  const d = VirtualKeyboard.def(kid);
  const isMod = d.kind === 'mod';
  InDroplist.register({
    id: `key:${kid}`,
    name: `KEY ${VirtualKeyboard.label(kid).toUpperCase()}`,
    glyph: VirtualKeyboard.label(kid),
    kind: isMod ? 'toggle' : 'action',
    directional: false,
    isKey: true,
    probe: () => typeof window._VirtualKeyboard?.press === 'function',
    desc: isMod
      ? `Sticky modifier — tap to arm, it applies to the next key, then clears. (Caps latches.)`
      : `Sends the real key '${d.kind === 'char' ? d.low : d.key}' through window keydown/keyup — the same door a physical keyboard uses, so hotkeys and held-bindings behave identically. ASCII ${VirtualKeyboard.ascii(kid)}.`,
    // → dl_keys.md#face
    face: () => { try { return window._VirtualKeyboard?.label(kid); } catch (_) { return d.label || kid; } },
    state: isMod ? () => { try { return !!window._VirtualKeyboard?.isOn(kid); } catch (_) { return false; } } : undefined,
    // → dl_keys.md#fn
    fn() {
      try { window._VirtualKeyboard?.press(kid); window._VirtualKeyboard?.release(kid); } catch (_) {}
    },
  });
}
