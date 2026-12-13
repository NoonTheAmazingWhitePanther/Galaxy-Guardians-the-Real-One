// → in_virtual-keyboard.md#file
// @role: a real keyboard made of individually placeable grid buttons. THE ONE DOOR: a virtual key dispatches a genuine KeyboardEvent on window, the exact target in_keyboard.js listens on — no private input path

const R = (s) => s.split(' ');

const LETTERS = R('a b c d e f g h i j k l m n o p q r s t u v w x y z');
const DIGITS  = [
  ['1', '!'], ['2', '@'], ['3', '#'], ['4', '$'], ['5', '%'],
  ['6', '^'], ['7', '&'], ['8', '*'], ['9', '('], ['0', ')'],
];
const PUNCT = [
  ['`', '~'], ['-', '_'], ['=', '+'], ['[', '{'], [']', '}'],
  ['\\', '|'], [';', ':'], ["'", '"'], [',', '<'], ['.', '>'], ['/', '?'],
];

// → in_virtual-keyboard.md#specials
const SPECIALS = [
  { id: 'space',     key: ' ',          label: '␣', code: 'Space',      cc: 32, w: 2 },
  { id: 'enter',     key: 'Enter',      label: '⏎', code: 'Enter',      cc: 13 },
  { id: 'backspace', key: 'Backspace',  label: '⌫', code: 'Backspace',  cc: 8 },
  { id: 'tab',       key: 'Tab',        label: '⇥', code: 'Tab',        cc: 9 },
  { id: 'escape',    key: 'Escape',     label: 'esc', code: 'Escape',   cc: 27 },
  { id: 'delete',    key: 'Delete',     label: '⌦', code: 'Delete',     cc: 46 },
  { id: 'home',      key: 'Home',       label: '⇱', code: 'Home',       cc: 36 },
  { id: 'end',       key: 'End',        label: '⇲', code: 'End',        cc: 35 },
  { id: 'pageup',    key: 'PageUp',     label: '⇞', code: 'PageUp',     cc: 33 },
  { id: 'pagedown',  key: 'PageDown',   label: '⇟', code: 'PageDown',   cc: 34 },
  { id: 'up',        key: 'ArrowUp',    label: '↑', code: 'ArrowUp',    cc: 38 },
  { id: 'down',      key: 'ArrowDown',  label: '↓', code: 'ArrowDown',  cc: 40 },
  { id: 'left',      key: 'ArrowLeft',  label: '←', code: 'ArrowLeft',  cc: 37 },
  { id: 'right',     key: 'ArrowRight', label: '→', code: 'ArrowRight', cc: 39 },
];

// → in_virtual-keyboard.md#mods
const MODS = [
  { id: 'shift', key: 'Shift',    label: '⇧',    code: 'ShiftLeft',   cc: 16, flag: 'shiftKey' },
  { id: 'ctrl',  key: 'Control',  label: 'ctrl', code: 'ControlLeft', cc: 17, flag: 'ctrlKey' },
  { id: 'alt',   key: 'Alt',      label: 'alt',  code: 'AltLeft',     cc: 18, flag: 'altKey' },
  { id: 'caps',  key: 'CapsLock', label: '⇪',    code: 'CapsLock',    cc: 20, flag: null },
];

// → in_virtual-keyboard.md#keys
const KEYS = new Map();

for (const ch of LETTERS) {
  KEYS.set(ch, {
    id: ch, kind: 'char', low: ch, up: ch.toUpperCase(),
    code: `Key${ch.toUpperCase()}`, cc: ch.toUpperCase().charCodeAt(0),
  });
}
for (const [lo, up] of DIGITS) {
  KEYS.set(lo, { id: lo, kind: 'char', low: lo, up, code: `Digit${lo}`, cc: lo.charCodeAt(0) });
}
const PUNCT_ID = {
  '`': 'backquote', '-': 'minus', '=': 'equal', '[': 'bracketleft', ']': 'bracketright',
  '\\': 'backslash', ';': 'semicolon', "'": 'quote', ',': 'comma', '.': 'period', '/': 'slash',
};
for (const [lo, up] of PUNCT) {
  const id = PUNCT_ID[lo];
  KEYS.set(id, { id, kind: 'char', low: lo, up, code: id, cc: lo.charCodeAt(0) });
}
for (let i = 1; i <= 12; i++) {
  KEYS.set(`f${i}`, { id: `f${i}`, kind: 'special', key: `F${i}`, label: `F${i}`, code: `F${i}`, cc: 111 + i });
}
for (const s of SPECIALS) KEYS.set(s.id, { ...s, kind: 'special' });
for (const m of MODS)     KEYS.set(m.id, { ...m, kind: 'mod' });

// → in_virtual-keyboard.md#key-rows
export const KEY_ROWS = [
  R('backquote 1 2 3 4 5 6 7 8 9 0 minus equal backspace'),
  R('tab q w e r t y u i o p bracketleft bracketright backslash'),
  R('caps a s d f g h j k l semicolon quote enter'),
  R('shift z x c v b n m comma period slash up'),
  R('ctrl alt space escape left down right'),
];

// → in_virtual-keyboard.md#key-order
export const KEY_ORDER = [
  ...R('a b c d e f g h i j k l m n o p q r s t u v w x y z'),
  ...R('1 2 3 4 5 6 7 8 9 0'),
  ...R('space backspace enter shift caps tab escape'),
  ...R('minus equal comma period slash semicolon quote backquote bracketleft bracketright backslash'),
  ...R('left up down right ctrl alt delete home end pageup pagedown'),
];

export const VirtualKeyboard = {
  // → in_virtual-keyboard.md#virtualkeyboard
  shift: false, ctrl: false, alt: false, caps: false,

  buffer: '',
  _subs: [],
  onCommit(fn) {
    if (typeof fn !== 'function') return () => {};
    this._subs.push(fn);
    return () => { this._subs = this._subs.filter((f) => f !== fn); };
  },

  hotkeyFor(id) {
    const d = KEYS.get(id);
    if (!d) return null;
    if (d.kind === 'mod') return null;              // → in_virtual-keyboard.md#hotkeyfor
    if (d.kind === 'char') return d.low;
    return String(d.key).length === 1 ? d.key : String(d.key).toLowerCase();
  },

  ids() { return [...KEYS.keys()]; },
  def(id) { return KEYS.get(id) || null; },

  label(id) {
    const d = KEYS.get(id);
    if (!d) return '?';
    if (d.kind === 'char') return this._upper(d) ? d.up : d.low;
    return d.label;
  },

  isOn(id) {
    return id === 'shift' ? this.shift
         : id === 'ctrl'  ? this.ctrl
         : id === 'alt'   ? this.alt
         : id === 'caps'  ? this.caps : false;
  },

  _upper(d) {
    const isLetter = d.low >= 'a' && d.low <= 'z' && d.low.length === 1;
    return isLetter ? (this.shift !== this.caps) : this.shift;
  },

  ascii(id) {
    const d = KEYS.get(id);
    if (!d) return 0;
    if (d.kind === 'char') return (this._upper(d) ? d.up : d.low).charCodeAt(0);
    return d.cc || 0;
  },

  _mk(type, d, keyStr) {
    return new KeyboardEvent(type, {
      key: keyStr,
      code: d.code || '',
      keyCode: d.cc || 0,           // → in_virtual-keyboard.md#mk
      which: d.cc || 0,
      shiftKey: this.shift, ctrlKey: this.ctrl, altKey: this.alt, metaKey: false,
      bubbles: true, cancelable: true,
      view: typeof window !== 'undefined' ? window : undefined,
    });
  },

  _field() {
    if (typeof document === 'undefined') return null;
    const a = document.activeElement;
    if (!a) return null;
    const t = (a.tagName || '').toUpperCase();
    if (t === 'TEXTAREA') return a;
    if (t === 'INPUT') {
      const ty = (a.type || 'text').toLowerCase();
      if (['text', 'search', 'url', 'email', 'password', 'number', 'tel'].includes(ty)) return a;
    }
    if (a.isContentEditable) return a;
    return null;
  },

  press(id) {
    const d = KEYS.get(id);
    if (!d) return false;

    if (d.kind === 'mod') {
      if (id === 'shift') this.shift = !this.shift;
      else if (id === 'ctrl') this.ctrl = !this.ctrl;
      else if (id === 'alt') this.alt = !this.alt;
      else if (id === 'caps') this.caps = !this.caps;
      return true;
    }

    const keyStr = d.kind === 'char' ? (this._upper(d) ? d.up : d.low) : d.key;

    // → in_virtual-keyboard.md#press
    const f = this._field();
    if (f) { this._intoField(f, d, keyStr); this._clearSticky(); return true; }

    this._edit(d, keyStr);
    try { window.dispatchEvent(this._mk('keydown', d, keyStr)); } catch (_) {}
    return true;
  },

  release(id) {
    const d = KEYS.get(id);
    if (!d || d.kind === 'mod') return false;
    const keyStr = d.kind === 'char' ? (this._upper(d) ? d.up : d.low) : d.key;
    if (!this._field()) {
      try { window.dispatchEvent(this._mk('keyup', d, keyStr)); } catch (_) {}
    }
    this._clearSticky();
    return true;
  },

  _clearSticky() { this.shift = false; this.ctrl = false; this.alt = false; },

  _edit(d, keyStr) {
    if (d.kind === 'char' || d.id === 'space') {
      this.buffer += keyStr;
    } else if (d.id === 'backspace') {
      this.buffer = this.buffer.slice(0, -1);
    } else if (d.id === 'escape') {
      this.buffer = '';
    } else if (d.id === 'enter') {
      this.commit();
    }
  },

  commit() {
    const line = this.buffer;
    this.buffer = '';
    if (!line) return '';
    for (const fn of this._subs.slice()) {
      try { fn(line); } catch (err) { console.error('[VKey] commit subscriber threw:', err?.stack || err); }
    }
    try { window.UpdateFeed?.push(`⌨ ${line}`); } catch (_) {}
    return line;
  },

  _intoField(f, d, keyStr) {
    try {
      if (f.isContentEditable) {
        if (d.kind === 'char' || d.id === 'space') document.execCommand?.('insertText', false, keyStr);
        else if (d.id === 'backspace') document.execCommand?.('delete', false);
        return;
      }
      const s = f.selectionStart ?? f.value.length;
      const e = f.selectionEnd ?? s;
      if (d.kind === 'char' || d.id === 'space') {
        f.value = f.value.slice(0, s) + keyStr + f.value.slice(e);
        f.selectionStart = f.selectionEnd = s + keyStr.length;
      } else if (d.id === 'backspace') {
        const from = s === e ? Math.max(0, s - 1) : s;
        f.value = f.value.slice(0, from) + f.value.slice(e);
        f.selectionStart = f.selectionEnd = from;
      } else if (d.id === 'enter') {
        f.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      } else return;
      // → in_virtual-keyboard.md#intofield
      f.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (err) { console.warn('[VKey] field insert failed:', err); }
  },
};

VirtualKeyboard.onCommit((line) => console.log(`[VKey] line: ${line}`));

if (typeof window !== 'undefined') window._VirtualKeyboard = VirtualKeyboard;

export default VirtualKeyboard;
