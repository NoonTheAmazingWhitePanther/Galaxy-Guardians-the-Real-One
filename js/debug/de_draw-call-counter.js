// → de_draw-call-counter.md#file
// @role: the draw-call and path-op counter — direct instrumentation, NO prototype patching, and zero overhead while masterEnabled is false

function _debugOn() {
  if (window._DebugRouter?.masterEnabled) return true;
  if (window._TuningLayer?._panels?.length > 0) return true;
  // → de_draw-call-counter.md#debugon
  if (window._GG_MEASURE_DEMAND) return true;
  return false;
}

export const DrawCallCounter = {
  total:        0,
  pathOps:      0,
  passes:       {},
  passRows:     {},    // → de_draw-call-counter.md#drawcallcounter
  methodTotals: {},

  _total:   0,
  _pathOps: 0,
  _passes:  {},

  beginFrame() {
    if (!_debugOn()) return;
    this._total   = 0;
    this._pathOps = 0;
    this._passes  = {};
  },

  countPass(name, probe) {
    if (!_debugOn()) return;
    this._total   += probe.draws;
    this._pathOps += probe.paths;
    this._passes[name] = {
      draws:   probe.draws,
      paths:   probe.paths,
      methods: { ...probe.methodCounts },
    };
  },

  endFrame() {
    if (!_debugOn()) return;
    this.total   = this._total;
    this.pathOps = this._pathOps;
    this.passes  = { ...this._passes };

    // → de_draw-call-counter.md#endframe
    const rows    = {};
    const totals  = {};

    for (const [pass, data] of Object.entries(this._passes)) {
      rows[`${pass} ∙ draws`] = data.draws;
      rows[`${pass} ∙ paths`] = data.paths;

      for (const [method, count] of Object.entries(data.methods)) {
        if (count > 0) {
          rows[`${pass} ∙ ${method}`] = count;
          totals[method] = (totals[method] || 0) + count;
        }
      }
    }

    this.passRows     = rows;
    this.methodTotals = totals;
  },

  reset() {
    this.total        = 0;
    this.pathOps      = 0;
    this.passes       = {};
    this.passRows     = {};
    this.methodTotals = {};
    this._total       = 0;
    this._pathOps     = 0;
    this._passes      = {};
  },
};

// → de_draw-call-counter.md#draw-methods

const DRAW_METHODS = [
  'fill', 'fillRect', 'stroke', 'strokeRect',
  'drawImage', 'fillText', 'strokeText', 'clearRect',
];
const PATH_METHODS = [
  'beginPath', 'closePath', 'moveTo', 'lineTo',
  'arc', 'arcTo', 'bezierCurveTo', 'quadraticCurveTo',
  'rect', 'ellipse', 'roundRect',
];
const ALL_TRACKED = new Set([...DRAW_METHODS, ...PATH_METHODS]);

export class PassProbe {
  constructor(ctx) {
    this.draws        = 0;
    this.paths        = 0;
    this.methodCounts = {};    // → de_draw-call-counter.md#constructor

    for (const m of ALL_TRACKED) this.methodCounts[m] = 0;

    if (!_debugOn()) {
      this.ctx      = ctx;
      this.disabled = true;
      return;
    }

    const self = this;
    const handler = {
      get(target, prop) {
        if (ALL_TRACKED.has(prop)) {
          const isDraw = DRAW_METHODS.includes(prop);
          return function(...args) {
            self.methodCounts[prop]++;
            if (isDraw) self.draws++;
            else        self.paths++;
            return target[prop].apply(target, args);
          };
        }
        const val = target[prop];
        return typeof val === 'function' ? val.bind(target) : val;
      },
      set(target, prop, value) {
        target[prop] = value;
        return true;
      },
    };

    this.ctx = new Proxy(ctx, handler);
  }
}

export default DrawCallCounter;
