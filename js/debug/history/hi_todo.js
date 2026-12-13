// → hi_todo.md#file
// @role: THE TODO BANK — a todo that knows which build it was written on. Same reason a test result needs one: an item written four builds ago may already be closed by work nobody connected to it

import { VERSION, VERSION_ORDINAL } from '../../core/co_version.js';

const LS_KEY = 'gg-todo-bank';

// → hi_todo.md#categories
export const CATEGORIES = ['bug', 'perf', 'fidelity', 'gui', 'doc', 'idea'];

// → hi_todo.md#settle
// WHAT WOULD SETTLE IT — the second axis, and the more useful one. Category
// says what KIND of work an item is; this says WHO CAN FINISH IT and how
// expensive finding out is. Sorted this way, half a backlog turns out to be
// answerable without the device and without Noon, and the other half stops
// looking like work anyone is dodging.
//
//   GREP    a fact already in the tree settles it. Seconds.
//   GATE    a script that can fail settles it. Minutes, in Node.
//   POCO    only the device settles it. The model cannot, ever.
//   RULING  only Noon settles it. Not work — a question.
//
// The ladder is also the order: grep before reading, read before running,
// running before the device. Never skip up it.
export const SETTLE = ['GREP', 'GATE', 'POCO', 'RULING'];

// → hi_todo.md#verdicts
// PREMISE-FALSE IS A REAL ANSWER AND IS KEPT. The TODO button was banked as a
// bug and turned out never to have existed; deleting that item would have left
// the next session to re-derive the same finding from nothing. An item that
// was wrong is a result about the backlog, not an embarrassment in it.
export const VERDICTS = ['FIXED', 'STILL-OPEN', 'PREMISE-FALSE', 'UNKNOWN'];

const _read = () => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]') || []; }
  catch (_) { return []; }
};
const _write = (rows) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify(rows)); return true; }
  catch (_) { return false; }
};

export const TodoBank = {

  add(text, category = 'idea', context = {}) {
    if (!text || !text.trim()) return null;
    const cat = CATEGORIES.includes(category) ? category : 'idea';
    const settle = SETTLE.includes(context.settle) ? context.settle : null;
    const now = new Date();
    const row = {
      id: `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      at: now.getTime(),
      date: now.toISOString().slice(0, 10),
      hour: now.toTimeString().slice(0, 5),
      version: VERSION,
      ord: VERSION_ORDINAL,
      category: cat,
      text: text.trim(),
      done: false,
      doneAt: null,
      doneVersion: null,
      // → hi_todo.md#row
      template: context.template || null,
      settle,
      // → hi_todo.md#verify
      // A TODO WITH NO VERIFY IS A WISH. "Make it faster" cannot be settled by
      // anyone, so it can never leave the list and only inflates the count it
      // sits in. Stored nullable because the bank must accept what a running
      // session actually types, but an item without one is reported as a wish
      // rather than quietly counted as work.
      verify: (context.verify || '').trim() || null,
      // → hi_todo.md#checked
      // WHEN IT WAS WRITTEN IS NOT WHEN IT WAS LOOKED AT. W.3 sat open four
      // sessions after it had already been answered: someone checked, nothing
      // recorded it, and every session after that had no way to know. `ord` is
      // the writing; these three are the looking.
      checkedOrd: null,
      checkedVersion: null,
      checkedVerdict: null,
      checkedNote: null,
    };
    const rows = _read();
    rows.push(row);
    return _write(rows) ? row : null;
  },

  // → hi_todo.md#todobank
  toggle(id) {
    const rows = _read();
    const r = rows.find(x => x.id === id || x.id.startsWith(id));
    if (!r) return null;
    r.done = !r.done;
    r.doneAt = r.done ? Date.now() : null;
    r.doneVersion = r.done ? VERSION : null;
    _write(rows);
    return r;
  },

  // → hi_todo.md#check
  // THE EXAMINATION, RECORDED. Separate from toggle() on purpose: checking an
  // item and finishing it are different events, and the common case — looked
  // at it, still open — has no way to be written down otherwise.
  check(id, verdict, note = '') {
    const v = String(verdict || '').toUpperCase();
    if (!VERDICTS.includes(v)) return null;
    const rows = _read();
    const r = rows.find(x => x.id === id || x.id.startsWith(id));
    if (!r) return null;
    r.checkedOrd = VERSION_ORDINAL;
    r.checkedVersion = VERSION;
    r.checkedVerdict = v;
    r.checkedNote = String(note || '').trim() || null;
    // FIXED and PREMISE-FALSE both end the item, for different reasons, and
    // both must say which. done alone cannot tell them apart later.
    if (v === 'FIXED' || v === 'PREMISE-FALSE') {
      r.done = true; r.doneAt = Date.now(); r.doneVersion = VERSION;
    }
    _write(rows);
    return r;
  },

  // → hi_todo.md#settleset
  setSettle(id, kind) {
    const k = String(kind || '').toUpperCase();
    if (!SETTLE.includes(k)) return null;
    const rows = _read();
    const r = rows.find(x => x.id === id || x.id.startsWith(id));
    if (!r) return null;
    r.settle = k;
    _write(rows);
    return r;
  },

  bySettle(showDone = false) {
    const rows = _read().filter(r => showDone || !r.done);
    const out = {};
    for (const r of rows) (out[r.settle || 'UNDECLARED'] ||= []).push(r);
    for (const k of Object.keys(out)) out[k].sort((a, b) => a.ord - b.ord);
    return out;
  },

  remove(id) {
    const rows = _read().filter(x => !(x.id === id || x.id.startsWith(id)));
    _write(rows);
  },

  all() { return _read(); },

  byVersion(showDone = true) {
    const rows = _read().filter(r => showDone || !r.done);
    const out = {};
    for (const r of rows) (out[r.version] ||= []).push(r);
    for (const k of Object.keys(out)) out[k].sort((a, b) => a.at - b.at);
    return out;
  },

  byCategory(showDone = true) {
    const rows = _read().filter(r => showDone || !r.done);
    const out = {};
    for (const r of rows) (out[r.category] ||= []).push(r);
    return out;
  },

  get stats() {
    const rows = _read();
    const open = rows.filter(r => !r.done);
    // → hi_todo.md#stats
    // → hi_todo.md#carry
    // CARRY IS OLD AND UNEXAMINED, not merely old. An item banked four builds
    // back and looked at this morning is not carried — it is being worked, and
    // counting it as carry hides the ones nobody has opened. The raw age count
    // is kept beside it as carryAged so the two can be compared rather than
    // one silently replacing the other.
    const aged = open.filter(r => r.ord < VERSION_ORDINAL);
    const carry = aged.filter(r => !Number.isFinite(r.checkedOrd) || r.checkedOrd < VERSION_ORDINAL).length;
    const mine = open.filter(r => r.settle === 'GREP' || r.settle === 'GATE').length;
    return {
      total: rows.length, open: open.length, done: rows.length - open.length,
      carry, carryAged: aged.length,
      // WISHES — open items with no verify line. Reported separately because
      // they cannot be settled by anyone and should not pad the open count.
      wishes: open.filter(r => !r.verify).length,
      undeclared: open.filter(r => !r.settle).length,
      // What can be settled without the device and without Noon.
      mine,
      versions: new Set(rows.map(r => r.version)).size,
      oldest: open.length ? open.reduce((a, r) => (r.ord < a.ord ? r : a)).version : null,
    };
  },
};

if (typeof window !== 'undefined') window._TodoBank = TodoBank;

export default TodoBank;
