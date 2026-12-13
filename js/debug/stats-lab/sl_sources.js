// → sl_sources.md#file
// @role: what the source dropdown offers — probe sources, engine sources, the grouped menu, and the door a module registers a source through

import { MsProbe } from '../../core/co_ms-probe.js';
import { _engine } from './sl_util.js';
export const SOURCES = {
  // → sl_sources.md#sources

  probeSources() {
    return MsProbe.all().map(s => s.label).sort();
  },

  engineSources() {
    return [..._engine.keys()];
  },

  groupSources() {
    const out = [];
    for (const [name, e] of _engine) if (typeof e.bucket === 'function') out.push(name);
    return out;
  },

  sourceMenu() {
    return {
      engine: this.engineSources().map(name => ({ kind: 'engine', src: name, label: _engine.get(name)?.label || name })),
      probe:  this.probeSources().map(label => ({ kind: 'probe', src: label, label })),
    };
  },

  registerEngineSource(name, label, get, bucket, history) {
    _engine.set(name, {
      label: label || name,
      get,
      bucket: typeof bucket === 'function' ? bucket : undefined,
      history: typeof history === 'function' ? history : undefined,
    });
  },
};
