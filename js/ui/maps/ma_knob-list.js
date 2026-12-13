// → ma_knob-list.md#file
// @role: THE KNOB LIST — kind 3 of the three kinds rule, a continuous manual and not an on/off. THE HARVEST LAW: knobs are NOT re-declared here, they are read from the same panel JSON manifest PanelLoader uses

import { Governor, resolveVariable, ManualOverrides } from '../../core/co_governor.js';

const BASE = 'js/debug/panels/';

const _catalog = [];           // → ma_knob-list.md#catalog
const _stats   = [];           // → ma_knob-list.md#stats
const _govs = new Map();       // → ma_knob-list.md#govs
let _loaded = false;
let _loading = null;

export const KnobList = {
  get loaded() { return _loaded; },

  list() { return _catalog; },

  get(key) { return _catalog.find(k => k.key === key) || null; },

  // → ma_knob-list.md#knoblist
  stats() { return _stats; },
  getStat(path) { return _stats.find(s => s.path === path) || null; },

  readStat(path) {
    try {
      const v = resolveVariable(path);
      if (!v) return '\u2014';
      const val = v.get();
      if (val == null) return '\u2014';
      if (typeof val === 'number') {
        return Number.isInteger(val) ? String(val)
             : Math.abs(val) >= 100 ? String(Math.round(val)) : val.toFixed(2);
      }
      if (typeof val === 'object') { try { return JSON.stringify(val); } catch (_) { return String(val); } }
      return String(val);
    } catch (_) { return '\u2014'; }
  },

  load() {
    if (_loaded) return Promise.resolve(_catalog);
    if (_loading) return _loading;
    _loading = (async () => {
      let manifest = [];
      try { manifest = await (await fetch(`${BASE}this_manifest.json`)).json(); }
      catch (err) { console.warn('[KnobList] manifest failed:', err); _loaded = true; return _catalog; }
      const seen = new Set();
      const seenStat = new Set();
      for (const fname of manifest) {
        let cfg;
        try { cfg = await (await fetch(`${BASE}${fname}`)).json(); }
        catch (err) { console.warn(`[KnobList] skip ${fname}:`, err); continue; }
        for (const line of cfg.lines || []) {
          // → ma_knob-list.md#load
          if (line.type === 'display' && typeof line.value === 'string' &&
              line.value.includes('.') && !line.value.startsWith('data.') &&
              !seenStat.has(line.value)) {
            seenStat.add(line.value);
            _stats.push({ path: line.value, name: line.text || line.value, panel: cfg.title || cfg.id || fname });
          }
          if (line.type === 'profileButtons') {
            const lv = line.variable || '';
            const lm = /^ManualOverrides\.([A-Za-z0-9_]+)\.value$/.exec(lv);
            const rungs = (line.buttons || [])
              .filter(b => b && b.profile == null)       // → ma_knob-list.md#rungs
              .map(b => Number(b.label))
              .filter(n => Number.isFinite(n));
            if (lm && !seen.has(lm[1]) && rungs.length >= 2) {
              seen.add(lm[1]);
              _catalog.push({
                key: lm[1],
                name: line.text || lm[1],
                panel: cfg.title || cfg.id || fname,
                spec: { mode: 'add', steps: rungs, min: rungs[0], max: rungs[rungs.length - 1], step: 1 },
                variable: lv,
              });
            }
            continue;
          }
          if (line.type !== 'buttons' || !line.variable) continue;
          const mm = /^ManualOverrides\.([A-Za-z0-9_]+)\.value$/.exec(line.variable);
          if (!mm || seen.has(mm[1])) continue;
          seen.add(mm[1]);
          _catalog.push({
            key: mm[1],
            name: line.text || mm[1],
            panel: cfg.title || cfg.id || fname,
            spec: line.governor || {},
            variable: line.variable,
          });
        }
      }
      _loaded = true;
      console.log(`[KnobList] harvested ${_catalog.length} knobs + ${_stats.length} readings from ${manifest.length} panel files`);
      return _catalog;
    })();
    return _loading;
  },

  governor(key) {
    if (_govs.has(key)) return _govs.get(key);
    const k = this.get(key);
    if (!k) return null;
    const v = resolveVariable(k.variable);
    if (!v) return null;
    const g = new Governor(v, k.spec);
    _govs.set(key, g);
    return g;
  },

  isManual(key) { return !!ManualOverrides[key]?.isManual; },

  value(key) { return ManualOverrides[key]?.value; },

  valueLabel(key) {
    const v = this.value(key);
    if (!Number.isFinite(v)) return '?';
    const s = Math.abs(v) >= 100 ? String(Math.round(v))
            : Number.isInteger(v) ? String(v)
            : v.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return s;
  },

  get debugInfo() {
    return { loaded: _loaded, knobs: _catalog.length, readings: _stats.length, governorsAlive: _govs.size };
  },
};

if (typeof window !== 'undefined') window._KnobList = KnobList;
