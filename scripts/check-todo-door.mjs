// check-todo-door.mjs — the button that must not close the window it is in.
//
// TodoBank shipped complete and sat unreachable: no button, no panel, no door.
// The surface added on top of it therefore has two jobs, and this gate is
// about both. It must OPEN — the bank's rows have to reach a reader — and it
// must not DISMISS, because every other surface in this console mounts an
// overlay and an overlay owns a close path.
//
// GATE INDEPENDENCE (P.6): the dismissal property is checked as SOURCE TEXT,
// not by calling the tap and seeing whether a window survived. Calling it
// would need the whole console standing, and a console that failed to stand
// would read as a pass. Text cannot be fooled that way: if the file contains
// no close call, no code path in it can close anything.
//
//   node scripts/check-todo-door.mjs

import { readFileSync } from 'node:fs';

const bad = [], ok = [];
const claim = (c, m) => (c ? ok : bad).push(m);

const R = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const DOOR  = R('../js/debug/ai/ai_todo.js');
const SHELL = R('../js/debug/ai/ai_shell.js');
const BARREL = R('../js/debug/de_ai-console.js');
const BANK  = R('../js/debug/history/hi_todo.js');

// ── 1 · THE DOOR EXISTS AND IS ASSEMBLED ──────────────────────────────────
claim(/_todoBtn\s*=\s*mkBtn\('TODO'/.test(SHELL), 'the shell declares a TODO button');
claim(/this\._todoTap\(\)/.test(SHELL), 'the TODO button calls _todoTap');
claim(/_todoTap\(\)\s*\{/.test(DOOR), 'the door defines _todoTap');
claim(/import \{ todo \} from '\.\/ai\/ai_todo\.js'/.test(BARREL), 'the barrel imports the part');
claim(/\btodo\b/.test(BARREL.split('const PARTS')[1] || ''), 'the part is listed in PARTS');
claim(/this\._paintTodo\?\.\(\)/.test(SHELL), 'the shell paints the button after mounting it');

// ── 2 · THE DISMISSAL PROPERTY ────────────────────────────────────────────
// This is the whole reason the file is written the way it is.
const strip = (s) => s.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
const code = strip(DOOR);
for (const pat of [/\.close\s*\(/, /\bclose\s*\(\s*\)/, /_shell\?\.close/, /remove\s*\(\s*\)/, /\.hidden\s*=/, /display\s*:\s*none/]) {
  claim(!pat.test(code), `the door contains no ${pat.source} — it cannot dismiss anything`);
}
claim(!/document\.createElement/.test(code), 'the door mounts no element, so it owns no dismissal path');
claim(/_report\(/.test(code), 'the door writes into the transcript instead');

// ── 3 · PAST TENSE, NOT PRESENT ───────────────────────────────────────────
claim(/CHECKLIST button is present tense/.test(DOOR),
  'the door states the CHECKLIST/TODO split where a reader will meet it');
claim(!/CheckList|_CheckList/.test(code),
  'the door never reads the checklist — two surfaces, never one list');

// ── 4 · THE BANK'S OWN LAW ────────────────────────────────────────────────
claim(/ord:\s*VERSION_ORDINAL/.test(BANK), 'every banked row carries the ordinal it was written on');
claim(/r\.ord\s*<\s*VERSION_ORDINAL/.test(BANK), 'CARRY is open items below the current ordinal');
claim(/CARRY \$\{s\.carry\}/.test(DOOR), 'CARRY is the first line printed, ahead of any count');

// ── 5 · SORT AND STAMP, ON REAL ROWS ──────────────────────────────────────
// A localStorage shim, so the bank is exercised rather than described.
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
globalThis.window = undefined;

const { TodoBank, SETTLE, VERDICTS } = await import('../js/debug/history/hi_todo.js');
const { VERSION_ORDINAL } = await import('../js/core/co_version.js');

// THE FIXTURE MUST DISCRIMINATE. The item with the oldest ordinal is the one
// added LAST, so insertion order and build order genuinely disagree and a
// sort by timestamp cannot pass by accident.
TodoBank.add('genuinely current', 'idea');
TodoBank.add('pre probe-key change', 'bug');
TodoBank.add('oldest, twelve builds back', 'perf');
const all = JSON.parse(store.get('gg-todo-bank'));
// EVERY FIXTURE ORDINAL IS RELATIVE TO THE CURRENT ONE, AND THE ONE THAT WAS
// NOT IS WHY THIS GATE WENT RED.
//
// all[1] used to be hardcoded to 21007 — an ERA-2 ordinal, from the
// SuperHorsePirate 2xxxx series. Era 4 numbers from 41000, so the moment the
// era bumped, 21007 stopped being a middle value and became smaller than
// anything in the tree. The item meant to sit in the middle sorted FIRST, the
// item meant to be oldest sorted second, and three claims failed together
// while the sort under test was correct the whole time.
//
// A gate red for its own fixture is worse than one that is merely wrong: it
// accuses the subject, and the subject is what gets looked at. ru_06.
all[1].ord = VERSION_ORDINAL - 1;  all[1].version = '1.007b';
all[2].ord = VERSION_ORDINAL - 12; all[2].version = '1.004';
store.set('gg-todo-bank', JSON.stringify(all));

const sorted = TodoBank.all().filter(r => !r.done).sort((x, y) => (x.ord - y.ord) || (x.at - y.at));
claim(sorted[0].text === 'oldest, twelve builds back',
  'the oldest ordinal sorts first, not the oldest timestamp');
claim(sorted[sorted.length - 1].text === 'genuinely current',
  'the newest item sorts last');
claim(sorted[0].version === '1.004',
  'a carried entry reports the build it was banked on, not today');

const st = TodoBank.stats;
claim(st.carryAged === 2, `carryAged counts both aged entries and neither current one (${st.carryAged})`);
claim(st.carry === 2, `CARRY starts equal to carryAged when nothing has been examined (${st.carry})`);
claim(st.oldest === '1.004', `the oldest open build is reported (${st.oldest})`);

// ── 6 · CAN-FAIL ──────────────────────────────────────────────────────────
{
  // An item with no text is refused. A blank row would inflate CARRY forever
  // and could never be tested, which is the one thing this list must never do.
  const before = TodoBank.all().length;
  TodoBank.add('   ', 'bug');
  TodoBank.add('', 'bug');
  claim(TodoBank.all().length === before, 'CAN-FAIL: an empty todo is refused by the bank');
}
{
  // Sorting by date instead of ordinal must be detectable — if it were not,
  // §5 would pass on an accident of insertion order.
  const byDate = TodoBank.all().filter(r => !r.done).sort((x, y) => x.at - y.at);
  claim(byDate[0].text !== 'oldest, twelve builds back',
    'CAN-FAIL: date order and ordinal order genuinely disagree in this fixture');
}
{
  // A ticked item must leave the open list, or CARRY never falls and the
  // number the whole surface leads with is decoration.
  const target = TodoBank.all().find(r => r.ord < VERSION_ORDINAL);
  const carryBefore = TodoBank.stats.carry;
  TodoBank.toggle(target.id);
  claim(TodoBank.stats.carry === carryBefore - 1,
    `CAN-FAIL: ticking a carried item lowers CARRY (${carryBefore} → ${TodoBank.stats.carry})`);
  claim(TodoBank.all().find(r => r.id === target.id).doneVersion !== null,
    'CAN-FAIL: a ticked item records the build it was tested on');
}
{
  // The probe-key warning must be conditional. A warning printed on every row
  // is a warning nobody reads.
  claim(/r\.ord\s*<\s*PROBE_BREAK_ORD/.test(code),
    'CAN-FAIL: the 1.008 warning is gated on the ordinal, not printed unconditionally');
  claim(/PROBE_BREAK_ORD\s*=\s*21008/.test(code), 'the 1.008 line is the ordinal, stated once');
}

// ── 7 · THE SECOND AXIS: WHAT WOULD SETTLE IT ─────────────────────────────
claim(SETTLE.join(',') === 'GREP,GATE,POCO,RULING', 'the settlement ladder is grep, gate, device, ruling — in that order');
claim(VERDICTS.includes('PREMISE-FALSE'), 'PREMISE-FALSE is a recordable verdict, not a deletion');
{
  const target = TodoBank.all().find(r => !r.done && r.ord < VERSION_ORDINAL);
  claim(TodoBank.setSettle(target.id, 'grep')?.settle === 'GREP', 'setSettle accepts a lowercase kind and stores it upper');
  claim(TodoBank.setSettle(target.id, 'wishful') === null, 'setSettle refuses a kind that is not on the ladder');
}
{
  // What the model can clear alone, separated from what it cannot.
  const before = TodoBank.stats.mine;
  const poco = TodoBank.all().find(r => !r.done && !r.settle);
  TodoBank.setSettle(poco.id, 'POCO');
  claim(TodoBank.stats.mine === before, 'a POCO item never counts toward what can be settled here');
  const groups = TodoBank.bySettle(false);
  claim((groups.POCO || []).length === 1, 'bySettle groups the device item on its own');
}

// ── 8 · EXAMINED IS NOT FINISHED ──────────────────────────────────────────
// The W.3 fault: an item answered four sessions before anyone noticed, because
// looking at it left no trace.
{
  const target = TodoBank.all().find(r => !r.done && r.ord < VERSION_ORDINAL);
  const carryBefore = TodoBank.stats.carry;
  const agedBefore = TodoBank.stats.carryAged;
  const r = TodoBank.check(target.id, 'still-open', 'looked, nothing moved');
  claim(r?.checkedVerdict === 'STILL-OPEN', 'a verdict is recorded in upper case');
  claim(r.checkedOrd === VERSION_ORDINAL, 'the examination is stamped with the build that did it, not the build that wrote it');
  claim(r.ord !== r.checkedOrd, 'writing and looking are two different dates on one row');
  claim(r.done === false, 'STILL-OPEN examines without finishing');
  claim(TodoBank.stats.carry === carryBefore - 1,
    `CARRY falls when an aged item is EXAMINED, not only when it is finished (${carryBefore} → ${TodoBank.stats.carry})`);
  claim(TodoBank.stats.carryAged === agedBefore, 'carryAged is unmoved by an examination — the item is still old');
}
{
  const t = TodoBank.all().find(r => !r.done && r.checkedVerdict === null);
  const r = TodoBank.check(t.id, 'PREMISE-FALSE', 'the button never existed');
  claim(r.done === true, 'PREMISE-FALSE ends the item');
  claim(TodoBank.all().some(x => x.id === r.id), 'CAN-FAIL: a false premise is KEPT, never removed from the bank');
  claim(r.checkedVerdict === 'PREMISE-FALSE' && r.doneVersion, 'the row says both that it ended and why');
}
{
  claim(TodoBank.check('nosuchid', 'FIXED') === null, 'check refuses an unknown id');
  const any = TodoBank.all()[0];
  claim(TodoBank.check(any.id, 'PROBABLY') === null, 'CAN-FAIL: an invented verdict is refused, so the vocabulary cannot drift');
}

// ── 9 · A TODO WITH NO VERIFY IS A WISH ───────────────────────────────────
{
  const before = TodoBank.stats.wishes;
  TodoBank.add('make it faster', 'perf');
  claim(TodoBank.stats.wishes === before + 1, 'an item with no verify line is counted as a wish');
  TodoBank.add('cut accumulate cost', 'perf', { verify: 'render.accumulate avg falls at regions>1 on the POCO', settle: 'POCO' });
  claim(TodoBank.stats.wishes === before + 1, 'an item WITH a verify line is not counted as a wish');
  claim(/verify: NONE — this is a wish/.test(DOOR), 'the door prints the wish warning on the row itself');
}

for (const m of ok)  console.log('  PASS ', m);
for (const m of bad) console.log('  FAIL ', m);
console.log(`  ${ok.length} PASS · ${bad.length} FAIL`);
console.log(`
  It proves the door opens, sorts by build, and owns no dismissal path.
  It does NOT prove the reported quit is fixed — that fault was never
  reproduced, and a control that cannot close anything is a precaution,
  not a diagnosis.
`);
process.exit(bad.length ? 1 : 0);
