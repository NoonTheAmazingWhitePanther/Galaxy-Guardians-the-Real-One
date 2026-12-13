// → km_catalog.md#file
// @role: THE MASTER CATALOG — every knob in the engine, once, joined to its documentation. NOTHING IS DECLARED HERE

import { KnobList }        from '../../ui/maps/ma_knob-list.js';
import { ManualOverrides } from '../../core/co_governor.js';
import { KNOBS }           from '../../core/governor/gv_knobs.js';
import { KnobInfo }        from '../de_knob-info.js';
import { KnobMasters }     from './km_master.js';

/* → km_catalog.md#harvest
 * THE HARVEST LAW, INHERITED. ma_knob-list.js already reads knobs out of the
 * same panel JSON that PanelLoader reads, so a knob has exactly one
 * declaration and the panel is it. This file does not add a second one and
 * must never be allowed to: the moment a knob is typed in here, the master
 * page and the panels can disagree, and the panel is right.
 *
 * BUT THE PANELS ARE NOT THE WHOLE TABLE. gv_knobs.js carries 185 knobs and
 * the 37 panel manifests surface fewer — a knob with no panel row exists,
 * is live, and is invisible. Those are exactly the ones this page was asked
 * for. So the catalog is a UNION of two producers with the roles declared:
 *
 *   KnobList  — knobs that a panel surfaces. Carries the spec (min/max/step,
 *               rungs), because the panel is where the spec is declared.
 *   KNOBS     — the full table. Contributes MEMBERSHIP and the default only.
 *
 * A knob present in both takes its spec from KnobList. A knob present only in
 * KNOBS is marked `orphan: true` and gets a derived spec, because an unsurfaced
 * knob has no declared range anywhere. ORPHANS ARE A FINDING, NOT A FEATURE —
 * the count is exported so the page can say it out loud.
 *
 * Descriptions come from de_knob-info.js, which scripts/gen-knob-info.mjs
 * generates from the inline comment in gv_knobs.js. That comment IS the
 * documentation (ru_08). This file reads it and never restates it.
 */

const _rows = [];
let _built = false;
let _orphans = 0;

/* → km_catalog.md#derive
 * A knob nothing surfaces has no declared range. Guessing one would be a
 * second producer of a spec, so this derives the WEAKEST honest thing: the
 * default's own shape. An integer default gets integer steps, a fractional
 * one gets 0.01. The page marks these so a thumb knows it is tuning against
 * a guess and not against a declaration. */
function deriveSpec(def) {
  const v = Number(def);
  if (!Number.isFinite(v)) return { mode: 'set', min: 0, max: 1, step: 1, derived: true };
  if (Number.isInteger(v)) {
    const hi = Math.max(1, Math.abs(v) * 4);
    return { mode: 'add', min: 0, max: hi, step: 1, derived: true };
  }
  return { mode: 'add', min: 0, max: Math.max(1, Math.abs(v) * 4), step: 0.01, derived: true };
}

function entryOf(key) {
  const e = ManualOverrides[key];
  return (e && typeof e === 'object') ? e : null;
}

export const KnobCatalog = {
  get built()   { return _built; },
  get orphans() { return _orphans; },
  get count()   { return _rows.length; },

  /* → km_catalog.md#build
   * Idempotent and cheap to re-ask. KnobList.load() is the only async part and
   * it caches itself, so the master page may call build() on every open
   * without paying for the 37 fetches twice. */
  async build() {
    if (_built) return _rows;
    await KnobList.load();
    _rows.length = 0;
    _orphans = 0;

    const surfaced = new Map();
    for (const k of KnobList.list()) surfaced.set(k.key, k);

    for (const key of Object.keys(KNOBS)) {
      const entry = entryOf(key);
      if (!entry) continue;                       // not a knob row, skip in silence
      const s = surfaced.get(key);
      if (!s) _orphans++;
      _rows.push({
        key,
        name:    s ? s.name : key,
        panel:   s ? s.panel : 'UNSURFACED',
        spec:    s && s.spec && Object.keys(s.spec).length ? s.spec : deriveSpec(KNOBS[key].value),
        desc:    KnobInfo.get(key) || '',
        orphan:  !s,
        default: KNOBS[key].value,
      });
    }

    _rows.sort((a, b) => (a.panel === b.panel)
      ? a.name.localeCompare(b.name)
      : a.panel.localeCompare(b.panel));
    /* → km_catalog.md#masters
     * THE GROUPING IS DECLARED HERE AND NOWHERE ELSE. km_master generates the
     * masters FROM these rows rather than re-harvesting the panels, so the
     * master page and the panels cannot disagree about which knob is in which
     * section — the harvest law, one level up. */
    KnobMasters.build(_rows);

    _built = true;
    return _rows;
  },

  list() { return _rows; },
  get(key) { return _rows.find(r => r.key === key) || null; },

  /* Section headers for the page, in catalog order. */
  panels() {
    const out = [];
    for (const r of _rows) if (!out.length || out[out.length - 1].panel !== r.panel) {
      out.push({ panel: r.panel, first: _rows.indexOf(r) });
    }
    return out;
  },

  /* → km_catalog.md#read
   * LIVE VALUE, never cached. A cached knob value is a knob value that is
   * wrong the first time anything else writes it, and everything else writes
   * knobs — the governor, a recipe, a profile, the AI console. */
  value(key) {
    const e = entryOf(key);
    return e ? e.value : null;
  },

  isManual(key) {
    const e = entryOf(key);
    return !!(e && e.isManual);
  },

  isDefault(key) {
    const e = entryOf(key);
    return !!e && e.value === KNOBS[key]?.value;
  },
};

export default KnobCatalog;
