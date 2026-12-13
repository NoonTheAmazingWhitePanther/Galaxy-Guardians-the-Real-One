// check-the-check.mjs — the gate on THE CHECK, and on every recipe beside it.
//
// ═══ WHY ══════════════════════════════════════════════════════════════════
//
// THE CHECK is the run that must happen before a zip is called complete. A
// twenty-minute run with one bad line in it is twenty minutes spent finding
// out that a line was bad. Every failure this file catches is a failure that
// would otherwise be discovered on the device, at minute fourteen, by a human
// holding a phone.
//
// It is entirely STATIC — no canvas, no rAF, no timers, nothing sampled. Every
// claim is a property of the TEXT, so it is deterministic and 5 consecutive
// runs is a sufficient statement of it (/CLAUDE.md 6.1).
//
// ═══ WHAT IT CLAIMS ═══════════════════════════════════════════════════════
//
//   1. EVERY VERB HAS A BODY. A row in VERBS with no `cmd_<name>` anywhere in
//      js/debug/ai/ is a key on the piano that types a word the dispatcher
//      does not know. `help` would list it; tapping it would fail.
//   2. EVERY BODY HAS A ROW. The mirror. A cmd_ with no VERBS row is
//      unreachable from `help` and from the piano — findable only by someone
//      who already knew it was there.
//   3. EVERY RECIPE LINE STARTS WITH A DECLARED VERB.
//   4. EVERY `run <id>` NAMES A REAL RECIPE, and never itself.
//   5. EVERY `knob <key>` KEY IS DECLARED in gv_knobs.js. THIS IS THE ONE
//      THAT MATTERS. ManualOverrides.set() opens `if (this[key] !==
//      undefined)`, so an undeclared key reads its AUTO default forever and
//      swallows every write in silence. queOpsPostLane shipped four times as
//      a feature nobody could switch on and no gate caught it, because the
//      gate asserted the DEFAULT was 0 — the one property a missing knob and
//      a working knob share. /CLAUDE.md 6.2.
//   6. EVERY KNOB SET IS RELEASED TO auto before the script ends. A trial
//      value that persists is vault residue: it becomes an invisible MANUAL
//      lock on the next session's governors, and `residue` will find nine of
//      them again.
//   7. EVERY KNOB SET IS READ BACK. `knob x 1` on its own proves nothing at
//      all. A bare `knob x` after it is the only line that can tell a knob
//      that took the write from a knob that ate it.
//
//   node scripts/check-the-check.mjs
//
// Exit 0 = every claim held. Exit 1 = a named claim did not.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

globalThis.window = globalThis;

const bad = [], ok = [], NOTES = [];
const claim = (cond, msg) => (cond ? ok : bad).push(msg);

// ── SOURCES ───────────────────────────────────────────────────────────────
// RECIPES and KNOBS are pure data and import under bare node. VERBS lives in
// ai_util.js next to browser imports, so it is read as TEXT rather than
// dragged through a DOM shim — a gate should depend on as little as it can.
const { RECIPES } = await import('../js/debug/maps/ma_ai-recipes.js');
const { KNOBS }   = await import('../js/core/governor/gv_knobs.js');

const AI_DIR   = 'js/debug/ai';
const utilSrc  = readFileSync(join(AI_DIR, 'ai_util.js'), 'utf8');

const VERBS = [...utilSrc.matchAll(/\{\s*name:\s*'([a-z0-9]+)'/g)].map(m => m[1]);
const VERBSET = new Set(VERBS);

// Every cmd_ body anywhere under js/debug/ai, at any depth.
const walk = (dir) => readdirSync(dir).flatMap((e) => {
  const p = join(dir, e);
  return statSync(p).isDirectory() ? walk(p) : (p.endsWith('.js') ? [p] : []);
});
const aiFiles = walk(AI_DIR);
const CMDS = new Set();
for (const f of aiFiles) {
  for (const m of readFileSync(f, 'utf8').matchAll(/\bcmd_([a-z0-9]+)\s*\(/g)) CMDS.add(m[1]);
}

const KNOBSET = new Set(Object.keys(KNOBS));
const IDS = new Set(RECIPES.map(r => r.id));

// ── 1 & 2 · THE VERB TABLE AND ITS BODIES AGREE BOTH WAYS ─────────────────
claim(VERBS.length > 0, `VERBS parsed from ai_util.js (${VERBS.length} rows)`);
for (const v of VERBS) claim(CMDS.has(v), `verb '${v}' has a cmd_${v} body`);
for (const c of CMDS) claim(VERBSET.has(c), `cmd_${c} has a VERBS row (reachable from help and the piano)`);

// ── 3-7 · EVERY RECIPE, WITH THE CHECK HELD TO THE STRICTEST OF THEM ──────
for (const r of RECIPES) {
  const setKeys = new Map();   // key -> { set:boolean, read:boolean, released:boolean }
  const touch = (k) => setKeys.get(k) || (setKeys.set(k, { set: false, read: false, released: false }), setKeys.get(k));

  for (const line of r.script) {
    const parts = String(line).trim().split(/\s+/);
    const verb  = parts[0];

    // 3 · the verb is declared
    claim(VERBSET.has(verb), `${r.id}: '${verb}' is a declared verb`);

    // 4 · run targets exist and are not self-referential
    if (verb === 'run') {
      claim(IDS.has(parts[1]), `${r.id}: run '${parts[1]}' names a real recipe`);
      claim(parts[1] !== r.id, `${r.id}: run does not call itself`);
    }

    // 5-7 · knobs
    if (verb === 'knob' && parts[1]) {
      const key = parts[1];
      claim(KNOBSET.has(key), `${r.id}: knob '${key}' is DECLARED in gv_knobs.js`);
      const rec = touch(key);
      if (parts.length < 3)                              rec.read = true;
      else if (String(parts[2]).toLowerCase() === 'auto') rec.released = true;
      else                                                rec.set = true;
    }
  }

  // ── 6 & 7 BIND `the-check` AND NOTHING ELSE, ON PURPOSE ─────────────────
  //
  // The first draft of this gate applied release-and-read-back to all 33
  // recipes and reported 61 FAILs. Every one of them was the gate's own
  // invention. `eye-aid`, `full-quality` and `lowest-quality` set a profile
  // and LEAVE it set — that is what a preference recipe is for, and
  // `quality-restore` is the release. Narrowing to "recipes that measure"
  // did not help, because full-quality measures the profile it just declared.
  //
  // The law Noon stated is about THE CHECK. Applying an unratified rule to
  // thirty-two recipes that predate it, and printing the result in red, is a
  // gate manufacturing defects — the exact failure mode /CLAUDE.md 6.1 was
  // written about, wearing the opposite colour.
  //
  // So the rest get a NOTE at the foot. Noon rules on whether it becomes law;
  // until then it is an observation, and it is labelled as one.
  if (r.id === 'the-check') {
    for (const [key, rec] of setKeys) {
      if (!rec.set) continue;
      claim(rec.released, `${r.id}: knob '${key}' is released to auto before the script ends`);
      claim(rec.read,     `${r.id}: knob '${key}' is READ BACK, not merely written`);
    }
  } else {
    for (const [key, rec] of setKeys) {
      if (rec.set && !rec.released) NOTES.push(`${r.id} leaves '${key}' set`);
    }
  }
}

// ── THE CHECK ITSELF EARNS TWO EXTRA CLAIMS ───────────────────────────────
// It is the one recipe with a law attached to it, so it is the one recipe
// whose SHAPE is asserted rather than only its syntax.
const check = RECIPES.find(r => r.id === 'the-check');
claim(!!check, `'the-check' exists in the recipe book`);
if (check) {
  const s = check.script;
  const has = (v) => s.some(l => String(l).trim().split(/\s+/)[0] === v);
  claim(s.filter(l => l.trim() === 'power').length >= 2,
    'the-check calls power TWICE — an anchor and a divide, or there is no rate');
  claim(s.filter(l => l.trim().startsWith('floor')).length >= 2,
    'the-check reads the floor TWICE — a run that cannot detect its own drift proves nothing');
  claim(has('mask'),   'the-check reads the mask — the reskip % has a source');
  claim(has('warm'),   'the-check warms the grid — a cold grid measures the wrong engine');
  claim(has('export'), 'the-check exports — a run that keeps nothing is a run you do twice');
  claim(s.indexOf('power') < s.findIndex(l => String(l).startsWith('run ms-')),
    'the-check anchors power BEFORE the loads, not after them');
}

// ── VERDICT ───────────────────────────────────────────────────────────────
for (const m of bad) console.log('  FAIL  ' + m);
if (NOTES.length) {
  console.log('\n  NOTE \u2014 recipes that leave a knob set. NOT a failure: a preference');
  console.log('  recipe is meant to persist, and `quality-restore` is its release.');
  console.log('  Listed so the release law can be ruled on rather than assumed.');
  const by = {};
  for (const n of NOTES) { const id = n.split(' ')[0]; (by[id] ||= []).push(n.split("'")[1]); }
  for (const [id, keys] of Object.entries(by)) console.log(`    ${id}: ${keys.length} knob(s)`);
}
console.log(`\n  ${ok.length} PASS \u00b7 ${bad.length} FAIL\n`);
process.exit(bad.length ? 1 : 0);
