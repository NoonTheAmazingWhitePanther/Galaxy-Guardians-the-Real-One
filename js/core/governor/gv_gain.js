// → gv_gain.md#file
// @role: THE GAIN TREE — a master is a MULTIPLIER over a group, neutral at 1, and it is applied when a knob is READ and never written into it. Master Volume scales the panel masters; a panel master scales its knobs; ratios survive because nothing is ever baked

/* → gv_gain.md#why
 * THE RULING. A master is not a position setter and not a step offset. It is a
 * desk fader: turn it and everything under it rises together, keeping the
 * ratios between its members, and it may push them PAST their declared max —
 * ×2 means twice, not "clamped to the top of the slider".
 *
 * ═══ WHY GAIN IS NEVER WRITTEN INTO A KNOB ════════════════════════════════
 *
 * The obvious build multiplies every member's value on the way in. It is
 * wrong three times over and each one is silent:
 *
 *   1  THE BASE IS DESTROYED. After value = value × 2 there is no record of
 *      what the person actually set, so ×2 then ×0.5 is not a return trip —
 *      it is two lossy operations that happen to land near where you started.
 *   2  RATIOS DRIFT. Every bake rounds to the knob's step. A section swept up
 *      and down a few times has silently rewritten the relationships the
 *      master exists to preserve.
 *   3  isManual FLOODS. A write marks a knob manual, so one master turn marks
 *      the whole section touched: the master page stops dimming defaults, and
 *      encodeKnobs() — sparse ON PURPOSE, carrying only hand-set knobs —
 *      starts carrying 26 entries for one finger movement, which swells every
 *      K1 string and every byte map export made afterwards.
 *
 * So the knob's value stays exactly what the hand set. get() multiplies on the
 * way out. Neutral is 1 and neutral is a no-op: with every master at 1 this
 * file changes nothing about any reading, which is what lets it exist on the
 * hot path at all (ru_01 — the instrument must not change the experiment).
 *
 * ═══ THE FLAT FACTOR MAP ══════════════════════════════════════════════════
 *
 * The tree is three deep, but resolving a tree per read on the frame path is
 * not acceptable on a Pi (ru_04). So the tree is folded into ONE flat map,
 * key → total multiplier, and refolded only when a master MOVES — which is a
 * thumb event, not a frame event.
 *
 * When nothing is off neutral the map is empty and _active is false, and the
 * read path is a single boolean test.
 */

const NEUTRAL = 1;

/* → gv_gain.md#membership
 * MEMBERSHIP IS SUPPLIED, NOT DISCOVERED. This file lives in core and the
 * panel grouping lives in the debug catalogue; core importing debug would
 * close a cycle and make the engine depend on a surface it must run without.
 * So whoever knows the groups registers them. Until something does, there are
 * no groups, every gain is neutral, and the read path is inert — which is the
 * correct state for a build that never opens the master page. */
const _groups = new Map();      // groupId -> { parent, keys:[] }
const _gain   = new Map();      // groupId -> multiplier
let   _factor = new Map();      // knobKey -> total multiplier   (folded)
let   _active = false;

/* The root. Named as an address because it is one — it keys persisted data the
 * moment gains are saved, and ru_11 says an address is not a label. */
export const MASTER = '@master';

/* → gv_gain.md#refold
 * TWO FAULTS THIS SHAPE REPLACES, BOTH FOUND BY THE MASTER HARNESS.
 *
 *   1  THE ROOT WAS SKIPPED AS A GROUP AND APPLIED AS A BLANKET. The first
 *      version did `if (id === MASTER) continue;` and then multiplied every
 *      other group by the root gain. The numbers were right for a knob inside
 *      a group and the root's OWN member list was never read — a declaration
 *      that existed in the data and did nothing, which is worse than an absent
 *      one because it reads as wired.
 *
 *   2  A SOLO KNOB FELL OUT OF THE TREE. A section of one has no generated
 *      master, so it is registered as a direct member of the root — it IS its
 *      own master (km_master.md#why). The blanket only reached knobs THROUGH a
 *      group, so Master Volume moved twenty sections and silently left five
 *      knobs where they were.
 *
 * So the root is now an ordinary group whose parent is null, and the walk
 * multiplies every step including it. One rule, no special case.
 *
 * A SYNTHETIC member is not written to the factor map. Root's members are the
 * masters, and a generated master is not a knob anybody reads through get().
 *
 * THE TEST IS THE NAMESPACE, NOT "IS THIS A GROUP". The first version skipped
 * any member that was also a group id, which is wrong the moment the ruling's
 * middle tier exists: a real knob may HEAD a sub-group and still be a knob, so
 * it is a group id and must still take its parent's gain. Skipping it left the
 * head of every sub-group as the one member its section master did not move.
 * Generated masters live under '@' precisely so they can be told apart from
 * knobs by their address (km_master.md#why) — so ask the address. */
const SYNTHETIC = (k) => typeof k === 'string' && k.charCodeAt(0) === 64;  // '@'
function refold() {
  _factor = new Map();
  _active = false;

  for (const [id, g] of _groups) {
    let m = _gain.get(id) ?? NEUTRAL;
    let p = g.parent, guard = 0;
    while (p && guard++ < 8) {
      m *= _gain.get(p) ?? NEUTRAL;
      p = _groups.get(p)?.parent;
    }
    if (m === NEUTRAL) continue;
    for (const k of g.keys) {
      if (SYNTHETIC(k)) continue;            // a generated master, not a knob
      _factor.set(k, (_factor.get(k) ?? NEUTRAL) * m);
    }
  }

  for (const v of _factor.values()) if (v !== NEUTRAL) { _active = true; break; }
}

export const Gain = {
  get active() { return _active; },
  get MASTER()  { return MASTER; },

  /* → gv_gain.md#define
   * One producer per group. Re-defining a group REPLACES its key list rather
   * than merging: a merge would let a stale membership from an earlier build
   * survive a rename and quietly keep scaling a knob nobody thinks is in the
   * group. */
  define(groupId, keys, parent = MASTER) {
    _groups.set(groupId, { parent, keys: Array.from(keys || []) });
    refold();
  },

  groups() { return [..._groups.keys()]; },
  members(groupId) { return _groups.get(groupId)?.keys ?? []; },

  gain(groupId) { return _gain.get(groupId) ?? NEUTRAL; },

  /* → gv_gain.md#set
   * THE ONLY WRITER OF A GAIN, and it writes no knob. A master at exactly
   * NEUTRAL is DELETED rather than stored as 1, so "is anything off neutral"
   * stays a question about the map's size and not a scan of its values. */
  set(groupId, m) {
    const v = Number(m);
    if (!Number.isFinite(v) || v < 0) return false;
    if (v === NEUTRAL) _gain.delete(groupId); else _gain.set(groupId, v);
    refold();
    return true;
  },

  reset(groupId) { return this.set(groupId, NEUTRAL); },
  resetAll() { _gain.clear(); refold(); },

  factor(key) { return _active ? (_factor.get(key) ?? NEUTRAL) : NEUTRAL; },

  /* → gv_gain.md#apply
   * THE READ. Two things it deliberately does NOT do:
   *
   *   IT DOES NOT CLAMP. The ruling is that a master may push a knob past its
   *   usual range. Clamping here would silently turn ×2 into ×1.4 for whichever
   *   members happened to be near their ceiling — and that is exactly the
   *   ratio-breaking the master exists to avoid.
   *
   *   IT DOES NOT LIFT A ZERO. 0 × anything is 0, so a knob at zero stays at
   *   zero while its neighbours double. That is correct desk behaviour — a
   *   muted channel is not un-muted by the group fader — and it is stated here
   *   because on this engine a 0 frequently means OFF, and a section master
   *   will therefore leave every off knob behind. That is a feature only for
   *   as long as somebody knows about it. */
  apply(key, value) {
    if (!_active || typeof value !== 'number') return value;
    const f = _factor.get(key);
    return f === undefined || f === NEUTRAL ? value : value * f;
  },

  /* What a session should be able to ask without opening anything. */
  report() {
    const off = [];
    for (const [id, m] of _gain) off.push({ group: id, gain: m, members: this.members(id).length });
    return { active: _active, offNeutral: off, groups: _groups.size, scaled: _factor.size };
  },
};

export default Gain;
