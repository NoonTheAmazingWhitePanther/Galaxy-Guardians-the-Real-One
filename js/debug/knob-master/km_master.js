// → km_master.js
// @role: THE GENERATED MASTERS — one master knob per section of TWO OR MORE manuals, none for a section of one, and one Master Volume over all of them. A master is a knob whose value IS the gain over its group

import { Gain, MASTER } from '../../core/co_governor.js';

/* → km_master.md#why
 * THE RULING, BUILT.
 *
 *   A manual is a knob. Every manual sits under a section. A section of two or
 *   more gets a MASTER knob generated over it — it does not exist in gv_knobs.js
 *   and is made here, the way the old panels made theirs. It holds the whole
 *   group in ratio: move it and every member rises or falls together, past the
 *   declared range if that is where the multiplier lands. Master Volume sits
 *   over the group masters and moves them the same way.
 *
 * ═══ A SECTION OF ONE GETS NO MASTER ══════════════════════════════════════
 *
 * "If there is only one then it becomes its own master — there is no need for
 * two." That is not only tidiness, it is ru_08. A master over a single knob is
 * a SECOND control writing one value: two producers, and the pair drift the
 * first time anything sets one of them without the other. Five sections are in
 * this state today — CYCLE, EXPORT CONFIG, PANEL GRID, RENDER PULSE, SURFACE —
 * and each is marked selfMaster so the page can say so instead of drawing a
 * dead second dial.
 *
 * ═══ WHY THE MASTERS ARE NOT ADDED TO THE KNOB TABLE ══════════════════════
 *
 * The tempting build registers each generated master as a real ManualOverrides
 * entry, which buys undo, persistence and panel binding for free. It also
 * breaks the archive.
 *
 * knobFingerprint() hashes the ORDERED KEY NAMES of KnobList and carries the
 * count. Adding 22 masters moves the count and the hash, so by_codec REFUSES
 * every K1 and D1 string ever emitted before today — correctly, loudly, and
 * for a change that has nothing to do with the knobs those strings describe.
 * The byte map would be invalidated the day after it was first exported.
 *
 * So masters live in their own namespace, '@g:' and '@master', outside the
 * knob table. They are knobs to this page and to Gain; they are not rows in
 * the encoded catalogue, and the fingerprint does not move.
 *
 * THEIR VALUE IS THE GAIN. A master does not shadow its members and does not
 * follow them: it reads Gain.gain(id) and writes Gain.set(id, v), and Gain
 * never writes a member's value (gv_gain.md#why). That is what makes the whole
 * thing reversible — turn every master back to 1 and every knob is exactly the
 * number the hand set.
 */

export const GROUP_PREFIX = '@g:';
export const MASTER_MIN = 0;
export const MASTER_MAX = 4;
export const NEUTRAL = 1;

/* → km_master.md#taper
 * UNITY SITS AT THE MIDDLE OF THE SWEEP, NOT AT A QUARTER OF IT.
 *
 * A master runs 0..4 with neutral at 1, so a linear rotary would put unity a
 * quarter turn in and give three quarters of the thumb travel to boost and one
 * quarter to everything below unity. A desk does not do that, and the reason
 * is not taste: cut and boost are equally used, so they get equal travel.
 *
 * Two straight segments, not a curve. A log taper reads better on paper and is
 * impossible to land exactly on 1 with a thumb — and 1 is the only value on
 * this control that has to be exact, because it is the one that means
 * "unchanged".
 */
export function gainToFrac(g) {
  const v = Number.isFinite(g) ? g : NEUTRAL;
  if (v <= NEUTRAL) return Math.max(0, v / NEUTRAL) * 0.5;
  return 0.5 + Math.min(1, (v - NEUTRAL) / (MASTER_MAX - NEUTRAL)) * 0.5;
}

export function fracToGain(f) {
  const t = Math.max(0, Math.min(1, f));
  if (t <= 0.5) return t * 2 * NEUTRAL;
  return NEUTRAL + (t - 0.5) * 2 * (MASTER_MAX - NEUTRAL);
}

/* The root is a group like any other; its members are the group masters. */
export const ROOT = MASTER;

/* → km_master.md#ls
 * ONE ADDRESS, ru_11. A stored gain is persisted user data — it is what the
 * person set the desk to — so W.PREFS applies and it must survive a refresh.
 * Renaming this key orphans every saved desk with no error and every gate
 * green, which is the whole reason ru_11 exists.
 *
 * PERSISTENCE LIVES HERE AND NOT IN gv_gain.js. Gain is a value; saving it is
 * a policy. Core is not made to depend on a storage decision it has no opinion
 * about, and a headless run of gv_gain needs no localStorage shim to work.
 *
 * THE GROUP ID IS ITSELF AN ADDRESS. '@g:CACHE' is derived from a PANEL TITLE,
 * so renaming a panel silently orphans that section's saved gain. That is a
 * real hole and it is named rather than papered over: a load that finds a key
 * with no matching section DROPS it and counts it, so the count is visible
 * instead of the gain quietly not applying. */
const LS_GAINS = 'gg-knob-gains';

export const KnobMasters = {

  _sections: [],       // → km_master.md#knobmasters
  _lastLoad: null,

  /* → km_master.md#build
   * ONE PRODUCER OF THE GROUPING. Called with the catalogue rows the page
   * already has; this file does not re-harvest panels and must never be
   * allowed to, or the master page and the panels can disagree about which
   * knob is in which section (km_catalog.md#harvest, inherited). */
  build(rows) {
    this._sections = [];
    const bySection = new Map();
    for (const r of rows || []) {
      if (!bySection.has(r.panel)) bySection.set(r.panel, []);
      bySection.get(r.panel).push(r);
    }

    const masterIds = [];
    for (const [panel, members] of bySection) {
      const solo = members.length < 2;
      const id = solo ? null : GROUP_PREFIX + panel;
      this._sections.push({
        panel, members, solo,
        id,
        // A section of one names the knob that IS its master, so the page can
        // say "this knob is its own master" rather than leaving a blank.
        selfMaster: solo ? members[0].key : null,
      });
      if (solo) {
        // ITS OWN MASTER, SO IT IS A DIRECT MEMBER OF THE ROOT. Master Volume
        // is connected to the masters; a solo knob is one, so leaving it out
        // would move twenty sections and quietly skip five knobs.
        masterIds.push(members[0].key);
        continue;
      }
      Gain.define(id, members.map(m => m.key), ROOT);
      masterIds.push(id);
    }

    /* → km_master.md#root
     * MASTER VOLUME IS CONNECTED TO THE GROUP MASTERS, NOT TO THE KNOBS.
     *
     * Gain folds the tree into a flat per-knob multiplier, so wiring the root
     * to every knob directly would produce the same numbers TODAY and the wrong
     * ones the moment a knob sits in two groups: it would take the root twice,
     * once through each group and once directly. The root's members are the
     * masters, exactly as ruled.
     */
    Gain.define(ROOT, masterIds, null);

    // LAST, AND ONLY AFTER EVERY GROUP EXISTS.
    this._lastLoad = this.load();
    return this._sections;
  },

  /* → km_master.md#save
   * Called after every master move. Neutral gains are not written — the file
   * that stores twenty-two 1.00s is a file that says nothing and grows anyway. */
  save() {
    const out = {};
    for (const s of this._sections) {
      if (!s.id) continue;
      const g = Gain.gain(s.id);
      if (g !== NEUTRAL) out[s.id] = g;
    }
    const r = Gain.gain(ROOT);
    if (r !== NEUTRAL) out[ROOT] = r;
    try {
      if (Object.keys(out).length) localStorage.setItem(LS_GAINS, JSON.stringify(out));
      else localStorage.removeItem(LS_GAINS);
      return true;
    } catch (_) { return false; }
  },

  /* → km_master.md#load
   * Called by build(), AFTER the groups are defined — a gain set on a group
   * that does not exist yet is a gain that folds into nothing and is then
   * overwritten by the next save. Returns what it dropped so the page can say
   * so, because a section whose gain silently failed to load looks exactly
   * like a section nobody had touched. */
  load() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(LS_GAINS) || 'null'); } catch (_) {}
    if (!raw || typeof raw !== 'object') return { loaded: 0, dropped: [] };

    const known = new Set(this._sections.filter(s => s.id).map(s => s.id));
    known.add(ROOT);
    let loaded = 0; const dropped = [];
    for (const [id, g] of Object.entries(raw)) {
      if (!known.has(id)) { dropped.push(id); continue; }
      if (Gain.set(id, Number(g))) loaded++;
    }
    return { loaded, dropped };
  },

  sections() { return this._sections; },
  section(panel) { return this._sections.find(s => s.panel === panel) || null; },

  /* A master's value IS its gain. There is no second store. */
  gain(id) { return Gain.gain(id); },
  setGain(id, v) {
    const ok = Gain.set(id, Math.max(MASTER_MIN, Math.min(MASTER_MAX, v)));
    if (ok) this.save();
    return ok;
  },

  frac(id) { return gainToFrac(Gain.gain(id)); },
  setFrac(id, f) { return this.setGain(id, fracToGain(f)); },

  rootGain() { return Gain.gain(ROOT); },
  setRootGain(v) { return this.setGain(ROOT, v); },

  /* → km_master.md#label
   * A master at neutral says NOTHING, on purpose. "×1.00" on twenty-two dials
   * is twenty-two pieces of ink saying nothing happened, and it buries the one
   * that is off neutral. */
  label(id) {
    const g = Gain.gain(id);
    return g === NEUTRAL ? '' : `\u00d7${g < 10 ? g.toFixed(2) : g.toFixed(1)}`;
  },

  report() {
    return {
      sections: this._sections.length,
      mastered: this._sections.filter(s => !s.solo).length,
      solo:     this._sections.filter(s => s.solo).map(s => s.panel),
      root:     Gain.gain(ROOT),
      restored: this._lastLoad || { loaded: 0, dropped: [] },
      gain:     Gain.report(),
    };
  },
};

export default KnobMasters;
