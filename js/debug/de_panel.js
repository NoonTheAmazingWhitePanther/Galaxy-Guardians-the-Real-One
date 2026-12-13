// → de_panel.md#file
// @role: THE BARREL for js/debug/panel/, by CLASS EXPRESSION not Object.assign — Panel has five accessors assign would freeze stale, and class methods are non-enumerable where assigned ones are not

import { DEBUG_STATE } from './de_state.js';
import { resolveVariable } from '../core/co_governor.js';
import { PARSE } from './panel/pn_parse.js';
import { SUMMARY } from './panel/pn_summary.js';
import { STATE } from './panel/pn_state.js';
import { MIXER } from './panel/pn_mixer.js';
import { DATA } from './panel/pn_data.js';
import { BUILD } from './panel/pn_build.js';
import { LAYOUT } from './panel/pn_layout.js';
import { HIT } from './panel/pn_hit.js';
import { POINTER } from './panel/pn_pointer.js';
import { REFRESH } from './panel/pn_refresh.js';

export class Panel {
  constructor(config, x, y) {
    this.id = config.id;
    this.type = config.id;
    this.title = config.title || config.id.toUpperCase();
    this.x = x ?? config.position?.x ?? 16;
    this.y = y ?? config.position?.y ?? 80;
    this.visible = true;
    this.config = config;

    this.minimized = config.minimized ?? false;
    this._summaryVariable = null;
    if (config.summaryVariable) {
      this._summaryVariable = resolveVariable(config.summaryVariable);
    }

    this.panelMasterValue   = 1.0;
    this.pinned             = false;
    this._minVertical       = false;
    this._ratioBaseline     = null;    // → de_panel.md#constructor
    this._userW             = null;
    this._userH             = null;
    this._userMinW          = null;
    this._userMinH          = null;
    this.shrunk             = false;
    this.contentScale       = 1;
    this.keepTuningRatio    = true;
    this._collapsedSections = new Set(
      (config.collapsedByDefault || [])
    );
    this._scrollOffset      = 0;
    this._masterDragging = false;

    this.refreshRates   = DEBUG_STATE.refreshRates;
    this.refreshRate    = config.refreshRate ?? 100;
    this.currentRateIdx = this.refreshRates.reduce((best, r, i) =>
      Math.abs(r - this.refreshRate) < Math.abs(this.refreshRates[best] - this.refreshRate) ? i : best, 0);
    this._lastRender    = 0;

    this._cachedData = {};

    this._chromeCanvas = document.createElement('canvas');
    this._dataCanvas = document.createElement('canvas');
    this._chromeDirty = true;
    this._lastW = 0;
    this._lastH = 0;

    this._controls = [];
    this._parseLines(config.lines || []);
  }
}

// → de_panel.md#parts
const PARTS = [
  ['PARSE', PARSE], ['SUMMARY', SUMMARY], ['STATE', STATE], ['MIXER', MIXER],
  ['DATA', DATA], ['BUILD', BUILD], ['LAYOUT', LAYOUT], ['HIT', HIT],
  ['POINTER', POINTER], ['REFRESH', REFRESH],
];

const _seen = new Map();
for (const [name, proto] of PARTS) {
  const d = Object.getOwnPropertyDescriptors(proto);
  delete d.constructor;    // → de_panel.md#key
  for (const key of Object.keys(d)) {
    if (_seen.has(key)) {
      throw new Error(`[Panel] duplicate member "${key}": ${_seen.get(key)} and ${name}`);
    }
    _seen.set(key, name);
  }
  Object.defineProperties(Panel.prototype, d);
}

export default Panel;
