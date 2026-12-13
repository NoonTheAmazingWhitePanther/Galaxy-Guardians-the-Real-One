// → pr_prefs.md#file
// @role: THE PREFERENCE BUNDLE — everything this app remembers, in one file. THE QUESTION MARK IS THE FEATURE: it scans every key the app owns, declared or not, because a hand-kept list is exactly what drifts

const PREFIXES = ['gg-', 'gg_', 'gg.'];

// → pr_prefs.md#pref-registry
export const PREF_REGISTRY = [
  { key: 'gg-gui-layouts-v1',            kind: 'layout',  what: 'GUI Editor layouts, per mode' },
  { key: 'gg-gui-live-v1',               kind: 'layout',  what: 'the live GUI dress' },
  { key: 'gg.workwheel.v2*',             kind: 'layout',  what: 'Work Wheel state' },
  { key: 'gg-ai-console-frame',          kind: 'layout',  what: 'AI console position and size' },
  { key: 'gg-console-collapse',          kind: 'layout',  what: 'console collapsed rows' },
  { key: 'gg_settings',                  kind: 'knob',    what: 'user settings vault' },
  { key: 'gg-user-prefs',                kind: 'knob',    what: 'user preference overrides' },
  { key: 'gg_best_prefs',                kind: 'knob',    what: 'best-known preference set' },
  { key: 'gg_auto_governor',             kind: 'knob',    what: 'AUTO governor vault' },
  { key: 'gg_button_bindings',           kind: 'input',   what: 'button bindings' },
  { key: 'gg.hotkeys.v1',                kind: 'input',   what: 'hotkeys' },
  { key: 'gg_info_font',                 kind: 'gui',     what: 'info font size' },
  { key: 'gg-statslab-rows',             kind: 'gui',     what: 'StatsLab rows' },
  { key: 'gg-statslab-migrated-v1',      kind: 'gui',     what: 'StatsLab migration flag' },
  { key: 'gg-ai-console-history',        kind: 'console', what: 'command history' },
  { key: 'gg-ai-console-gap',            kind: 'console', what: 'GAP slider' },
  { key: 'gg-console-memos',             kind: 'console', what: 'console memos' },
  { key: 'gg-picker-dead',               kind: 'console', what: 'file picker proven non-functional here' },
  { key: 'gg-test-history',              kind: 'history', what: 'THE TEST HISTORY BANK' },
  { key: 'gg-test-history-backup-seen',  kind: 'history', what: 'backup reminder clock' },
  { key: 'gg-todo-bank',                 kind: 'history', what: 'THE TODO BANK' },
  { key: 'gg.checks.v1',                 kind: 'history', what: 'check list state' },
  { key: 'gg.bench.schedule.v1',         kind: 'history', what: 'MS battery schedule' },
  { key: 'gg-profile',                   kind: 'profile', what: 'name, first seen, time worked' },
];

const _match = (k, pat) => (pat.endsWith('*') ? k.startsWith(pat.slice(0, -1)) : k === pat);

// → pr_prefs.md#scankeys
export function scanKeys() {
  const found = new Set();
  let enumerable = false;
  try {
    if (typeof localStorage.key === 'function' && Number.isFinite(localStorage.length)) {
      enumerable = true;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && PREFIXES.some(p => k.startsWith(p))) found.add(k);
      }
    }
  } catch (_) { enumerable = false; }

  for (const r of PREF_REGISTRY) {
    if (r.key.endsWith('*')) continue;
    try { if (localStorage.getItem(r.key) !== null) found.add(r.key); } catch (_) {}
  }
  const out = [...found].sort();
  out.enumerable = enumerable;
  return out;
}

// → pr_prefs.md#auditkeys
export function auditKeys() {
  const live = scanKeys();
  const enumerable = live.enumerable !== false;
  const declared = [];
  const undeclared = [];
  const missing = [];
  for (const k of live) {
    const r = PREF_REGISTRY.find(x => _match(k, x.key));
    (r ? declared : undeclared).push({ key: k, kind: r?.kind || '?', what: r?.what || 'NOBODY DECLARED THIS' });
  }
  for (const r of PREF_REGISTRY) {
    if (r.key.endsWith('*')) continue;
    if (!live.includes(r.key)) missing.push(r);
  }
  return { live, declared, undeclared, missing, enumerable };
}

const _sizeOf = (k) => { try { return (localStorage.getItem(k) || '').length; } catch (_) { return 0; } };

// → pr_prefs.md#exportbundle
export function exportBundle(kinds = null) {
  const { live, enumerable } = auditKeys();
  const data = {};
  let skipped = 0;
  for (const k of live) {
    if (kinds) {
      const r = PREF_REGISTRY.find(x => _match(k, x.key));
      if (!r || !kinds.includes(r.kind)) { skipped++; continue; }
    }
    try { data[k] = localStorage.getItem(k); } catch (_) {}
  }
  return { data, count: Object.keys(data).length, skipped, enumerable,
           bytes: Object.values(data).reduce((a, v) => a + (v || '').length, 0) };
}

// → pr_prefs.md#importbundle
export function importBundle(obj, mode = 'merge') {
  const data = obj?.data || obj;
  if (!data || typeof data !== 'object') return { ok: false, why: 'not a bundle' };
  let wrote = 0, kept = 0, failed = 0;
  for (const [k, v] of Object.entries(data)) {
    if (!PREFIXES.some(p => k.startsWith(p))) continue;
    try {
      if (mode === 'merge' && localStorage.getItem(k) !== null) { kept++; continue; }
      localStorage.setItem(k, v);
      wrote++;
    } catch (_) { failed++; }
  }
  return { ok: true, wrote, kept, failed, mode };
}

export function keyReport() {
  const a = auditKeys();
  return a.live.map(k => {
    const r = PREF_REGISTRY.find(x => _match(k, x.key));
    return { key: k, kind: r?.kind || 'UNDECLARED', what: r?.what || 'nobody declared this', bytes: _sizeOf(k) };
  });
}

export default PREF_REGISTRY;
