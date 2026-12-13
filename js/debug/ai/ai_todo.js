// → ai_todo.md#file
// @role: THE TODO BUTTON — the todos that former sessions banked and nobody tested, oldest build first. CHECKLIST is present tense and resets with the session; this is past tense and must not, which is why CARRY leads the report and not the item count

import { TodoBank, CATEGORIES, SETTLE, VERDICTS } from '../history/hi_todo.js';
import { VERSION, VERSION_ORDINAL } from '../../core/co_version.js';

// → ai_todo.md#probekeys
// THE 1.008 LINE. Probe keys changed at ordinal 21008: physics.tick.gravity
// and physics.tick.cleanup stopped existing. An item banked before that was
// written against a namespace that is gone, so anything it says about a
// measurement cannot be compared to a measurement taken today. The item is
// still real; only the comparison is dead.
const PROBE_BREAK_ORD = 21008;

const _age = (ord) => {
  const d = VERSION_ORDINAL - ord;
  if (!Number.isFinite(d) || d <= 0) return 'this build';
  return `${d} build${d === 1 ? '' : 's'} old`;
};

export const todo = {

  // → ai_todo.md#tap
  // THE BUTTON PRINTS INTO THE TRANSCRIPT AND OPENS NOTHING. Every surface in
  // this console that mounts its own overlay owns a dismissal path, and a
  // dismissal path is how a button ends up closing the window it was pressed
  // in. A door that only writes text cannot close anything — it has nothing to
  // close. This is a design constraint, not a shortcut, and the gate asserts
  // that no close() call is ever added to this file.
  _todoTap() { this.cmd_todo([]); },

  // → ai_todo.md#cmd
  cmd_todo(a) {
    const sub = (a?.[0] || '').toLowerCase();
    if (sub === 'add')  return this._tdAdd(a.slice(1));
    if (sub === 'done') return this._tdDone(a?.[1]);
    if (sub === 'all')  return this._tdList(true);
    if (sub === 'cat')  return this._tdByCategory();
    if (sub === 'by')   return this._tdBySettle();
    if (sub === 'mine') return this._tdMine();
    if (sub === 'settle') return this._tdSetSettle(a?.[1], a?.[2]);
    if (sub === 'check')  return this._tdCheck(a?.[1], a?.[2], a.slice(3));
    if (sub === 'help') return this._tdHelp();
    if (sub) return this._say(`todo: unknown '${sub}' — try: todo | todo all | todo add <text> | todo done <id> | todo cat`, 'bad');
    return this._tdList(false);
  },

  _tdHelp() {
    this._report('TODO', [
      'todo            open items, oldest build first',
      'todo all        including the ones already ticked',
      'todo add <text> bank one, stamped with this build',
      'todo done <id>  tick it — the id prefix is enough',
      'todo cat        grouped by category',
      'todo by         grouped by what would settle it',
      'todo mine       only what a grep or a gate can settle — no device, no ruling',
      'todo settle <id> <kind>       declare what would settle it',
      'todo check <id> <verdict> [note]   record that it was EXAMINED',
      '',
      `categories: ${CATEGORIES.join(', ')}`,
      `settled by: ${SETTLE.join(', ')}`,
      `verdicts:   ${VERDICTS.join(', ')}`,
      '',
      'GREP   a fact already in the tree settles it — seconds',
      'GATE   a script that can fail settles it — minutes, in Node',
      'POCO   only the device settles it. The model cannot, ever',
      'RULING only Noon settles it. Not work, a question',
    ].join('\n'));
  },

  // → ai_todo.md#list
  // OLDEST ORDINAL FIRST, ALWAYS. Sorting by date puts two items written the
  // same afternoon in arrival order and buries the one that has survived nine
  // builds. The number that matters is how many builds an item has outlived,
  // so that is the sort and that is the first column.
  _tdList(showDone) {
    const rows = TodoBank.all()
      .filter(r => showDone || !r.done)
      .sort((x, y) => (x.ord - y.ord) || (x.at - y.at));

    if (!rows.length) {
      return this._report('TODO', showDone
        ? 'the bank is empty.'
        : 'nothing open. `todo all` shows the ticked ones.');
    }

    const s = TodoBank.stats;
    const out = [];
    // → ai_todo.md#carryfirst
    // CARRY LEADS. An item count says how long the list is; CARRY says whether
    // the list is being worked. Rising CARRY with a falling count is a backlog
    // being deleted rather than done, and only one of those two numbers can
    // show it.
    out.push(`CARRY ${s.carry} — banked before ${VERSION} and not examined since`);
    out.push(`aged ${s.carryAged} · of those, ${s.carryAged - s.carry} were looked at this build`);
    out.push(`open ${s.open} · done ${s.done} · oldest open ${s.oldest || '—'}`);
    out.push(`settleable here ${s.mine} (GREP+GATE) · undeclared ${s.undeclared} · wishes ${s.wishes}`);
    if (s.wishes) out.push(`  ⚠ ${s.wishes} open item${s.wishes === 1 ? ' has' : 's have'} no verify line — a todo that cannot fail is a wish`);
    out.push('');

    let brokeShown = false;
    for (const r of rows) {
      const tick = r.done ? '[x]' : '[ ]';
      out.push(`${tick} ${r.id.slice(0, 8)}  ${r.version.padEnd(9)} ${_age(r.ord).padStart(12)}  ${r.category}  ${r.settle || '—'}`);
      out.push(`      ${r.text}`);
      if (r.verify) out.push(`      verify: ${r.verify}`);
      else out.push('      verify: NONE — this is a wish, not a todo');
      if (r.checkedVerdict) out.push(`      last examined ${r.checkedVersion}: ${r.checkedVerdict}${r.checkedNote ? ' — ' + r.checkedNote : ''}`);
      else out.push('      never examined');
      if (r.template) out.push(`      from template: ${r.template}`);
      if (!r.done && r.ord < PROBE_BREAK_ORD && !brokeShown) {
        out.push('      ⚠ banked before the 1.008 probe-key change — any measurement');
        out.push('        it refers to is not comparable to one taken today.');
        brokeShown = true;
      }
      out.push('');
    }

    out.push(this._tdInstructions());
    this._report('TODO — banked by former sessions', out.join('\n'));
  },

  _tdByCategory() {
    const groups = TodoBank.byCategory(false);
    const keys = Object.keys(groups).sort();
    if (!keys.length) return this._report('TODO', 'nothing open.');
    const out = [];
    for (const k of keys) {
      const rows = groups[k].sort((x, y) => x.ord - y.ord);
      out.push(`${k.toUpperCase()} (${rows.length})`);
      for (const r of rows) out.push(`  ${r.id.slice(0, 8)} ${r.version.padEnd(9)} ${r.text}`);
      out.push('');
    }
    out.push(this._tdInstructions());
    this._report('TODO by category', out.join('\n'));
  },

  // → ai_todo.md#bysettle
  _tdBySettle() {
    const groups = TodoBank.bySettle(false);
    const order = [...SETTLE, 'UNDECLARED'].filter(k => groups[k]?.length);
    if (!order.length) return this._report('TODO', 'nothing open.');
    const out = [];
    for (const k of order) {
      out.push(`${k} (${groups[k].length})`);
      for (const r of groups[k]) out.push(`  ${r.id.slice(0, 8)} ${r.version.padEnd(9)} ${r.text}`);
      out.push('');
    }
    out.push('grep before reading, reading before running, running before the device.');
    this._report('TODO by what would settle it', out.join('\n'));
  },

  // → ai_todo.md#mine
  // WHAT CAN BE CLEARED WITHOUT NOON AND WITHOUT THE PHONE. The point of the
  // whole second axis: these can be worked before a session starts, and the
  // rest cannot be worked by the model at all.
  _tdMine() {
    const rows = TodoBank.all()
      .filter(r => !r.done && (r.settle === 'GREP' || r.settle === 'GATE'))
      .sort((x, y) => (x.ord - y.ord) || (x.at - y.at));
    if (!rows.length) return this._report('TODO', 'nothing open is settleable by grep or gate. Declare some with `todo settle <id> <kind>`.');
    const out = rows.map(r => `${r.settle.padEnd(5)} ${r.id.slice(0, 8)} ${r.version.padEnd(9)} ${r.text}` +
      (r.verify ? `\n      verify: ${r.verify}` : '\n      verify: NONE'));
    out.push('');
    out.push('POCO and RULING items are deliberately absent — neither can be settled here.');
    this._report('TODO settleable without the device', out.join('\n'));
  },

  _tdSetSettle(id, kind) {
    if (!id || !kind) return this._say(`todo settle <id> <${SETTLE.join('|')}>`, 'bad');
    const r = TodoBank.setSettle(id, kind);
    if (!r) return this._say(`todo settle: no item '${id}', or '${kind}' is not one of ${SETTLE.join(', ')}`, 'bad');
    this._say(`${r.id.slice(0, 8)} settled by ${r.settle}`, 'good');
  },

  // → ai_todo.md#check
  // EXAMINING IS NOT FINISHING. The common case — looked at it, still open —
  // had no way to be recorded, which is exactly how an item stays on the list
  // for four sessions after it was answered.
  _tdCheck(id, verdict, note) {
    if (!id || !verdict) return this._say(`todo check <id> <${VERDICTS.join('|')}> [note]`, 'bad');
    const r = TodoBank.check(id, verdict, (note || []).join(' '));
    if (!r) return this._say(`todo check: no item '${id}', or '${verdict}' is not one of ${VERDICTS.join(', ')}`, 'bad');
    const ended = r.checkedVerdict === 'FIXED' || r.checkedVerdict === 'PREMISE-FALSE';
    this._say(
      `${r.id.slice(0, 8)} examined at ${r.checkedVersion}: ${r.checkedVerdict}` +
      (ended ? ' — item ended, and kept. A false premise is a result about the backlog, not a deletion.' : ' — still open, and now dated.'),
      'good');
  },

  _tdAdd(words) {
    const text = (words || []).join(' ').trim();
    if (!text) return this._say('todo add <text> — nothing to bank', 'bad');
    let cat = 'idea';
    const m = text.match(/^(\w+):\s*(.+)$/);
    let body = text;
    if (m && CATEGORIES.includes(m[1].toLowerCase())) { cat = m[1].toLowerCase(); body = m[2]; }
    const row = TodoBank.add(body, cat);
    if (!row) return this._say('todo: the bank refused it — storage may be full', 'bad');
    this._say(`banked ${row.id.slice(0, 8)} · ${row.category} · ${row.version}`, 'good');
  },

  // → ai_todo.md#done
  // TICKING IS NOT CLOSING. This marks the item tested in the app; closing is a
  // rename in the docs repo (todo_claude.md §6) and nothing in here can do it.
  // Saying so at the moment of the tick is the only place anyone will read it.
  _tdDone(id) {
    if (!id) return this._say('todo done <id> — the first 8 characters are enough', 'bad');
    const r = TodoBank.toggle(id);
    if (!r) return this._say(`todo: no item starting '${id}'`, 'bad');
    this._say(
      `${r.done ? 'ticked' : 'un-ticked'} ${r.id.slice(0, 8)} — ${r.text}\n` +
      (r.done ? 'ticked here means TESTED, not closed. Closing is a rename in the docs repo.' : ''),
      'good');
  },

  // → ai_todo.md#instructions
  // THE INSTRUCTIONS TRAVEL WITH THE LIST. Put them in a rules file and they
  // are read at boot, days before the list is opened; printed here they are
  // read at the moment they apply, by whoever is about to work an item.
  _tdInstructions() {
    return [
      '--- how to work this list ---',
      'Every item is a QUESTION, not an order (CLAUDE.md §7). It may already be',
      'fixed. Verify first, then say which it was — a stale todo costs more than',
      'a missing one.',
      '',
      'Check the item against its build, not against today. Anything banked',
      'before 1.008 predates the probe-key change and its measurements are not',
      'comparable. Say UNKNOWN rather than compare across that line.',
      '',
      'Do not close an item from here. `todo done` records that it was TESTED.',
      'Closing is a rename in the docs repo and happens nowhere else.',
      '',
      'Never restate a prime goal or target number from memory. to_todo.md line 1',
      'says whether one exists at all, and it has been wrong before.',
      '',
      'This list is past tense. The CHECKLIST button is present tense — this',
      'session\'s owed checks. They never share a list, because checks reset',
      'and these must not.',
    ].join('\n');
  },

  // → ai_todo.md#paint
  // THE BUTTON WEARS THE CARRY COUNT. A door with a number on it gets opened;
  // a door labelled TODO does not, which is how a complete bank sat with no
  // reader for as long as it did.
  _paintTodo() {
    const b = this._todoBtn;
    if (!b) return;
    let carry = 0, open = 0;
    try { const s = TodoBank.stats; carry = s.carry; open = s.open; } catch (_) {}
    b.textContent = carry > 0 ? `TODO ${carry}` : (open > 0 ? `TODO ${open}` : 'TODO');
    b.style.color = carry > 0 ? 'rgba(255,206,120,0.95)' : 'rgba(190,215,240,0.9)';
    b.style.borderColor = carry > 0 ? 'rgba(255,206,120,0.45)' : 'rgba(127,216,255,0.28)';
    b.title = carry > 0
      ? `${carry} item${carry === 1 ? '' : 's'} carried from earlier builds`
      : 'Todos banked by former sessions';
  },
};

export default todo;
