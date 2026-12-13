// → cy_class.md#file
// @role: PORTABILITY — what may cross to another machine and what must never. Produced by an audit asking whether anything in this engine is actually resolution-dependent

const RULES = [
  // → cy_class.md#rules
  { cls: 'LOCAL', key: 'gg-ai-console-frame',  why: 'panel width/height in pixels of THIS screen' },
  { cls: 'LOCAL', key: 'gg-console-collapse',  why: 'transient panel state' },
  { cls: 'LOCAL', key: 'gg-session-clock',     why: 'how long YOU have been sitting here' },
  { cls: 'LOCAL', key: 'gg-session-clock-off', why: 'a choice made on this device' },
  { cls: 'LOCAL', key: 'gg-webview-warned',    why: 'the new browser has its own warning to earn' },
  { cls: 'LOCAL', key: 'gg-picker-dead',       why: 'a capability probe result for THIS shell' },
  { cls: 'LOCAL', key: 'gg_best_prefs',        why: 'the best profile found for THIS hardware' },

  { cls: 'MERGE', key: 'gg-test-history',      why: 'the corpus. Overwriting it deletes it.' },
  { cls: 'MERGE', pre: 'gg-bench',             why: 'benchmark records, device-tagged' },
  { cls: 'MERGE', pre: 'gg-ms-',               why: 'measurement counters' },

  { cls: 'CARRY', pre: 'gg-gui',               why: 'layouts \u2014 grid cells, resolution-independent' },
  { cls: 'CARRY', key: 'gg_button_bindings',   why: 'bindings you chose' },
  { cls: 'CARRY', key: 'gg_info_font',         why: 'a preference, not a capability' },
  { cls: 'CARRY', key: 'gg-console-memos',     why: 'your notes' },
  { cls: 'CARRY', key: 'gg-ai-console-history',why: 'commands you typed' },
];

// → cy_class.md#classifykey
export function classifyKey(k) {
  for (const r of RULES) {
    if (r.key && k === r.key) return { cls: r.cls, why: r.why };
    if (r.pre && k.startsWith(r.pre)) return { cls: r.cls, why: r.why };
  }
  return { cls: 'CARRY', why: 'unlisted \u2014 defaults to CARRY so nothing goes missing quietly' };
}

// → cy_class.md#device-knobs
export const DEVICE_KNOBS = [
  'renderScale', 'substeps', 'futureCacheTarget', 'queOpsBudgetMs',
  'queOpsPostLane', 'queOpsPostPadMs', 'carryChunkChars',
];

export function splitPrefs(prefsJson) {
  let obj; try { obj = JSON.parse(prefsJson); } catch (_) { return { portable: prefsJson, stripped: [] }; }
  const stripped = [];
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      if (DEVICE_KNOBS.includes(k)) { delete o[k]; stripped.push(k); }
      else walk(o[k]);
    }
  };
  walk(obj);
  return { portable: JSON.stringify(obj), stripped };
}

// → cy_class.md#classifystore
export function classifyStore(store) {
  const out = { CARRY: [], MERGE: [], LOCAL: [] };
  for (const k of Object.keys(store || {})) out[classifyKey(k).cls].push(k);
  return out;
}

export default { classifyKey, classifyStore, splitPrefs, DEVICE_KNOBS };
