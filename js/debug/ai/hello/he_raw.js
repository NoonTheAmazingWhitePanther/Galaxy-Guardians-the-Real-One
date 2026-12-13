// → he_raw.md#file
// @role: THE RAW PROFILE — every knob this file can justify driven to its most expensive,
// least-approximated position, and an honest count of the ones it cannot. Part of hello

import { ManualOverrides } from '../../../core/co_governor.js';
import { KnobList } from '../../../ui/maps/ma_knob-list.js';
import { _pad } from '../ai_util.js';

// → he_raw.md#raw-list
// EVERY ENTRY IS JUSTIFIED FROM THE KNOB'S OWN COMMENT IN gv_knobs.js, not from a guess about
// what the name implies. A raw profile assembled by guessing reads as authoritative and silently
// does nothing — the worst failure available here, because the run would still print a number.
//
// `auto` means RELEASE the knob rather than pin it: the code default is the raw position and
// pinning it would make the profile itself a manual override we then have to remember to undo.
export const RAW = [
  { key: 'screenTargetFps',  to: 'auto', why: 'the panel decides the rate, not the Piano' },
  { key: 'partialRegions',   to: 1,      why: 'partial refresh OFF — 1 is off, per the knob' },
  { key: 'partialFill',      to: 1,      why: 'one region per beat, moot at regions=1' },
  { key: 'alphaPlay',        to: 255,    why: '255 is the one opaque blit, the normal path' },
  { key: 'bakeFrameDiv',     to: 1,      why: 'no frame division on bakes' },
  { key: 'physicsFrameSkip', to: 0,      why: 'every physics frame runs' },
  { key: 'renderFrameSkip',  to: 0,      why: 'every render frame runs' },
  { key: 'inputFrameSkip',   to: 0,      why: 'every input frame runs' },
  { key: 'mapRuleSkip',      to: 0,      why: 'no map-rule skipping' },
  { key: 'resGovOn',         to: 0,      why: 'resolution governor off — no dynamic downscale' },
  { key: 'renderScale',      to: 1.0,    why: 'full resolution, no scaling down' },
];

export const HELLO_RAW = {

  // → he_raw.md#apply
  // Applies the profile and REPORTS EVERY OUTCOME. A key that is not in gv_knobs is a MISSING
  // finding and not a silent skip — knobs get renamed, and a profile that quietly drops a renamed
  // entry keeps passing while measuring something else.
  _rawApply() {
    const applied = [], missing = [], failed = [];
    for (const r of RAW) {
      if (!(r.key in ManualOverrides) || typeof ManualOverrides[r.key] !== 'object') {
        missing.push(r.key); continue;
      }
      try {
        if (r.to === 'auto') ManualOverrides.reset(r.key);
        else ManualOverrides.set(r.key, r.to);
        applied.push(r);
      } catch (e) { failed.push(`${r.key} (${e?.message || 'error'})`); }
    }
    return { applied, missing, failed };
  },

  // → he_raw.md#verify
  // READ IT BACK. Setting a knob and trusting the setter is the instrument checking itself.
  _rawVerify() {
    const wrong = [];
    for (const r of RAW) {
      if (!(r.key in ManualOverrides)) continue;
      const isMan = ManualOverrides.isManual(r.key);
      if (r.to === 'auto') { if (isMan) wrong.push(`${r.key} still MANUAL`); continue; }
      const got = ManualOverrides.get(r.key, null);
      if (!isMan || Number(got) !== Number(r.to)) wrong.push(`${r.key} = ${got} (wanted ${r.to})`);
    }
    return wrong;
  },

  // → he_raw.md#unclassified
  // THE HONEST DENOMINATOR. "Everything on top of everything" is a claim, and this is the number
  // that makes it checkable: how many knobs exist that this profile has no opinion about. It is
  // large, and printing it is the difference between a profile and a boast.
  _rawUnclassified() {
    let cat = [];
    try { cat = KnobList.list() || []; } catch (_) {}
    const named = new Set(RAW.map(r => r.key));
    const all = cat.length
      ? cat.map(k => k.key)
      : Object.entries(ManualOverrides)
          .filter(([, o]) => o && typeof o === 'object' && typeof o.isManual === 'boolean')
          .map(([k]) => k);
    return { total: all.length, unclassified: all.filter(k => !named.has(k)).length };
  },

  _rawReport(res, wrong) {
    const u = this._rawUnclassified();
    return [
      `APPLIED (${res.applied.length})`,
      ...res.applied.map(r => '  ' + _pad(r.key, 20) + _pad(r.to, 8) + r.why),
      ...(res.missing.length ? ['', `! NOT IN gv_knobs (${res.missing.length}) \u2014 renamed or removed, the profile did NOT set these`, ...res.missing.map(k => '  ' + k)] : []),
      ...(res.failed.length ? ['', `! REFUSED (${res.failed.length})`, ...res.failed.map(k => '  ' + k)] : []),
      '',
      wrong.length
        ? `! READ-BACK FAILED (${wrong.length}) \u2014 the profile did not take:\n` + wrong.map(w => '  ' + w).join('\n')
        : 'read-back OK \u2014 every entry holds the value it was given',
      '',
      `COVERAGE     ${RAW.length} of ${u.total} knobs classified \u00b7 ${u.unclassified} UNCLASSIFIED`,
      'This profile is NOT "everything on top of everything". It is every knob whose own comment',
      'states which direction is raw. The rest sit at their code defaults, which may themselves be',
      'optimisations. Treat the result as a FLOOR that is honest, not a maximum that is claimed.',
    ].join('\n');
  },
};
